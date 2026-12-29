export function initCommunity() {
  for (const dialog of document.querySelectorAll(".join-dialog")) {
    const trigger = document.querySelector('[aria-controls="' + dialog.id + '"]');
    const hash = "#" + dialog.dataset.channel;
    const image = dialog.querySelector("img");
    const help = dialog.querySelector(".join-help");
    const expires = Date.parse(dialog.dataset.expires);
    let timer;

    function showHelp() {
      image.hidden = true;
      help.hidden = false;
    }

    function checkExpiry() {
      clearTimeout(timer);
      if (!dialog.open || !dialog.dataset.expires) return;
      const remaining = expires - Date.now();
      if (remaining > 0) {
        timer = setTimeout(checkExpiry, Math.min(remaining, 2147483647));
      } else {
        help.querySelector("span").textContent = "The QR code has expired.";
        showHelp();
      }
    }

    function open() {
      image.hidden = false;
      help.hidden = true;
      dialog.showModal();
      checkExpiry();
      if (!image.hidden) image.src = image.dataset.qrSrc;
    }

    function syncHash() {
      if (location.hash === hash) open();
      else if (dialog.open) dialog.close();
    }

    trigger.addEventListener("click", open);
    image.addEventListener("error", showHelp);
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      clearTimeout(timer);
      if (location.hash === hash) {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
    });
    document.addEventListener("visibilitychange", checkExpiry);
    window.addEventListener("hashchange", syncHash);
    syncHash();
  }
}
