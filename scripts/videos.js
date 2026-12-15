(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const videos = document.querySelectorAll("video:not([data-intro-video])");
  const manualPlayback = reduceMotion
    || window.matchMedia("(max-width: 720px), (pointer: coarse)").matches
    || navigator.connection?.saveData;

  // Inspect recorded signals and browse the original demo grids at rest.
  const autoplay = [];
  videos.forEach((video) => {
    if (!manualPlayback && !video.closest("[data-trajectory], .thumb-rail, .vision-strip")) {
      autoplay.push(video);
      return;
    }
    video.removeAttribute("autoplay");
    video.pause();
    if (video.closest("[data-trajectory], .demo-player")) return;
    if (video.matches("[data-domain-video], [data-generation-video]")) video.loop = true;
    else video.controls = true;
  });

  // Don't leave another demonstration playing beside the one being inspected.
  const allPlayers = document.querySelectorAll("video");
  document.addEventListener("play", event => {
    if (!(event.target instanceof HTMLVideoElement) || event.target.paused) return;
    allPlayers.forEach(other => {
      if (other !== event.target && !other.paused) other.pause();
    });
  }, true);

  if ("IntersectionObserver" in window) {
    const pauseWhenHidden = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) entry.target.pause();
      });
    });
    videos.forEach(video => pauseWhenHidden.observe(video));
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) videos.forEach(video => video.pause());
  });
  if (!autoplay.length) return;

  // Warm nearby videos without downloading every video on page load.
  const prepareVideo = (video) => {
    if (video.preload === "none") {
      video.preload = "metadata";
      video.load();
    }
  };

  if ("IntersectionObserver" in window) {
    const preloadWhenNear = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        prepareVideo(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "400px 0px", threshold: 0 });
    autoplay.forEach((video) => preloadWhenNear.observe(video));
  } else {
    autoplay.forEach(prepareVideo);
  }

  if ("IntersectionObserver" in window) {
    const threshold = 0.55;
    const visibleVideos = new Set();
    const resume = (video) => {
      if (!document.hidden && !video.hasAttribute("data-user-paused")) video.play().catch(() => {});
    };
    const playWhenVisible = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
          if (visibleVideos.has(video)) return;
          visibleVideos.add(video);
          prepareVideo(video);
          resume(video);
        } else {
          visibleVideos.delete(video);
          video.pause();
        }
      });
    }, { threshold });
    autoplay.forEach((video) => playWhenVisible.observe(video));

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) visibleVideos.forEach(resume);
    });
  }
})();
