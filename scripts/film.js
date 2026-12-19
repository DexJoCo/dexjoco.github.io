(() => {
  "use strict";

  const link = document.querySelector("[data-film-link]");
  const dialog = document.querySelector("[data-film]");
  if (!link || !dialog?.showModal) return;

  const video = dialog.querySelector("video");
  const quality = dialog.querySelector("[data-film-quality]");
  const lowerQuality = quality.querySelector('[value="720"]');
  const error = dialog.querySelector('[role="alert"]');
  link.setAttribute("aria-haspopup", "dialog");

  function loadFilm(position, play) {
    error.hidden = true;
    video.src = lowerQuality.checked ? link.dataset.sd : link.href;
    video.currentTime = position;
    if (play) video.play().catch(() => {
      // Native controls remain available if the browser requires another tap.
    });
  }

  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    loadFilm(0, true);
  });

  quality.addEventListener("change", () => {
    video.preload = "auto";
    loadFilm(video.currentTime, video.error || !video.paused);
  });
  video.addEventListener("error", () => {
    if (!dialog.open) return;
    if (!lowerQuality.checked && video.currentTime === 0) {
      lowerQuality.checked = true;
      loadFilm(0, true);
    } else {
      error.hidden = false;
    }
  });
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    // Drop the source to stop buffering the rest of the film.
    video.removeAttribute("src");
    video.load();
  });
})();
