(() => {
  "use strict";

  const film = document.querySelector("[data-film]");
  const videos = document.querySelectorAll("video:not([data-intro-video], [data-film] video)");
  const connection = navigator.connection;
  const manualPlayback = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    || connection?.saveData || ["slow-2g", "2g"].includes(connection?.effectiveType)
    || !("IntersectionObserver" in window);

  let active;
  let pending;
  let timer;
  function cancelStart() {
    clearTimeout(timer);
    pending = null;
  }

  // Include the intro and manually started films in the same playback policy.
  document.addEventListener("play", event => {
    const video = event.target;
    if (!(video instanceof HTMLVideoElement) || video.paused) return;
    cancelStart();
    if (active && active !== video) active.pause();
    active = video;
  }, true);

  // Only start a download after the viewer settles on a film. A tap or click
  // calls play() directly, without waiting for this timer.
  function schedule(video) {
    cancelStart();
    if (document.hidden || !video.paused || video.hasAttribute("data-user-paused")) return;
    pending = video;
    const startY = window.scrollY;
    timer = setTimeout(() => {
      pending = null;
      if (Math.abs(window.scrollY - startY) > 8) return schedule(video);
      if (!document.hidden && !film?.open && video.paused && !video.hasAttribute("data-user-paused")) {
        video.play().catch(() => {});
      }
    }, 160);
  }

  const threshold = 0.55;
  const visible = new Set();
  const automatic = !manualPlayback && new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.intersectionRatio >= threshold) {
        visible.add(video);
        schedule(video);
      } else {
        visible.delete(video);
        if (pending === video) cancelStart();
        video.pause();
      }
    }
  }, { threshold });

  const manual = "IntersectionObserver" in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) entry.target.pause();
    }
  });

  videos.forEach(video => {
    if (automatic && !video.closest("[data-trajectory], .thumb-rail, .vision-strip")) {
      automatic.observe(video);
    } else {
      if (video.matches("[data-domain-video], [data-generation-video]")) video.loop = true;
      if (manual) manual.observe(video);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelStart();
      active?.pause();
    } else {
      for (const video of visible) {
        if (!video.hasAttribute("data-user-paused")) {
          schedule(video);
          break;
        }
      }
    }
  });
})();
