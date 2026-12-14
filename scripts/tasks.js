(() => {
  "use strict";

  const viewer = document.querySelector("[data-task-viewer]");
  if (!viewer) return;

  const tasks = [...viewer.querySelectorAll("[data-task]")];
  if (!tasks.length) return;

  const picker = viewer.querySelector("[data-task-picker]");
  const select = viewer.querySelector("select");
  const position = viewer.querySelector("[data-task-position]");
  const status = viewer.querySelector("[data-task-status]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;

  const previews = tasks.map((task, index) => {
    const title = task.querySelector("h3").textContent;
    const label = (index + 1) + ". " + title;
    select.add(new Option(label, index));

    const button = document.createElement("button");
    button.type = "button";
    button.title = title;
    button.setAttribute("aria-label", label);
    const image = new Image();
    image.alt = "";
    image.src = task.querySelector("video").poster;
    button.append(image);
    button.addEventListener("click", () => show(index));
    picker.append(button);
    task.hidden = index !== current;
    return button;
  });

  function centerPreview() {
    if (picker.scrollWidth <= picker.clientWidth) return;
    const active = previews[current];
    picker.scrollTo({
      left: active.offsetLeft + (active.offsetWidth - picker.clientWidth) / 2,
      behavior: reduceMotion.matches ? "instant" : "smooth"
    });
  }

  function show(index) {
    const next = (index + tasks.length) % tasks.length;
    if (current !== next) {
      tasks[current].querySelector("video").pause();
      tasks[current].hidden = true;
      current = next;
      tasks[current].hidden = false;
    }

    select.selectedIndex = current;
    position.textContent = String(current + 1).padStart(2, "0") + " / " + tasks.length;
    status.textContent = select.options[current].text;
    previews.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === current));
      button.tabIndex = i === current ? 0 : -1;
    });
    centerPreview();
  }

  select.addEventListener("change", () => show(select.selectedIndex));
  viewer.querySelector("[data-task-prev]").addEventListener("click", () => show(current - 1));
  viewer.querySelector("[data-task-next]").addEventListener("click", () => show(current + 1));

  picker.addEventListener("keydown", (event) => {
    const columns = getComputedStyle(picker).gridTemplateColumns.split(" ").length;
    const keys = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: tasks.length - 1 };
    if (columns > 1) {
      keys.ArrowUp = current - columns;
      keys.ArrowDown = current + columns;
    }
    if (!(event.key in keys)) return;
    event.preventDefault();
    show(keys[event.key]);
    previews[current].focus({ preventScroll: true });
  });

  // Let the browser handle native video controls and scrolling in the filmstrip.
  let start;
  viewer.addEventListener("touchstart", (event) => {
    start = null;
    if (event.touches.length !== 1 || !event.target.closest("[data-task]")) return;
    const touch = event.touches[0];
    if (event.target.matches("video") && event.target.getBoundingClientRect().bottom - touch.clientY < 80) return;
    start = { clientX: touch.clientX, clientY: touch.clientY };
  }, { passive: true });
  viewer.addEventListener("touchend", (event) => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  viewer.querySelector(".task-controls").hidden = false;
  picker.hidden = false;
  viewer.classList.add("is-ready");
  show(0);
  window.addEventListener("resize", centerPreview);
})();
