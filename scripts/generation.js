(() => {
  "use strict";

  const section = document.querySelector("[data-generation]");
  if (!section) return;

  const video = section.querySelector("video");
  const films = [...section.querySelectorAll(".generation-films a")];
  const choice = section.querySelector(".generation-choice");
  const select = choice.querySelector("select");
  const controls = section.querySelector(".generation-controls");
  const chapters = [...controls.querySelectorAll("[data-start]")];
  const starts = chapters.map((button) => Number(button.dataset.start));
  const play = controls.querySelector(".generation-play");
  const fullscreen = controls.querySelector(".generation-fullscreen");
  let current = 0;
  let selectedChapter = null;
  let frame;
  let activeChapter = -1;

  function updateProgress() {
    const time = video.currentTime;
    const index = starts.findLastIndex((start) => time >= start);
    if (index !== activeChapter) {
      activeChapter = index;
      chapters.forEach((button, i) => {
        if (i === index) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
        button.style.setProperty("--progress", i < index ? 1 : 0);
      });
    }
    const end = starts[index + 1] ?? video.duration;
    const progress = (time - starts[index]) / (end - starts[index]);
    chapters[index].style.setProperty("--progress", Math.min(1, Math.max(0, progress || 0)));
  }

  function pause() {
    video.setAttribute("data-user-paused", "");
    video.pause();
  }

  function tick() {
    // Hold the last frame of a chosen layer until the visitor continues.
    const end = selectedChapter === null ? null : starts[selectedChapter + 1];
    if (end && video.currentTime >= end - 0.04) {
      video.currentTime = end - 0.05;
      selectedChapter = null;
      video.loop = true;
      pause();
    }
    updateProgress();
    if (!video.paused) frame = requestAnimationFrame(tick);
  }

  function updatePlayback() {
    play.classList.toggle("is-playing", !video.paused);
    play.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
    cancelAnimationFrame(frame);
    if (!video.paused) tick();
  }

  function start() {
    video.removeAttribute("data-user-paused");
    video.play().catch(updatePlayback);
  }

  function togglePlayback() {
    if (video.paused) start();
    else pause();
  }

  function show(index, load = true) {
    const link = films[index];
    films[current].removeAttribute("aria-current");
    current = index;
    link.setAttribute("aria-current", "true");
    select.selectedIndex = index;
    const title = link.querySelector("span").textContent;
    choice.querySelector("span").textContent = title;
    video.setAttribute("aria-label", title + ". " + link.dataset.description);
    if (!load) return;

    selectedChapter = null;
    if (video.src === link.href && !video.error) {
      video.currentTime = 0;
    } else {
      video.poster = link.dataset.poster;
      video.src = link.href;
    }
    updateProgress();
    start();
  }

  function choose(index) {
    video.loop = true;
    show(index);
  }

  films.forEach((link, i) => {
    select.add(new Option(link.querySelector("span").textContent, i));
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(i);
    });
  });
  select.addEventListener("change", () => choose(select.selectedIndex));

  chapters.forEach((button, i) => {
    button.addEventListener("click", () => {
      selectedChapter = i;
      video.loop = false;
      video.currentTime = starts[i];
      start();
    });
  });

  play.addEventListener("click", togglePlayback);
  video.addEventListener("click", () => {
    if (!video.controls) togglePlayback();
  });
  video.addEventListener("play", updatePlayback);
  video.addEventListener("pause", updatePlayback);
  video.addEventListener("seeked", updateProgress);
  video.addEventListener("ended", () => {
    if (selectedChapter !== null) {
      selectedChapter = null;
      video.loop = true;
      pause();
    } else if (!document.hidden) {
      show((current + 1) % films.length);
    }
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
  updateProgress();
  video.controls = false;
  choice.hidden = false;
  controls.hidden = false;
  section.classList.add("is-ready");
})();

