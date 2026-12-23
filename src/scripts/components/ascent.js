// Original marks for the six fictional model families in the preview.
const marks = {
  "Helix V2": ["#be4929", '<path d="M9 5c0 10 14 12 14 22M23 5c0 10-14 12-14 22M10 8h12M10 24h12"/>'],
  "Orbit 3": ["#385783", '<ellipse cx="16" cy="16" rx="13" ry="6" transform="rotate(-40 16 16)"/><circle cx="16" cy="16" r="2" fill="white"/><circle cx="8" cy="7" r="1"/>'],
  Kite: ["#147263", '<path d="M4 14 27 5l-9 23-4-10z" fill="white" stroke="none"/><path d="M14 18 26 6" stroke="#147263" stroke-width="2"/>'],
  "Relay 1.5": ["#745680", '<path d="M5 21 14 9m-3 14 10-14m-3 14 9-12" stroke-width="3.8"/>'],
  SoraGrip: ["#286e86", '<path d="M6 12v6a10 10 0 0 0 20 0v-6m-15-3v9a5 5 0 0 0 10 0V9M16 6v10"/>'],
  Folio: ["#464540", '<path d="M6 25V7q19-2 19 0 0 18-19 18Zm1-1L20 12"/>']
};

export function modelMark(name) {
  const [color, paths] = marks[name] || ["#555550", '<circle cx="16" cy="16" r="8"/>'];
  return `<svg class="model-mark" style="--mark:${color}" viewBox="0 0 32 32" aria-hidden="true">${paths}</svg>`;
}

// Y positions along the ridge, sampled from the summit towards the left edge.
// Share one interpolated contour between the orange trace and the model pins.
const heights = [26.2, 29.5, 35, 41, 47, 53, 58.6, 63.1, 65.6, 68.1, 70.8, 74.2, 76.8, 79.5, 81.5];
const position = fraction => 83.5 - 79.3 * fraction;
function elevation(fraction) {
  const step = fraction * (heights.length - 1);
  const i = Math.min(Math.floor(step), heights.length - 2);
  const t = step - i;
  const start = heights[i], end = heights[i + 1];
  const a = i ? (end - heights[i - 1]) / 2 : 0;
  const b = ((heights[i + 2] ?? end) - start) / 2;
  return start + t * (1 - t) * ((1 - t) * a - t * b) + t * t * (3 - 2 * t) * (end - start);
}

export function ridgePath() {
  const points = Array.from({ length: 141 }, (_, i) => {
    const fraction = i / 140;
    return [position(fraction) * 3, elevation(fraction)].map(n => +n.toFixed(3));
  });
  return "M" + points.join(" L") + " L0 83";
}

// Ties share a height but retain separate horizontal slots.
export function pinStyle({ rank, place }, count) {
  const span = Math.max(1, count - 1);
  const height = elevation((rank - 1) / span);
  const stem = elevation(place / span) - height + 12;
  return `left:${position(place / span)}%;top:${height - 12}%;--stem:${stem}cqh`;
}

export function initAscent(score, showDetails) {
  const figure = document.querySelector(".ascent");
  const scroll = figure.querySelector(".ascent-scroll");
  const pins = figure.querySelector(".ascent-pins");
  const detail = figure.querySelector(".ascent-detail");
  const [left, right] = figure.querySelectorAll(".ascent-steps button");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  figure.querySelector(".ridge-path path").setAttribute("d", ridgePath());
  function revealActive() {
    const active = pins.querySelector('[aria-pressed="true"]');
    if (active) scroll.scrollLeft = active.offsetLeft - scroll.clientWidth * .7;
  }
  new ResizeObserver(revealActive).observe(scroll);
  let hoverTimer;

  return function drawRanks(rows, count) {
    clearTimeout(hoverTimer);
    figure.hidden = rows.length === 0;
    if (figure.hidden) {
      pins.replaceChildren();
      return;
    }
    const previous = new Map([...pins.children].map(pin => [pin.dataset.key, pin]));
    const fragment = document.createDocumentFragment();
    const moves = [];

    function select(pin, row, index) {
      clearTimeout(hoverTimer);
      if (pin === active) return;
      active?.setAttribute("aria-pressed", "false");
      active = pin;
      pin.setAttribute("aria-pressed", "true");
      detail.querySelector("span").innerHTML = `<strong>#${row.rank} &nbsp;${row.name}</strong><small class="team">${row.team}</small>
        ${row.touch} &middot; ${score(row)} success`;
      detail.setAttribute("aria-label", `Show task scores for ${row.name} by ${row.team}, ${row.touch}, rank ${row.rank}`);
      detail.onclick = () => showDetails(index);
      left.disabled = index === rows.length - 1;
      right.disabled = index === 0;
      function stepTo(next) {
        const target = pins.children[next];
        select(target, rows[next], next);
        scroll.scrollTo({
          left: target.offsetLeft - scroll.clientWidth / 2,
          behavior: reduced.matches ? "instant" : "smooth"
        });
      }
      left.onclick = () => stepTo(index + 1);
      right.onclick = () => stepTo(index - 1);
    }

    let active;
    rows.forEach((row, index) => {
      const key = JSON.stringify([row.team, row.name, row.touch]);
      const pin = previous.get(key) || document.createElement("button");
      pin.dataset.key = key;
      pin.type = "button";
      pin.className = "ascent-pin" + (row.place === 0 ? " summit" : "");
      pin.innerHTML = modelMark(row.name) + `<b>#${row.rank}</b>`;
      pin.setAttribute("aria-label", `Rank ${row.rank}, ${row.name} by ${row.team}, ${row.touch}, ${score(row)}`);
      pin.setAttribute("aria-pressed", "false");
      const start = {left: pin.style.left, top: pin.style.top};
      pin.style.cssText = pinStyle(row, count);
      if (!reduced.matches && start.left && start.left !== pin.style.left) {
        moves.push(() => pin.animate([start, {left: pin.style.left, top: pin.style.top}],
          {duration: 460, easing: "cubic-bezier(.2,.75,.25,1)"}));
      }
      pin.onfocus = pin.onclick = () => select(pin, row, index);
      // Crossing another pin en route to the detail button should not change the selection.
      pin.onpointerenter = event => {
        if (event.pointerType === "mouse") hoverTimer = setTimeout(() => select(pin, row, index), 150);
      };
      pin.onpointerleave = () => clearTimeout(hoverTimer);
      fragment.append(pin);
      if (!index) select(pin, row, index);
    });
    pins.replaceChildren(fragment);
    moves.forEach(move => move());
    // Bring the best visible entry into view on narrow screens.
    revealActive();
  };
}
