import { enhancePlayer } from "../core/player.js";

export function initTasks() {
  const viewer = document.querySelector("[data-task-viewer]");
  if (!viewer) return;

  const tasks = [...viewer.querySelectorAll("[data-task]")];
  if (!tasks.length) return;

  const picker = viewer.querySelector("[data-task-picker]");
  const select = viewer.querySelector("select");
  const position = viewer.querySelector("[data-task-position]");
  const status = viewer.querySelector("[data-task-status]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const filters = document.querySelector("[data-filters]");
  const skills = [...filters.querySelectorAll("[data-skill]")];
  const skillMenu = filters.querySelector("select");
  let matches = [];
  let current = 0;

  // Keep quick back/forward switches warm without retaining all 18 recordings.
  const recent = new Set();
  viewer.addEventListener("play", event => {
    const video = event.target;
    if (!(video instanceof HTMLVideoElement) || video.paused) return;
    recent.delete(video);
    recent.add(video);
    if (recent.size <= 3) return;

    const oldest = recent.values().next().value;
    recent.delete(oldest);
    const position = oldest.currentTime;
    // With preload="none", load() discards the buffered media until the next play.
    oldest.load();
    if (position > 0) {
      oldest.addEventListener("loadedmetadata", () => { oldest.currentTime = position; }, { once: true });
    }
  }, true);

  const instructions = tasks.map(task => task.querySelector(".task-copy p").textContent);
  const previews = tasks.map((task, index) => {
    const title = task.querySelector("h3").textContent;

    const button = document.createElement("button");
    button.type = "button";
    button.title = title;
    const image = new Image();
    image.alt = "";
    image.decoding = "async";
    image.loading = "lazy";
    image.fetchPriority = "low";
    button.append(image);
    button.addEventListener("click", () => show(matches.indexOf(index)));
    picker.append(button);
    task.hidden = index !== current;
    return button;
  });

  // The filmstrip only needs small previews, even on high-density screens.
  function loadPreviews() {
    previews.forEach((button, index) => {
      const poster = tasks[index].querySelector("video").poster;
      const image = button.querySelector("img");
      image.addEventListener("error", () => { image.src = poster; }, { once: true });
      image.src = new URL("thumbs/" + poster.split("/").pop(), poster).href;
    });
  }

  function centerPreview() {
    if (picker.scrollWidth <= picker.clientWidth) return;
    const active = previews[current];
    picker.scrollTo({
      left: active.offsetLeft + (active.offsetWidth - picker.clientWidth) / 2,
      behavior: reduceMotion.matches ? "instant" : "smooth"
    });
  }

  function show(index) {
    const next = matches[(index + matches.length) % matches.length];
    if (current !== next) {
      tasks[current].querySelector(".note-trigger").popoverTargetElement?.hidePopover();
      tasks[current].querySelector("video").pause();
      tasks[current].hidden = true;
      current = next;
      tasks[current].hidden = false;
    }

    enhancePlayer(tasks[current].querySelector("video"));
    const rank = matches.indexOf(current);
    select.selectedIndex = rank;
    position.textContent = String(rank + 1).padStart(2, "0") + " / " + String(matches.length).padStart(2, "0");
    status.textContent = skillMenu.selectedOptions[0].text
      + ", " + previews[current].title + ", " + (rank + 1) + " of " + matches.length;
    previews.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === current));
      button.tabIndex = i === current ? 0 : -1;
    });
    centerPreview();
  }

  const filterBar = filters.querySelector('[role="group"]');
  function moveUnderline() {
    const active = filterBar.querySelector('[aria-pressed="true"]');
    if (!active || !active.offsetWidth) return;
    filterBar.style.setProperty("--left", active.offsetLeft + "px");
    filterBar.style.setProperty("--width", active.offsetWidth + "px");
  }
  if ("ResizeObserver" in window) new ResizeObserver(moveUnderline).observe(filterBar);
  document.fonts.ready.then(moveUnderline);

  function filter(skill) {
    matches = [];
    select.replaceChildren();
    tasks.forEach((task, i) => {
      const match = !skill || skill in task.dataset;
      previews[i].hidden = !match;
      if (!match) return;
      task.querySelector(".task-copy p").textContent = skill ? task.dataset[skill] : instructions[i];
      matches.push(i);
      const label = matches.length + ". " + previews[i].title;
      previews[i].setAttribute("aria-label", label);
      select.add(new Option(label, i));
    });
    skills.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.skill === skill)));
    moveUnderline();
    skillMenu.value = skill;
    show(Math.max(0, matches.indexOf(current)));
  }

  skills.forEach(button => {
    skillMenu.add(new Option(button.dataset.skill ? button.textContent : "All skills", button.dataset.skill));
    button.addEventListener("click", () => filter(button.dataset.skill));
  });
  skillMenu.addEventListener("change", () => filter(skillMenu.value));
  filters.hidden = false;

  select.addEventListener("change", () => show(select.selectedIndex));
  viewer.querySelector("[data-task-prev]").addEventListener("click", () => show(matches.indexOf(current) - 1));
  viewer.querySelector("[data-task-next]").addEventListener("click", () => show(matches.indexOf(current) + 1));

  picker.addEventListener("keydown", (event) => {
    const columns = getComputedStyle(picker).gridTemplateColumns.split(" ").length;
    const rank = matches.indexOf(current);
    const keys = { ArrowLeft: rank - 1, ArrowRight: rank + 1, Home: 0, End: matches.length - 1 };
    if (columns > 1 && matches.length > columns) {
      keys.ArrowUp = rank - columns;
      keys.ArrowDown = rank + columns;
    }
    if (!(event.key in keys)) return;
    event.preventDefault();
    show(keys[event.key]);
    previews[current].focus({ preventScroll: true });
  });

  // Leave player gestures and filmstrip scrolling to their own controls.
  let start;
  viewer.addEventListener("touchstart", (event) => {
    start = null;
    if (event.target.closest(".demo-controls")) return;
    if (event.touches.length !== 1 || !event.target.closest("[data-task]")) return;
    const touch = event.touches[0];
    if (event.target.matches("video[controls]") && event.target.getBoundingClientRect().bottom - touch.clientY < 80) return;
    start = { clientX: touch.clientX, clientY: touch.clientY };
  }, { passive: true });
  viewer.addEventListener("touchend", (event) => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) show(matches.indexOf(current) + (dx < 0 ? 1 : -1));
  }, { passive: true });

  viewer.querySelector(".task-controls").hidden = false;
  picker.hidden = false;
  viewer.classList.add("is-ready");
  filter("");
  if ("IntersectionObserver" in window) {
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      loadPreviews();
    }, { rootMargin: "160px 0px" });
    nearby.observe(viewer);
  } else {
    loadPreviews();
  }
  window.addEventListener("resize", centerPreview);
}
