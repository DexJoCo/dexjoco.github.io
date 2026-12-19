(() => {
  "use strict";

  const intro = document.querySelector("[data-intro]");
  if (!intro) return;

  const video = intro.querySelector("[data-intro-video]");
  const film = document.querySelector("[data-film]");
  const still = intro.querySelector("img");
  const controls = intro.querySelector("[data-intro-controls]");
  const playback = intro.querySelector("[data-intro-playback]");
  const sound = intro.querySelector("[data-intro-sound]");
  let shouldPlay = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    && !navigator.connection?.saveData
    && !["slow-2g", "2g"].includes(navigator.connection?.effectiveType);
  let inView = !("IntersectionObserver" in window);

  function setLabel(button, label) {
    button.title = label;
    button.setAttribute("aria-label", label);
  }

  function updatePlayback() {
    const action = video.ended ? "Replay" : video.paused ? "Play" : "Pause";
    playback.dataset.introPlayback = action.toLowerCase();
    setLabel(playback, action + " intro");
  }

  function syncPlayback() {
    if (!shouldPlay || !inView || document.hidden || film?.open) {
      video.pause();
      return;
    }

    video.hidden = false;
    video.play().catch((error) => {
      if (error.name === "AbortError") return;
      shouldPlay = false;
      video.hidden = true;
      updatePlayback();
    });
  }

  video.addEventListener("play", updatePlayback);
  video.addEventListener("pause", updatePlayback);
  video.addEventListener("playing", () => intro.classList.remove("is-still"));
  video.addEventListener("ended", async () => {
    shouldPlay = false;
    updatePlayback();
    // Keep the final video frame visible until the matching still is ready to paint.
    try {
      await still.decode();
      if (video.ended) intro.classList.add("is-still");
    } catch {
      // Leave the video on its final frame if the image cannot be decoded.
    }
  });
  // With multiple sources the final failure can be reported on the source itself.
  video.querySelector("source:last-child").addEventListener("error", useStill);
  video.addEventListener("error", useStill);
  function useStill() {
    shouldPlay = false;
    video.hidden = true;
    controls.hidden = true;
  }

  playback.addEventListener("click", () => {
    shouldPlay = video.paused;
    syncPlayback();
  });
  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    sound.classList.toggle("is-audible", !video.muted);
    setLabel(sound, video.muted ? "Unmute intro" : "Mute intro");
  });

  video.hidden = !shouldPlay;
  controls.hidden = false;
  film?.addEventListener("close", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(intro);
  } else {
    syncPlayback();
  }
})();
