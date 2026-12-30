import methods from "../../_data/methods.json" with { type: "json" };

// Rows come from one evaluation suite. Each seed has 25 paired trials per task.
const sum = values => values.reduce((a, b) => a + b, 0);
const normalize = text => text.toLowerCase().trim().replace(/\s+/g, " ");
const rates = [30, 60, 120];

export function inputType(delivered, used) {
  if (!delivered || !used || Array.isArray(delivered) || Array.isArray(used) ||
      typeof delivered !== "object" || typeof used !== "object") return null;
  const channels = Object.keys(delivered);
  if (channels.some(key => !["finger_wrench", "deform_map"].includes(key) ||
      !rates.includes(delivered[key]))) return null;
  // The evaluator drops explicitly unused (0 Hz) channels from used_hz.
  if (Object.keys(used).some(key => !channels.includes(key) ||
      (used[key] !== 0 && !rates.includes(used[key])) || used[key] > delivered[key])) return null;
  if (!channels.length) return "Vision";
  if (used.finger_wrench && used.deform_map) return "Both";
  if (used.finger_wrench) return "Wrench";
  return used.deform_map ? "Deform" : null;
}

function currentAsync(settings) {
  return settings?.replan_ratio === 0.8 && settings.chunk_origin === "observation_step" &&
    settings.single_action_origin === "ready_step" && settings.overlap === "linear_so3" &&
    settings.concurrency === 1 && settings.min_delay_steps === 1;
}

export function resultsFor({ entries, tasks }, mode) {
  return entries.flatMap((entry, id) => {
    const { tier, name, team, version, delivered_hz, used_hz } = entry;
    if (mode === "rt" && !currentAsync(entry.async_settings)) return [];
    if (!Object.hasOwn(methods, entry.method_type)) return [];
    const seeds = entry[mode];
    const touch = inputType(delivered_hz, used_hz);
    if (!touch || !["Core", "Full"].includes(tier) || entry.eligible === false ||
        entry.policy_scope !== "single_frozen" || !Array.isArray(seeds) ||
        seeds.length !== (tier === "Full" ? 3 : 1) ||
        seeds.some(row => !Array.isArray(row) || row.length !== tasks.length ||
          row.some(n => !Number.isInteger(n) || n < 0 || n > 50))) return [];
    const encoding = entry.deform_format?.encoding;
    if (delivered_hz.deform_map ? !["tacmap_uint8_v1", "mm"].includes(encoding) :
        entry.deform_format !== undefined) return [];
    const family = JSON.stringify([normalize(team), normalize(name)]);
    const frequencies = [delivered_hz, used_hz].flatMap(hz => [hz.finger_wrench || 0, hz.deform_map || 0]);
    const config = JSON.stringify([family, version, encoding, ...frequencies]);
    const trials = seeds.length * 50;
    const counts = tasks.map((_, i) => sum(seeds.map(seed => seed[i])));
    // Use an integer numerator over the common Full denominator for exact ties.
    const points = sum(counts) * (3 / seeds.length);
    const mean = points * 100 / (150 * tasks.length);
    const std = tier === "Full" ? Math.sqrt(sum(seeds.map(seed =>
      (sum(seed) * 100 / (50 * tasks.length) - mean) ** 2)) / 2) : null;
    return [{ ...entry, mode, method: methods[entry.method_type], encoding, id, family, config, touch, trials, counts, points, mean, std }];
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

// Model names determine rankings. The team's comparison ID links variants.
// Only return unambiguous groups, with the vision run first for the analysis UI.
export function comparisonGroups(results) {
  const groups = new Map();
  for (const row of results) {
    if (typeof row.comparison_id !== "string" || !row.comparison_id.trim()) continue;
    const key = JSON.stringify([normalize(row.team), row.comparison_id, row.version, row.tier, row.mode]);
    if (!groups.has(key)) groups.set(key, []);
    const group = groups.get(key);
    if (row.touch === "Vision") group.unshift(row);
    else group.push(row);
  }
  return [...groups.values()].filter(group =>
    group.filter(row => row.touch === "Vision").length === 1 && group.length > 1);
}
