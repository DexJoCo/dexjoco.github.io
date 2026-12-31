import { allowAutoplay } from "../core/media.js";

// The cover is a short, silent accent. Keep the stills for reduced motion,
// slow connections and browsers that block autoplay.
function animateCover(clip) {
  let timer;
  const stop = () => {
    clearTimeout(timer);
    clip.pause();
    clip.hidden = true;
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.8 || document.hidden) return stop();
    observer.disconnect();
    clip.play().then(() => {
      clip.hidden = false;
      timer = setTimeout(stop, 4200);
    }).catch(stop);
  }, { threshold: 0.8 });
  observer.observe(clip.closest(".year-art"));
  clip.addEventListener("ended", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
}

// Each side may play while the other is active. Remember pauses made
// with the native controls across scroll and tab changes.
function initComparison(video) {
  let visible = false;
  let pausedByViewer = false;
  const update = () => {
    if (!visible || document.hidden) video.pause();
    else if (!pausedByViewer) video.play().catch(() => {});
  };
  video.addEventListener("pause", () => {
    if (visible && !document.hidden) pausedByViewer = true;
  });
  video.addEventListener("play", () => { pausedByViewer = false; });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.35;
    update();
  }, { threshold: 0.35 });
  observer.observe(video);
  document.addEventListener("visibilitychange", update);
}

function countUp(node) {
  const label = node.textContent;
  const target = Number(label.replace(/\D/g, ""));
  const start = performance.now();
  const suffix = label.endsWith("+") ? "+" : "";
  function frame(now) {
    const t = Math.min(1, (now - start) / 800);
    const current = Math.round(target * (1 - (1 - t) ** 3));
    node.textContent = current.toLocaleString("en-US") + suffix;
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function initReview() {
  for (const entry of document.querySelectorAll("[data-review-until]")) {
    entry.hidden = Date.now() >= Date.parse(entry.dataset.reviewUntil);
  }
  const clip = document.querySelector("[data-year-clip]");
  if (!clip) return;
  if (allowAutoplay() && "IntersectionObserver" in window) {
    animateCover(clip);
    document.querySelectorAll("[data-comparison]").forEach(initComparison);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (entry.target.hasAttribute("data-count")) countUp(entry.target);
        else entry.target.classList.add("is-drawn");
      }
    });
    document.querySelectorAll(".year-plot, [data-count]").forEach(node => observer.observe(node));
  }

  const chart = document.querySelector(".year-chart");
  if (!chart) return;
  const months = chart.querySelectorAll("button");
  const output = chart.querySelector("output");
  for (const button of months) {
    const select = () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      for (const item of months) item.setAttribute("aria-pressed", String(item === button));
      output.textContent = button.dataset.detail;
    };
    button.addEventListener("focus", select);
    button.addEventListener("pointerenter", select);
    button.addEventListener("click", select);
  }
}
