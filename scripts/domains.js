(() => {
  "use strict";

  const section = document.querySelector("[data-domains]");
  if (!section) return;

  const video = section.querySelector("[data-domain-video]");
  const settings = [...section.querySelectorAll("[data-poster]")];
  const caption = section.querySelector("figcaption");
  const select = section.querySelector("select");
  const counts = section.querySelectorAll("[data-domain-count]");
  const name = section.querySelector("[data-domain-name]");
  const play = section.querySelector("[data-domain-play]");
  const seek = section.querySelector("input");
  const fullscreen = section.querySelector("[data-domain-fullscreen]");
  let current = 0;
  let pendingSeek = null;

  section.querySelectorAll(".domain-index section").forEach((stage) => {
    const group = document.createElement("optgroup");
    group.label = stage.querySelector("h3").textContent;
    stage.querySelectorAll("a").forEach((link) => {
      const index = settings.indexOf(link);
      group.append(new Option(link.textContent, index));
      link.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        choose(index);
      });
    });
    select.append(group);
  });

  function updatePosition() {
    const percent = pendingSeek ?? (video.duration ? video.currentTime / video.duration * 100 : 0);
    seek.value = percent;
    seek.style.setProperty("--played", percent + "%");
  }

  function updatePlayButton() {
    play.classList.toggle("is-playing", !video.paused);
    play.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
  }

  function show(index, start = true) {
    settings[current].removeAttribute("aria-current");
    current = (index + settings.length) % settings.length;
    const link = settings[current];
    link.setAttribute("aria-current", "true");
    select.selectedIndex = current;
    const position = String(current + 1).padStart(2, "0") + " / " + settings.length;
    counts.forEach((count) => { count.textContent = position; });
    name.textContent = link.textContent;
    caption.textContent = link.dataset.caption;
    video.setAttribute("aria-label", link.textContent);

    if (!start) return;
    pendingSeek = null;
    video.removeAttribute("data-user-paused");
    if (video.src === link.href && !video.error) {
      video.currentTime = 0;
    } else {
      video.poster = link.dataset.poster;
      video.src = link.href;
    }
    updatePosition();
    video.play().catch(updatePlayButton);
  }

  function choose(index) {
    video.loop = true;
    show(index);
  }

  select.addEventListener("change", () => choose(select.selectedIndex));
  section.querySelector("[data-domain-prev]").addEventListener("click", () => choose(current - 1));
  section.querySelector("[data-domain-next]").addEventListener("click", () => choose(current + 1));
  video.addEventListener("ended", () => {
    if (!video.loop && !document.hidden) show(current + 1);
  });

  function togglePlayback() {
    if (video.paused) {
      video.play().catch(updatePlayButton);
    } else {
      video.setAttribute("data-user-paused", "");
      video.pause();
    }
  }

  play.addEventListener("click", togglePlayback);
  video.addEventListener("click", () => {
    if (!video.controls) togglePlayback();
  });
  video.addEventListener("play", () => {
    video.removeAttribute("data-user-paused");
    updatePlayButton();
  });
  video.addEventListener("pause", updatePlayButton);
  video.addEventListener("timeupdate", updatePosition);
  seek.addEventListener("input", () => {
    if (video.duration) video.currentTime = video.duration * seek.valueAsNumber / 100;
    else {
      pendingSeek = seek.valueAsNumber;
      video.preload = "metadata";
    }
    updatePosition();
  });
  video.addEventListener("loadedmetadata", () => {
    if (pendingSeek === null) return;
    video.currentTime = video.duration * pendingSeek / 100;
    pendingSeek = null;
  });

  fullscreen.hidden = !video.requestFullscreen && !video.webkitEnterFullscreen;
  fullscreen.addEventListener("click", () => {
    if (video.requestFullscreen) video.requestFullscreen().catch(() => { video.controls = true; });
    else video.webkitEnterFullscreen();
  });
  video.addEventListener("fullscreenchange", () => {
    video.controls = document.fullscreenElement === video;
  });

  show(0, false);
  video.controls = false;
  section.querySelector(".domain-nav").hidden = false;
  section.querySelector(".domain-playback").hidden = false;
  section.classList.add("is-ready");
})();
