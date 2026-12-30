import { escapeHTML } from "../core/escape.js";

// DexJoCo2 report, Appendix "Task index", columns D1–D6 in clockwise order.
const capabilities = [
  ["Precision alignment", "Alignment", ["power_screwdriving", "card_swiping", "insert_usb", "assembly"]],
  ["Force regulation", "Force", ["pipette_transfer", "power_screwdriving", "card_swiping",
    "childproof_bottle", "microwave_cook", "water_plant"]],
  ["Multi-finger dexterity", "Dexterity", ["pipette_transfer", "power_screwdriving", "water_plant",
    "click_mouse", "pick_bucket"]],
  ["Functional tool use", "Tool use", ["pipette_transfer", "power_screwdriving", "microwave_cook",
    "water_plant", "photograph", "hammer_nail"]],
  ["Interactive perception", "Perception", ["pipette_transfer", "childproof_bottle", "cabinet_retrieval",
    "weigh_boxes", "photograph"]],
  ["Planning and reasoning", "Planning", ["pipette_transfer", "cabinet_retrieval", "weigh_boxes",
    "microwave_cook", "unlock_phone", "hanoi", "safe_unlocking", "fold_glasses"]]
];

function radar(axes) {
  // Radius 100 puts scores and grid lines on the same percentage scale.
  const point = (i, radius) => {
    const angle = i * Math.PI / 3;
    return [(radius * Math.sin(angle)).toFixed(2), (-radius * Math.cos(angle)).toFixed(2)];
  };
  const ring = radius => axes.map((axis, i) => point(i, radius ?? axis.value)).join(" ");
  return `<svg class="capability-radar" viewBox="-184 -132 368 264" role="group" aria-label="Capability success rates">
    <g class="radar-grid">
      ${[25, 50, 75, 100].map(r => `<polygon points="${ring(r)}"/>`).join("")}
      ${axes.map((_, i) => `<path d="M0 0L${point(i, 100)}"/>`).join("")}
    </g>
    <polygon class="radar-area" points="${ring()}"/>
    ${axes.map(({ name, label, value }, i) => {
      const [x, y] = point(i, value);
      const [tx, ty] = point(i, i % 3 ? 112 : 119);
      const anchor = i % 3 === 0 ? "middle" : i < 3 ? "start" : "end";
      // The sector keeps even coincident zero scores reachable by their axes.
      return `<g class="radar-axis" tabindex="0" role="img" aria-label="${name} ${value.toFixed(1)}%" data-score="${value.toFixed(1)}%">
        <path fill="transparent" d="M0 0L${point(i - .5, 120)}L${point(i + .5, 120)}Z"/>
        <circle cx="${x}" cy="${y}" r="3.8"/>
        <text x="${tx}" y="${ty}" dy=".35em" text-anchor="${anchor}">${label}</text>
      </g>`;
    }).join("")}
    <g class="radar-tip" aria-hidden="true" visibility="hidden">
      <rect x="-33" y="-13" width="66" height="26" rx="6"/>
      <text text-anchor="middle" dy=".35em"></text>
    </g>
  </svg>`;
}

export function initRadar(panel) {
  const tip = panel.querySelector(".radar-tip");
  function hide() {
    tip.setAttribute("visibility", "hidden");
  }
  for (const axis of panel.querySelectorAll(".radar-axis")) {
    const point = axis.querySelector("circle");
    function show() {
      const x = point.cx.baseVal.value;
      const y = point.cy.baseVal.value;
      // Keep the top label clear when the score is near 100%.
      tip.setAttribute("transform", `translate(${x} ${y < -75 ? y + 24 : y - 24})`);
      tip.querySelector("text").textContent = axis.dataset.score;
      tip.setAttribute("visibility", "visible");
    }
    axis.onpointerenter = show;
    axis.onpointerleave = event => { if (event.pointerType !== "touch") hide(); };
    axis.onfocus = show;
    axis.onblur = hide;
    axis.onkeydown = event => { if (event.key === "Escape") hide(); };
  }
}

function capabilityScores({ counts, trials }, suite) {
  const byId = new Map(suite.map(({ id, title }, i) => [id, { title, count: counts[i] }]));
  return capabilities.map(([name, label, ids]) => {
    const tasks = ids.map(id => byId.get(id));
    // Each task has the same trial count. Average before rounding for display.
    const successes = tasks.reduce((total, task) => total + task.count, 0);
    return { name, label, tasks, value: successes * 100 / (tasks.length * trials) };
  });
}

export function capabilityBars(entry, suite) {
  const axes = capabilityScores(entry, suite);
  const labels = axes.map(({ name, value }, i) => `D${i + 1} · ${name} · ${value.toFixed(1)}%`);
  return `<span class="capability-bars" role="img" aria-label="${labels.join(", ")}">
    ${axes.map(({ value }, i) => `<span style="--rate:${value}%" data-label="${labels[i]}">D${i + 1}</span>`).join("")}
  </span>`;
}

export function capabilityProfile(entry, suite) {
  const { trials } = entry;
  const axes = capabilityScores(entry, suite);
  return `<section class="capabilities" aria-label="Capability profile">
    <div class="run-summary"><h3>Capability profile</h3>
      <span>Mean success rate across the listed tasks</span></div>
    <div class="capability-body">
      ${radar(axes)}
      <div class="capability-scores">
        ${axes.map(({ name, tasks, value }, i) => `<details>
          <summary><span class="dimension">D${i + 1}</span>${name}
            <span class="task-count">${tasks.length} tasks</span><b>${value.toFixed(1)}%</b>
            <svg class="arrow" aria-hidden="true"><use href="#down"/></svg>
          </summary>
          <dl>${tasks.map(({ title, count }) => `<div><dt>${escapeHTML(title)}</dt>
            <dd>${Number((count * 100 / trials).toFixed(1))}%</dd></div>`).join("")}</dl>
        </details>`).join("")}
      </div>
    </div>
  </section>`;
}
