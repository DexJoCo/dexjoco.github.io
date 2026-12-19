export function allowAutoplay() {
  const connection = navigator.connection;
  return !matchMedia("(prefers-reduced-motion: reduce)").matches
    && !connection?.saveData && !["slow-2g", "2g"].includes(connection?.effectiveType);
}

export function bindFullscreen(video, button, fallback = () => { video.controls = true; }) {
  button.hidden = !video.requestFullscreen && !video.webkitEnterFullscreen;
  button.addEventListener("click", () => {
    if (video.requestFullscreen) video.requestFullscreen().catch(fallback);
    else video.webkitEnterFullscreen();
  });
  video.addEventListener("fullscreenchange", () => {
    video.controls = document.fullscreenElement === video;
  });
}

export function switchClip(video, link) {
  if (video.src === link.href && !video.error) {
    video.currentTime = 0;
  } else {
    video.poster = link.dataset.poster;
    video.src = link.href;
  }
}

export function bindMediaError(video) {
  const message = document.createElement("p");
  message.className = "media-error";
  message.setAttribute("role", "alert");
  message.hidden = true;
  const retry = document.createElement("button");
  retry.type = "button";
  retry.textContent = "Retry";
  message.append("Unable to load this video. ", retry);
  video.closest("figure").append(message);

  video.addEventListener("error", () => { message.hidden = false; });
  video.addEventListener("playing", () => { message.hidden = true; });
  video.addEventListener("loadstart", () => { message.hidden = true; });
  retry.addEventListener("click", () => {
    video.removeAttribute("data-user-paused");
    video.load();
    video.play().catch(() => { message.hidden = false; });
  });
}
