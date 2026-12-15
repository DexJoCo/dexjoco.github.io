(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const videos = document.querySelectorAll("video:not([data-intro-video])");
  const manualPlayback = reduceMotion
    || window.matchMedia("(max-width: 720px), (pointer: coarse)").matches
    || navigator.connection?.saveData;

  // On phones, keep the poster until the visitor chooses to play a video.
  if (manualPlayback) {
    videos.forEach((video) => {
      video.removeAttribute("autoplay");
      video.pause();
      // The two film viewers provide their own playback controls.
      if (video.matches("[data-domain-video], [data-generation-video]")) video.loop = true;
      else video.controls = true;
      video.addEventListener("play", () => {
        videos.forEach((other) => {
          if (other !== video && !other.paused) other.pause();
        });
      });
    });

    if ("IntersectionObserver" in window) {
      const pauseWhenHidden = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) entry.target.pause();
        });
      });
      videos.forEach((video) => pauseWhenHidden.observe(video));
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) videos.forEach((video) => video.pause());
    });
    return;
  }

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
    videos.forEach((video) => preloadWhenNear.observe(video));
  } else {
    videos.forEach(prepareVideo);
  }

  if ("IntersectionObserver" in window) {
    const visibleVideos = new Set();
    const resume = (video) => {
      if (!document.hidden && !video.hasAttribute("data-user-paused")) video.play().catch(() => {});
    };
    const playWhenVisible = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        const threshold = video.hasAttribute("data-generation-video") ? 0.5 : 0.1;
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
    }, { threshold: [0.1, 0.5] });
    videos.forEach((video) => playWhenVisible.observe(video));

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        videos.forEach((video) => video.pause());
      } else {
        visibleVideos.forEach(resume);
      }
    });
  }
})();
