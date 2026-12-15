(() => {
  "use strict";

  document.querySelectorAll("[data-citation]").forEach((citation) => {
    const button = citation.querySelector("[data-copy-bibtex]");
    const code = citation.querySelector("[data-bibtex]");
    const label = button?.querySelector("span");
    if (!label || !code) return;

    const original = label.textContent;
    let timer;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        label.textContent = "Copied";
      } catch {
        code.closest("details").open = true;
        window.getSelection()?.selectAllChildren(code);
        label.textContent = "Copy manually";
      }

      window.clearTimeout(timer);
      timer = window.setTimeout(() => { label.textContent = original; }, 1600);
    });
  });
})();
