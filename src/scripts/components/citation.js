export function initCitation() {
  document.querySelectorAll("[data-citation]").forEach((citation) => {
    const button = citation.querySelector("[data-copy-bibtex]");
    const code = citation.querySelector("[data-bibtex]");
    const label = button?.querySelector("span");
    if (!label || !code) return;

    const original = label.textContent;
    const icon = button.querySelector("use");
    let timer;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        label.textContent = "Copied";
        icon.setAttribute("href", "#copied");
      } catch {
        icon.setAttribute("href", "#copy");
        code.closest("details").open = true;
        window.getSelection()?.selectAllChildren(code);
        label.textContent = "Copy manually";
      }

      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        label.textContent = original;
        icon.setAttribute("href", "#copy");
      }, 1600);
    });
  });
}
