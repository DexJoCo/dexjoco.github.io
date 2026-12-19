import signals from "../../_data/trajectory.json";

// DexJoCo2 • pipette_transfer • de8a60f9-d83d-4601-9ffe-1dfd66c25b2e
// Aligned to the standard RGB replay. See README for units and provenance.
export function initTrajectory() {
  const section = document.querySelector("[data-trajectory]");
  if (!section) return;

  const video = section.querySelector("video");
  const inspector = section.querySelector(".trajectory-inspector");
  const slider = inspector.querySelector("input");
  const play = inspector.querySelector(".trace-playback button");
  const time = inspector.querySelector("[data-time]");
  const events = [...inspector.querySelectorAll("[data-frame]")];
  const last = signals.depth.length - 1;
  const units = { depth: " mm", travel: " mm", volume: " µL" };
  let current;
  let animation;

  // The chart paths are static. Only the shared cursor and readings move.
  const traces = [...inspector.querySelectorAll("[data-signal]")].map(row => {
    const name = row.dataset.signal;
    const series = signals[name];
    const max = Math.ceil(Math.max(...series));
    const points = series.map((value, i) =>
      (1000 * i / last).toFixed(2) + "," + (95 - 90 * value / max).toFixed(2)
    );
    row.querySelector("path").setAttribute("d", "M" + points.join("L"));
    return { row, output: row.querySelector("strong"), name, series, max };
  });

  function show(index) {
    if (index === current) return;
    current = index;
    const seconds = (index / signals.fps).toFixed(2);
    slider.value = index;
    inspector.style.setProperty("--fraction", index / last);
    inspector.style.setProperty("--at", 100 * index / last + "%");
    time.textContent = seconds + " / " + (last / signals.fps).toFixed(2) + " s";
    const readings = traces.map(({ row, output, name, series, max }) => {
      const value = series[index];
      row.style.setProperty("--level", 95 - 90 * value / max + "%");
      output.textContent = value.toFixed(name === "volume" ? 0 : 2) + units[name];
      return row.firstElementChild.firstChild.textContent + output.textContent;
    });
    slider.setAttribute("aria-valuetext", seconds + " seconds, " + readings.join(", "));
    events.forEach(button => {
      const active = index === Number(button.dataset.frame);
      button.classList.toggle("is-current", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function follow() {
    if (video.paused) return;
    show(Math.min(last, Math.floor(video.currentTime * signals.fps)));
    animation = requestAnimationFrame(follow);
  }

  function seek(index) {
    video.pause();
    show(index);
    // Select the middle of the frame to avoid rounding down on a seek.
    if (!video.readyState) video.preload = "auto";
    video.currentTime = (index + 0.5) / signals.fps;
  }

  slider.addEventListener("input", () => seek(slider.valueAsNumber));

  // Preview a sample without seeking or changing any synchronized readings.
  const cursor = slider.parentElement;
  const preview = document.createElement("span");
  preview.className = "trace-preview";
  preview.hidden = true;
  preview.setAttribute("aria-hidden", "true");
  cursor.append(preview);
  slider.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || event.buttons) return;
    const { left, width } = cursor.getBoundingClientRect();
    const sample = Math.round(last * Math.max(0, Math.min(1, (event.clientX - left) / width)));
    preview.style.setProperty("--hover", (100 * sample / last) + "%");
    preview.dataset.preview = (sample / signals.fps).toFixed(2) + " s";
    preview.hidden = false;
  });
  slider.addEventListener("pointerleave", () => { preview.hidden = true; });
  slider.addEventListener("pointerdown", () => { preview.hidden = true; });
  events.forEach(button => button.addEventListener("click", () => seek(Number(button.dataset.frame))));
  play.addEventListener("click", () => {
    if (!video.paused) return video.pause();
    if (current === last) seek(0);
    else if (!video.readyState) seek(current);
    video.play().catch(error => {
      if (error.name === "AbortError") return;
      video.controls = true;
      inspector.hidden = true;
    });
  });
  video.addEventListener("play", () => {
    play.classList.add("is-playing");
    play.setAttribute("aria-label", "Pause trajectory");
    follow();
  });
  video.addEventListener("pause", () => {
    cancelAnimationFrame(animation);
    play.classList.remove("is-playing");
    play.setAttribute("aria-label", "Play trajectory");
  });
  video.addEventListener("ended", () => show(last));
  video.addEventListener("error", () => {
    inspector.hidden = true;
    video.controls = true;
  });

  video.controls = false;
  show(slider.valueAsNumber);
  inspector.hidden = false;
}
