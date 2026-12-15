(() => {
  "use strict";

  const template = document.querySelector("#demo-controls");
  if (!template) return;
  const clock = seconds => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");

  // Cinematic, chapter and signal viewers already have specialized controls.
  document.querySelectorAll("[data-task] video, .original-project video").forEach(video => {
    const player = document.createElement("div");
    player.className = "demo-player";
    video.before(player);
    player.append(video, template.content.cloneNode(true));
    const toggle = player.querySelector(".demo-toggle");
    const seek = player.querySelector("input");
    const fullscreen = player.querySelector(".demo-fullscreen");
    const title = video.getAttribute("aria-label") || video.closest("article").querySelector("h3").textContent;
    let timer;

    function reveal() {
      player.classList.add("is-active");
      clearTimeout(timer);
      if (!video.paused) timer = setTimeout(hide, 2000);
    }

    function hide() {
      player.classList.remove("is-active");
    }

    function updatePlayback() {
      player.classList.toggle("is-playing", !video.paused);
      toggle.setAttribute("aria-label", (video.paused ? "Play " : "Pause ") + title);
      if (!video.paused && player.classList.contains("is-active")) reveal();
    }

    function togglePlayback() {
      reveal();
      if (video.paused) {
        video.removeAttribute("data-user-paused");
        video.play().catch(error => {
          if (error.name !== "AbortError") fallback();
        });
      } else {
        video.setAttribute("data-user-paused", "");
        video.pause();
      }
    }

    function fallback() {
      player.querySelector(".demo-controls").hidden = true;
      video.controls = true;
    }

    function progress() {
      if (!Number.isFinite(video.duration) || !video.duration) return;
      seek.disabled = false;
      seek.max = video.duration;
      seek.value = video.currentTime;
      seek.style.setProperty("--played", (video.currentTime / video.duration * 100) + "%");
      seek.setAttribute("aria-valuetext", clock(video.currentTime) + " / " + clock(video.duration));
    }

    toggle.addEventListener("click", togglePlayback);
    video.addEventListener("click", event => {
      if (video.controls) return;
      if (!video.paused && event.pointerType === "touch" && !player.classList.contains("is-active")) reveal();
      else togglePlayback();
    });
    player.addEventListener("pointermove", event => {
      if (event.pointerType === "mouse") reveal();
    });
    player.addEventListener("pointerleave", event => {
      if (event.pointerType === "mouse") hide();
    });
    video.addEventListener("play", updatePlayback);
    video.addEventListener("pause", updatePlayback);
    video.addEventListener("emptied", () => {
      seek.disabled = true;
      hide();
    });
    video.addEventListener("loadedmetadata", progress);
    video.addEventListener("timeupdate", progress);
    video.addEventListener("error", fallback);
    seek.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      reveal();
      video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + (event.key === "ArrowLeft" ? -1 : 1)));
      progress();
    });
    seek.addEventListener("input", () => {
      reveal();
      video.currentTime = seek.valueAsNumber;
      progress();
    });

    const sound = player.parentElement.querySelector(".demo-sound");
    if (sound) {
      fullscreen.before(sound);
      sound.hidden = false;
      sound.addEventListener("click", () => { video.muted = !video.muted; });
      video.addEventListener("volumechange", () => {
        sound.classList.toggle("is-audible", !video.muted);
        sound.setAttribute("aria-label", video.muted ? "Unmute video" : "Mute video");
      });
    }

    fullscreen.hidden = !video.requestFullscreen && !video.webkitEnterFullscreen;
    fullscreen.addEventListener("click", () => {
      if (video.requestFullscreen) video.requestFullscreen().catch(fallback);
      else video.webkitEnterFullscreen();
    });
    video.addEventListener("fullscreenchange", () => {
      video.controls = document.fullscreenElement === video;
    });
    video.controls = false;
    updatePlayback();
  });
})();
