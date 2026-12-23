import { resultsFor, rankResults, comparisonGroups } from "./core/ranking.js";
import { initNavigation } from "./components/navigation.js";
import { initAscent, modelMark } from "./components/ascent.js";
import { drawContact } from "./components/contact-surface.js";
import tasks from "../_data/tasks.json";
import preview from "../_data/preview-results.json";

initNavigation();
drawContact(document.querySelector(".board-heading canvas"));

const results = { sync: resultsFor(preview, "sync"), rt: resultsFor(preview, "rt") };
const suite = preview.tasks.map(id => tasks.find(task => task.id === id));
const params = new URLSearchParams(location.search);
let mode = params.get("mode") === "rt" ? "rt" : "sync";
const protocol = () => mode === "sync" ? "Synchronous" : "Asynchronous (Real-Time)";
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

function taskLink(task) {
  const file = task.id + "_ego_tactile_960x1080";
  return `<a href="assets/video/dexjoco2/${file}.mp4" target="_blank" rel="noopener">
      <img src="assets/image/video-posters/dexjoco2/thumbs/${file}.webp" loading="lazy" alt="">
      ${task.title}</a>`;
}

const number = n => Number(n.toFixed(1));
const rate = (entry, i) => entry.counts[i] * 100 / entry.trials;
const score = entry => entry.mean.toFixed(1) + "%";
const signed = n => (n > 0 ? "+" : "") + number(n);
const frequencies = hz => [hz.finger_wrench && `Wrench ${hz.finger_wrench} Hz`,
  hz.deform_map && `Deform ${hz.deform_map} Hz`].filter(Boolean).join(" + ");
const spread = row => row.std === null ? "" : ` ± ${row.std.toFixed(1)} pp`;

function details(entry, history, groups) {
  const group = groups.find(rows => rows.includes(entry));
  const query = new URLSearchParams({ mode, model: entry.name, team: entry.team, version: entry.version,
    tier: entry.tier, comparison: entry.comparison_id, config: entry.config });
  const options = history.map((row, index) => `<option value="${index}" ${row === entry ? "selected" : ""}>
    v${row.version} · ${frequencies(row.used_hz) || "Vision"} · ${row.tier} · ${score(row)} · ${row.source}</option>`);
  return `<div class="expanded">
    <div><strong>${entry.name} · v${entry.version} · ${entry.touch} · ${protocol()}</strong>
    ${group ? `<a href="tactile-analysis.html?${query}">Compare tactile gain →</a>` : "No paired run"}</div>
    ${history.length > 1 ? `<label class="history">Versions and configurations
      <select aria-label="Versions and configurations">${options.join("")}</select></label>` : ""}
    <p class="run-summary">${entry.tier} · ${score(entry)}${spread(entry)} · ${entry.trials * suite.length} episodes · ${entry.source}
    ${entry.touch === "Vision" ? " · No tactile input" :
      ` · Delivered ${frequencies(entry.delivered_hz)} · Used ${frequencies(entry.used_hz)}`}</p>
    <ul>${suite.map((task, i) => `<li>${taskLink(task)}
      <b title="${entry.counts[i]} of ${entry.trials} trials">${number(rate(entry, i))}%</b></li>`).join("")}</ul>
    <small>${entry.trials} trials per task. Select a task to watch its benchmark demonstration.</small>
  </div>`;
}

function rowMarkup(entry, index) {
  const { rank, name, team, touch, method, access, source } = entry;
  const bars = suite.map((task, i) => {
    const value = number(rate(entry, i));
    return `<i style="--rate:${value}%" title="${task.title} · ${value}%"></i>`;
  });
  return `<tr class="result" data-index="${index}">
    <td>${rank}</td>
    <th scope="row"><button aria-expanded="false" aria-controls="details-${index}">
      ${modelMark(name)}<span>${name} <small class="version">v${entry.version}</small><small class="team"><span class="sr-only">Submitted by </span>${team}</small></span>
      <span class="sr-only"> · ${touch}</span>
    </button></th>
    <td><span class="method ${method}">${method}</span></td>
    <td>${touch === "Vision" ? '<span class="vision">Vision only</span>' : touch}</td>
    <td>${access}</td>
    <td><span class="status ${source}">${source}</span></td>
    <td class="score"><span>${score(entry)}</span><small title="${entry.trials * suite.length} episodes">${entry.tier}${spread(entry)}</small></td>
    <td><span class="profile">${bars.join("")}</span></td>
    <td><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></td>
  </tr><tr id="details-${index}" hidden><td colspan="9"></td></tr>`;
}

function exportRows(rows, view) {
  const fields = ["Data", "Protocol", "View", "Rank", "Model", "Team", "Version", "Method", "Input", "Access",
    "Source", "Evaluation", "Episodes", "Delivered", "Used", "Success (%)", "Seed SD (pp)", ...preview.tasks.map(id => id + " (%)")];
  const data = rows.map(row => ["Simulated", protocol(), view, row.rank, row.name, row.team, row.version,
    row.method, row.touch, row.access, row.source, row.tier, row.trials * suite.length,
    frequencies(row.delivered_hz), frequencies(row.used_hz), row.mean.toFixed(1), row.std?.toFixed(1) ?? "",
    ...suite.map((_, i) => number(rate(row, i)))]);
  const csv = [fields, ...data].map(row => row.map(value =>
    '"' + String(value).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  const link = document.createElement("a");
  link.download = `dexjoco2-simulated-${view}-${mode}.csv`;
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
    const baseline = group.find(row => row.touch === "Vision");
    touch = selected.touch;
    const label = row => group.filter(other => other.touch === row.touch).length > 1 ?
      frequencies(row.used_hz) : row.touch;
    comparisons.innerHTML = `<div>Vision<strong>${score(baseline)}</strong>Baseline</div>` +
      ["Wrench", "Deform", "Both"].map(input => {
        const matches = group.filter(row => row.touch === input);
        if (!matches.length) return `<div>${input}<strong>—</strong>No paired run</div>`;
        return matches.map(row => `<button data-row="${group.indexOf(row)}" data-touch="${input}" aria-pressed="${selected === row}">${label(row)}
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
      `<tr><th scope="row">${taskLink(task)}</th><td>${number(vision)}%</td><td>${number(value)}%</td>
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
      picker.add(new Option(`${row.name} · ${row.team} · v${row.version} · ${row.tier} · ${row.comparison_id}`, row.name));
    }
    document.querySelector("#analysis .no-results").hidden = !!groups.length;
    picker.disabled = !groups.length;
    for (const element of document.querySelectorAll(".comparisons, .breakdown, .task-heading")) {
      element.hidden = !groups.length;
    }
    if (!groups.length) return;
    const initial = groups.findIndex(([row]) => previous ?
      row.family === previous.family && row.version === previous.version && row.comparison_id === previous.comparison_id :
      row.name === params.get("model") && ["team", "version", "tier", "comparison"].every(key =>
        !params.has(key) || params.get(key) === row[key === "comparison" ? "comparison_id" : key]));
    picker.selectedIndex = Math.max(0, initial);
    chooseGroup();
  });
}
if (document.querySelector("#ranking")) initRanking();
if (document.querySelector("#analysis")) initAnalysis();
