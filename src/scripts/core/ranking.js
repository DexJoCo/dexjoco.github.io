// Rows come from one evaluation suite. Each seed has 25 paired trials per task.
const sum = values => values.reduce((a, b) => a + b, 0);
const normalize = text => text.toLowerCase().trim().replace(/\s+/g, " ");
const rates = [30, 60, 120];

export function inputType(delivered, used) {
  if (!delivered || !used || Array.isArray(delivered) || Array.isArray(used) ||
      typeof delivered !== "object" || typeof used !== "object") return null;
  const channels = Object.keys(delivered);
  if (channels.length !== Object.keys(used).length || channels.some(key =>
    !["finger_wrench", "deform_map"].includes(key) || !rates.includes(delivered[key]) ||
    !rates.includes(used[key]) || used[key] > delivered[key])) return null;
  if (!channels.length) return "Vision";
  if (channels.length === 2) return "Both";
  return delivered.finger_wrench ? "Wrench" : "Deform";
}

export function resultsFor({ entries, tasks }, mode) {
  return entries.flatMap((entry, id) => {
    const { tier, name, team, version, delivered_hz, used_hz } = entry;
    const seeds = entry[mode];
    const touch = inputType(delivered_hz, used_hz);
    if (!touch || !["Core", "Full"].includes(tier) || entry.eligible === false ||
        entry.policy_scope !== "single_frozen" || !Array.isArray(seeds) ||
        seeds.length !== (tier === "Full" ? 3 : 1) ||
        seeds.some(row => !Array.isArray(row) || row.length !== tasks.length ||
          row.some(n => !Number.isInteger(n) || n < 0 || n > 50))) return [];
    const family = JSON.stringify([normalize(team), normalize(name)]);
    const frequencies = [delivered_hz, used_hz].flatMap(hz => [hz.finger_wrench, hz.deform_map]);
    const config = JSON.stringify([family, version, entry.configuration, ...frequencies]);
    const trials = seeds.length * 50;
    const counts = tasks.map((_, i) => sum(seeds.map(seed => seed[i])));
    // Use an integer numerator over the common Full denominator for exact ties.
    const points = sum(counts) * (3 / seeds.length);
    const mean = points * 100 / (150 * tasks.length);
    const std = tier === "Full" ? Math.sqrt(sum(seeds.map(seed =>
      (sum(seed) * 100 / (50 * tasks.length) - mean) ** 2)) / 2) : null;
    return [{ ...entry, id, family, config, touch, trials, counts, points, mean, std }];
  });
}

function bestBy(rows, key, preferFull = false) {
  const best = new Map();
  for (const row of rows) {
    const prior = best.get(row[key]);
    const differentTier = preferFull && prior && row.tier !== prior.tier;
    if (!prior || (differentTier ? row.tier === "Full" : row.points > prior.points)) {
      best.set(row[key], row);
    }
  }
  return [...best.values()];
}

export function rankResults(results, view, fullOnly) {
  const candidates = results.filter(row => (!fullOnly || row.tier === "Full") &&
    (view === "overall" || (view === "vision") === (row.touch === "Vision")));
  const configs = bestBy(candidates, "config", true);
  const winners = bestBy(configs, "family").sort((a, b) => b.points - a.points);
  let rank = 0;
  return winners.map((row, place) => {
    if (!place || row.points !== winners[place - 1].points) rank = place + 1;
    return { ...row, rank, place };
  });
}

// Comparison groups are scoped to one protocol, family, version and sample size.
export function comparisonGroups(results) {
  const groups = new Map();
  for (const row of results) {
    if (!row.comparison_id) continue;
    const key = JSON.stringify([row.family, row.version, row.tier, row.comparison_id]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return [...groups.values()].filter(group =>
    group.filter(row => row.touch === "Vision").length === 1 && group.length > 1);
}
