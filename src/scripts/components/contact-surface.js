// An illustrative surface, independent of the benchmark measurements.
export function drawContact(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(2, 2);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const bump = (x, y) => Math.exp(-x * x - y * y);
  let offset = 0;
  let target = 0;
  let frame;

  function draw() {
    frame = null;
    offset += (target - offset) * .16;
    ctx.clearRect(0, 0, 600, 220);
    for (let j = -24; j <= 24; j++) {
      for (let i = -49; i <= 49; i++) {
        const x = i / 49;
        const y = j / 24;
        const depth = .96 * bump((x - .15 - offset) * 3.9, (y + .15) * 1.9)
          + .5 * bump((x + .46 - offset) * 4.5, (y - .06) * 2.2)
          + .37 * bump((x - .65) * 5, (y - .42) * 2.6);
        const u = 300 + 238 * x + 49 * y;
        const v = 133 + 47 * y - 19 * x - 109 * depth;
        const fade = Math.min(1, (1.02 - Math.abs(x)) * 5, (1.04 - Math.abs(y)) * 4);
        ctx.fillStyle = depth > .085 ? "#fc6908" : "#716f65";
        ctx.globalAlpha = fade * Math.min(.96, .33 + depth * 1.75);
        ctx.beginPath();
        ctx.arc(u, v, .85 + Math.min(1.15, depth * 2.2), 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    if (Math.abs(target - offset) > .001) frame = requestAnimationFrame(draw);
  }

  function move(to) {
    if (reduced.matches) return;
    target = to;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  canvas.onpointermove = event => move((event.offsetX / canvas.clientWidth - .5) * .55);
  canvas.onpointerleave = () => move(0);
  draw();
}
