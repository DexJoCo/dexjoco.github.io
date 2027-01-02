import { initNotes } from "./components/notes.js";
import { escapeHTML } from "./core/escape.js";
import { resultsFor, rankResults, comparisonGroups } from "./core/ranking.js";
import { initNavigation } from "./components/navigation.js";
import { initCommunity } from "./components/community.js";
import { initAscent, isBaseline, modelMark } from "./components/ascent.js";
import { capabilityBars, capabilityProfile, initRadar } from "./components/capability-profile.js";
import { drawContact } from "./components/contact-surface.js";
import tasks from "../_data/tasks.json";

initNavigation();
initCommunity();
initNotes();
drawContact(document.querySelector(".board-heading canvas"));

const board = document.querySelector("[data-submissions]");
const submissions = board && JSON.parse(board.dataset.submissions);
const results = board && { sync: resultsFor(submissions, "sync"), rt: resultsFor(submissions, "rt") };
const suite = submissions?.tasks.map(id => tasks.find(task => task.id === id));
const params = new URLSearchParams(location.search);
let mode = params.get("mode") === "rt" ? "rt" : "sync";
const protocol = () => mode === "sync" ? "Synchronous" : "Real-Time Async";
function group(attribute, selected) {
  for (const button of document.querySelectorAll("[data-" + attribute + "]")) {
    button.setAttribute("aria-pressed", button.dataset[attribute] === selected);
  }
}

function initExecution(render) {
  function change(next) {
    mode = next;
    group("mode", mode);
    render();
  }
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.onclick = () => change(button.dataset.mode);
  }
  change(mode);
}

function taskButton(task) {
  const file = task.id + "_ego_tactile_960x1080";
  return `<button type="button" class="task-preview" data-demo="${file}" aria-haspopup="dialog"
      aria-label="Watch human demonstration of ${escapeHTML(task.title)}">
    <span><img src="assets/image/video-posters/dexjoco2/thumbs/${file}.webp" loading="lazy" alt=""></span>
    ${escapeHTML(task.title)}
  </button>`;
}

function initTaskDemo() {
  const dialog = document.querySelector(".task-demo");
  const video = dialog.querySelector("video");
  board.addEventListener("click", event => {
    const button = event.target.closest("[data-demo]");
    if (!button) return;
    dialog.querySelector("#demo-title").textContent = button.textContent.trim();
    video.src = `assets/video/dexjoco2/${button.dataset.demo}.mp4`;
    dialog.showModal();
    video.play().catch(() => {
      // Native controls remain available if playback requires another tap.
    });
  });
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };
  dialog.onclose = () => {
    video.removeAttribute("src");
    video.load();
  };
}

const number = n => Number(n.toFixed(1));
const rate = (entry, i) => entry.counts[i] * 100 / entry.trials;
const taskSplits = entry => entry.metrics?.[mode]?.breakdown?.by_task;
const conditions = [["standard", "Standard"], ["randomized", "Randomized"]];
function conditionRate(entry, task, key) {
  const value = taskSplits(entry)?.[task.id]?.[key];
  return Number.isFinite(value) ? number(value * 100) : null;
}
const score = entry => entry.mean.toFixed(1) + "%";
const versionLabel = ({ version, version_label }) =>
  version_label || (/^\d+(?:\.\d+)*$/.test(version) ? "v" + version : version);
const signed = n => (n > 0 ? "+" : "") + number(n);
const frequencies = hz => [hz.finger_wrench && `Wrench ${hz.finger_wrench} Hz`,
  hz.deform_map && `Deform ${hz.deform_map} Hz`].filter(Boolean).join(" + ");
const spread = row => row.std === null ? "" : ` ± ${row.std.toFixed(1)} pp`;
const tierLabel = entry => entry.tier === "Full"
  ? '<span class="full-badge" title="Recommended evaluation across three seeds">Full</span>'
  : "Core";

const formatMap = row => row.encoding === "mm" ? "float32 mm" : row.encoding ? "uint8 TacMap" : "";
const inputLabel = row => [frequencies(row.used_hz) || "Vision", row.used_hz.deform_map && formatMap(row)]
  .filter(Boolean).join(" · ");

function runMetrics(entry) {
  const metrics = entry.metrics?.[mode];
  const latency = metrics?.performance?.latency_ms?.mean;
  const values = [];
  for (const [key, label] of conditions) {
    const mean = metrics?.breakdown?.by_condition?.[key]?.mean;
    if (Number.isFinite(mean)) values.push([label, number(mean * 100) + "%"]);
  }
  for (const [type, label] of [["Single-arm", "Single-arm"], ["Dual-arm", "Bimanual"]]) {
    const counts = entry.counts.filter((_, i) => suite[i].type === type);
    if (!counts.length) continue;
    const successes = counts.reduce((a, b) => a + b, 0);
    values.push([label, number(successes * 100 / (entry.trials * counts.length)) + "%"]);
  }
  return `<dl class="run-metrics">
    <div class="run-overall"><dt>Overall</dt><dd>${score(entry)}${entry.std === null ? "" :
      `<small title="Standard deviation across seeds">${spread(entry)}</small>`}</dd></div>
    ${values.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}
    ${Number.isFinite(latency) ? `<div class="run-latency"><dt>Mean latency</dt><dd>${number(latency)} ms</dd></div>` : ""}
  </dl>`;
}

function runLinks(entry) {
  const links = Object.entries({paper: "Paper", code: "Code", checkpoint: "Checkpoint", project_url: "Project"})
    .filter(([key]) => /^https?:\/\//i.test(entry[key]) && URL.canParse(entry[key]))
    .map(([key, label]) => `<a href="${escapeHTML(entry[key])}" target="_blank" rel="noopener">${label} <span aria-hidden="true">↗</span></a>`);
  return links.length ? `<div class="run-links">${links.join("")}</div>` : "";
}

function taskScores(entry) {
  const split = taskSplits(entry);
  const rows = suite.map((task, i) => {
    const overall = `<b title="${entry.counts[i]} of ${entry.trials} trials">${number(rate(entry, i))}%</b>`;
    if (!split) return `<li>${taskButton(task)}${overall}</li>`;
    const scores = conditions.map(([key, label]) => {
      const value = conditionRate(entry, task, key);
      return `<span><small>${label}</small>${value === null ? "—" : value + "%"}</span>`;
    });
    return `<li>${taskButton(task)}<span><small>Overall</small>${overall}</span>${scores.join("")}</li>`;
  });
  const summary = `<div class="run-summary task-summary"><h3>Task success rates</h3>
    <span title="${entry.trials * suite.length} episodes">${entry.trials} trials per task</span></div>`;
  if (!split) return `${summary}<ul>${rows.join("")}</ul>`;
  const middle = Math.ceil(rows.length / 2);
  return `${summary}<section class="task-splits" aria-label="Task success rates by condition">
    ${[rows.slice(0, middle), rows.slice(middle)].map(group => `<div>
      <div class="split-head" aria-hidden="true"><span>Task</span><span>Overall</span><span>Standard</span><span>Randomized</span></div>
      <ul>${group.join("")}</ul>
    </div>`).join("")}
  </section>`;
}

function submissionDate(entry) {
  if (!entry.submitted_at) return "";
  const date = escapeHTML(entry.submitted_at);
  return `<time datetime="${date}" title="Submission date">${date}</time>`;
}

const sourceLabel = entry => isBaseline(entry) ? "Official baseline" : escapeHTML(entry.source);
const pendingCheckpoint = entry => entry.checkpoint_pending && !entry.checkpoint;

const highlightDescriptions = {
  "Ego-View Only": "Uses only the egocentric camera, without wrist or external camera views."
};

function highlights(entry, expanded = false) {
  return (entry.highlights ?? []).filter(label => Object.hasOwn(highlightDescriptions, label))
    .slice(0, 2).map(label => {
      const description = escapeHTML(highlightDescriptions[label]);
      return expanded
        ? `<div class="run-meta">${description}</div>`
        : `<span class="highlight" title="${description}">${escapeHTML(label)}</span>`;
    }).join("");
}

function details(entry, history, groups) {
  const group = groups.find(rows => rows.includes(entry));
  const baseline = group?.[0] ?? entry;
  const query = new URLSearchParams({ mode, model: baseline.name, team: baseline.team, version: entry.version,
    tier: entry.tier, comparison: entry.comparison_id, config: entry.config });
  const options = history.map((row, index) => `<option value="${index}" ${row === entry ? "selected" : ""}>
    ${escapeHTML(versionLabel(row))} · ${inputLabel(row)} · ${row.tier} · ${score(row)} · ${sourceLabel(row)}</option>`);
  return `<div class="expanded">
    <div class="run-header">
      <div>
        <div class="run-title"><strong>${escapeHTML(entry.name)} <span>${escapeHTML(versionLabel(entry))}</span></strong>
          ${tierLabel(entry)}</div>
        <div class="run-meta"><span>${entry.touch === "Vision" ? "Vision only" : entry.touch} · ${protocol()} · ${sourceLabel(entry)}</span>
          ${submissionDate(entry)}</div>
        ${highlights(entry, true)}
        ${pendingCheckpoint(entry) ? '<div class="run-meta">The team plans to release the evaluated checkpoint.</div>' : ""}
      </div>
      ${runLinks(entry)}
    </div>
    ${history.length > 1 ? `<label class="history">Versions and configurations
      <select aria-label="Versions and configurations">${options.join("")}</select></label>` : ""}
    ${runMetrics(entry)}
    ${entry.external_data?.length ? `<dl class="training-data"><dt>Additional training data</dt>
      <dd>${escapeHTML(entry.external_data.join(", "))}</dd></dl>` : ""}
    ${entry.touch !== "Vision" || group ? `<div class="run-input">
      ${entry.touch === "Vision" ? "" : `<span>Delivered ${frequencies(entry.delivered_hz)}</span>
        <span>Used ${frequencies(entry.used_hz)}</span>${entry.encoding ? `<span>Maps ${formatMap(entry)}</span>` : ""}`}
      ${group ? `<a href="tactile-analysis.html?${query}">Compare tactile gain →</a>` : "No paired run"}
    </div>` : ""}
    ${capabilityProfile(entry, suite)}
    ${taskScores(entry)}
  </div>`;
}

function rowMarkup(entry, index) {
  const { rank, name, team, touch, method, access, source } = entry;
  const badge = isBaseline(entry)
    ? '<span class="baseline-badge" title="Official DexJoCo baseline"><span class="sr-only">Official </span>Baseline</span>'
    : "";
  return `<tr class="result" data-index="${index}">
    <td>${rank}</td>
    <th scope="row"><button aria-expanded="false" aria-controls="details-${index}">
      ${modelMark(entry)}<span>${escapeHTML(name)}<small class="team"><span class="sr-only">Submitted by </span>${escapeHTML(team)}${badge}</small></span>
      <span class="sr-only"> · ${touch}</span>
    </button></th>
    <td class="score"><span>${score(entry)}</span><small title="${entry.trials * suite.length} episodes">${tierLabel(entry)}${spread(entry)}</small></td>
    <td class="capability-column">${capabilityBars(entry, suite)}</td>
    <td class="method-column"><span class="method" data-method="${entry.method_type}">${method}</span></td>
    <td>${touch === "Vision" ? '<span class="vision">Vision only</span>' : touch}</td>
    <td class="origin"><span class="status ${escapeHTML(source)}">${escapeHTML(source)}</span>
      ${access === "Open" ? `<small class="open-badge" title="${pendingCheckpoint(entry) ? "Public code · Evaluated checkpoint pending" : "Public code, instructions and any required weights"}">
        <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="7.5" width="10" height="7" rx="1.8"/>
          <path d="M8.5 7.5V4.6a3 3 0 0 1 6 0V6M6.5 10.5v1.2"/></svg>Open</small>` : `<small>${escapeHTML(access)}</small>`}</td>
    <td class="highlights">${highlights(entry) || "—"}</td>
    <td><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></td>
  </tr><tr id="details-${index}" hidden><td colspan="9"></td></tr>`;
}

function exportRows(rows, view) {
  const splits = rows.some(taskSplits) ? conditions : [];
  const fields = ["Protocol", "View", "Rank", "Model", "Team", "Version", "Method", "Input", "Access",
    "Source", "Submitted", "Evaluation", "Episodes", "Delivered", "Used", "Deformation encoding", "Success (%)", "Seed SD (pp)",
    ...submissions.tasks.map(id => id + " (%)"),
    ...suite.flatMap(task => splits.map(([, label]) => `${task.id} ${label} (%)`))];
  const data = rows.map(row => [protocol(), view, row.rank, row.name, row.team, row.version,
    row.method, row.touch, row.access, row.source, row.submitted_at ?? "", row.tier, row.trials * suite.length,
    frequencies(row.delivered_hz), frequencies(row.used_hz), row.encoding ?? "", row.mean.toFixed(1), row.std?.toFixed(1) ?? "",
    ...suite.map((_, i) => number(rate(row, i))),
    ...suite.flatMap(task => splits.map(([key]) => conditionRate(row, task, key) ?? ""))]);
  const csv = [fields, ...data].map(row => row.map(value =>
    '"' + String(value).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  const link = document.createElement("a");
  link.download = `dexjoco2-${view}-${mode}.csv`;
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function initRanking() {
  const filters = document.querySelector(".filters");
  const tbody = document.querySelector(".ranks tbody");
  const empty = document.querySelector(".no-results");
  const download = document.querySelector(".export");
  const drawRanks = initAscent(score, index => {
    const button = tbody.querySelector(`[data-index="${index}"] button`);
    if (button.getAttribute("aria-expanded") === "false") button.click();
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "start" });
  });
  let view = "overall";
  let rows = [];

  function render() {
    const { q, full, ...filter } = Object.fromEntries(new FormData(filters));
    const search = q.trim().toLowerCase();
    const selected = Object.entries(filter).filter(([, value]) => value);
    const ranked = rankResults(results[mode], view, !!full);
    rows = ranked.filter(row => [row.name, row.team].some(value => value.toLowerCase().includes(search)) &&
      selected.every(([key, value]) => row[key] === value));
    tbody.innerHTML = rows.map(rowMarkup).join("");
    drawRanks(rows, ranked.length);
    filters.querySelector("[type=reset]").hidden = !selected.length && !search && !full;
    filters.querySelector(".count").textContent = rows.length + (rows.length === 1 ? " entry" : " entries");
    empty.hidden = !!rows.length;
    download.disabled = !rows.length;
  }

  tbody.addEventListener("click", event => {
    const tr = event.target.closest(".result");
    if (!tr) return;
    const panel = tr.nextElementSibling;
    const button = tr.querySelector("button");
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", !panel.hidden);
    if (!panel.hidden) {
      const winner = rows[tr.dataset.index];
      const history = results[mode].filter(row => row.family === winner.family);
      const groups = comparisonGroups(results[mode]);
      function display(entry) {
        panel.cells[0].innerHTML = details(entry, history, groups);
        initRadar(panel);
        const picker = panel.querySelector("select");
        if (picker) picker.onchange = () => {
          display(history[picker.value]);
          panel.querySelector("select").focus({ preventScroll: true });
        };
      }
      display(history.find(row => row.id === winner.id));
    }
  });

  for (const button of document.querySelectorAll("[data-view]")) {
    button.onclick = () => {
      view = button.dataset.view;
      group("view", view);
      const touch = filters.elements.touch;
      touch.disabled = view === "vision";
      if (touch.disabled) touch.value = "";
      render();
    };
  }
  filters.oninput = render;
  // Native reset restores the form controls after the reset event.
  filters.onreset = () => setTimeout(render, 0);
  filters.onsubmit = event => event.preventDefault();
  empty.querySelector("button").onclick = () => filters.reset();
  download.onclick = () => exportRows(rows, view);
  initExecution(render);
}

function initAnalysis() {
  const picker = document.querySelector("#analysis select");
  const notes = document.querySelector("[data-comparison-notes]");
  const comparisons = document.querySelector(".comparisons");
  const sort = document.querySelector("[data-sort]");
  let sorted = false;
  let groups;
  let selected;
  let requestedConfig = params.get("config");
  let touch = params.get("touch") || "Both";

  function chooseGroup() {
    const group = groups[picker.selectedIndex];
    const candidates = group.filter(row => row.touch !== "Vision");
    selected = candidates.find(row => row.config === requestedConfig) ||
      candidates.find(row => row.touch === touch) || candidates[0];
    render();
  }

  function render() {
    const group = groups[picker.selectedIndex];
    const baseline = group[0];
    notes.textContent = selected.comparison_notes || baseline.comparison_notes || "";
    notes.hidden = !notes.textContent;
    touch = selected.touch;
    const label = row => group.filter(other => other.touch === row.touch).length > 1 ?
      inputLabel(row) : row.touch;
    const showNames = group.some(row => row.family !== baseline.family);
    const modelName = row => showNames ? ` <small>${escapeHTML(row.name)}</small>` : "";
    comparisons.innerHTML = `<div>Vision${modelName(baseline)}<strong>${score(baseline)}</strong>Baseline</div>` +
      ["Wrench", "Deform", "Both"].map(input => {
        const matches = group.filter(row => row.touch === input);
        if (!matches.length) return `<div>${input}<strong>—</strong>No paired run</div>`;
        return matches.map(row => `<button data-row="${group.indexOf(row)}" data-touch="${input}" aria-pressed="${selected === row}">${label(row)}${modelName(row)}
          <strong>${score(row)}</strong>${signed(row.mean - baseline.mean)} pp</button>`).join("");
      }).join("");
    document.querySelector("[data-input]").textContent = label(selected);
    const breakdown = suite.map((task, i) => {
      const vision = rate(baseline, i);
      const value = rate(selected, i);
      return { task, vision, value, gain: value - vision };
    });
    if (sorted) breakdown.sort((a, b) => b.gain - a.gain);
    const extent = Math.max(1, ...breakdown.map(row => Math.abs(row.gain)));
    document.querySelector(".breakdown tbody").innerHTML = breakdown.map(({task, vision, value, gain}) =>
      `<tr><th scope="row">${taskButton(task)}</th><td>${number(vision)}%</td><td>${number(value)}%</td>
      <td><div class="gain ${gain < 0 ? "negative" : ""}">
        <span style="--size:${50 * Math.abs(gain) / extent}%"></span>${signed(gain)}</div></td></tr>`
    ).join("");
  }

  comparisons.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    selected = groups[picker.selectedIndex][button.dataset.row];
    requestedConfig = selected.config;
    render();
    comparisons.querySelector('[aria-pressed="true"]').focus({preventScroll: true});
  };
  picker.onchange = chooseGroup;
  sort.onclick = () => {
    sorted = !sorted;
    sort.textContent = sorted ? "Restore task order" : "Sort by gain ↓";
    render();
  };
  initExecution(() => {
    const previous = groups?.[picker.selectedIndex]?.[0];
    groups = comparisonGroups(results[mode]);
    picker.replaceChildren();
    for (const [row] of groups) {
      picker.add(new Option(`${row.name} · ${row.team} · ${versionLabel(row)} · ${row.tier} · ${row.comparison_id}`, row.name));
    }
    document.querySelector("#analysis .no-results").hidden = !!groups.length;
    picker.disabled = !groups.length;
    notes.hidden = true;
    for (const element of document.querySelectorAll(".comparisons, .breakdown, .task-heading")) {
      element.hidden = !groups.length;
    }
    if (!groups.length) return;
    const initial = groups.findIndex(([row]) => previous ?
      row.team === previous.team && row.version === previous.version && row.tier === previous.tier && row.comparison_id === previous.comparison_id :
      row.name === params.get("model") && ["team", "version", "tier", "comparison"].every(key =>
        !params.has(key) || params.get(key) === row[key === "comparison" ? "comparison_id" : key]));
    picker.selectedIndex = Math.max(0, initial);
    chooseGroup();
  });
}
if (board) {
  const analysis = board.closest("#analysis");
  const firstMode = Object.keys(results).find(key =>
    analysis ? comparisonGroups(results[key]).length : results[key].length);
  document.querySelector(".board-welcome").hidden = !!firstMode;
  if (firstMode) {
    initTaskDemo();
    if (!params.has("mode")) mode = firstMode;
    board.hidden = false;
    if (analysis) initAnalysis();
    else initRanking();
  }
}
