// Native popovers handle clicks, Escape, light dismiss and keyboard navigation.
// Hover previews stay open when the reader moves into the panel or clicks to pin.
export function initNotes() {
  if (!("showPopover" in HTMLElement.prototype)) return;
  const compact = matchMedia("(max-width: 620px) and (pointer: coarse)");
  const header = document.querySelector(".site-header");
  let active;
  function position() {
    if (!active) return;
    const { button, panel } = active;
    panel.classList.toggle("anchored", !compact.matches);
    if (compact.matches) {
      panel.style.removeProperty("left");
      panel.style.removeProperty("top");
      panel.style.removeProperty("max-height");
      return;
    }
    const rect = button.getBoundingClientRect();
    const edge = 14;
    const top = header.getBoundingClientRect().bottom;
    if (rect.bottom <= top || rect.top >= innerHeight || !rect.width) {
      panel.hidePopover();
      return;
    }
    const above = rect.top - top - edge - 10;
    const below = innerHeight - rect.bottom - edge - 10;
    const space = Math.max(above, below);
    const left = Math.max(edge, Math.min(rect.left, document.documentElement.clientWidth - panel.offsetWidth - edge));
    panel.style.left = left + "px";
    panel.style.maxHeight = Math.min(540, Math.max(160, space)) + "px";
    const y = panel.offsetHeight <= below || below >= above ? rect.bottom + 10 : rect.top - panel.offsetHeight - 10;
    panel.style.top = Math.max(edge, Math.min(y, innerHeight - panel.offsetHeight - edge)) + "px";
  }

  for (const button of document.querySelectorAll(".note-trigger")) {
    const panel = button.popoverTargetElement;
    let timer;
    let preview = false;
    panel.addEventListener("beforetoggle", event => {
      if (event.newState === "open") {
        requestAnimationFrame(() => {
          if (!panel.matches(":popover-open")) return;
          active = { button, panel, get preview() { return preview; } };
          button.setAttribute("aria-expanded", "true");
          panel.scrollTop = 0;
          position();
        });
      } else {
        clearTimeout(timer);
        preview = false;
        if (active?.panel === panel) active = null;
        button.setAttribute("aria-expanded", "false");
      }
    });
    button.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse") return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (panel.matches(":popover-open") || (active && !active.preview) ||
            !button.matches(":hover") || !button.offsetWidth) return;
        preview = true;
        panel.showPopover({ source: button });
      }, 180);
    });
    button.addEventListener("click", event => {
      clearTimeout(timer);
      if (preview) {
        event.preventDefault();
        preview = false;
      }
    });
    function leave() {
      clearTimeout(timer);
      if (preview) timer = setTimeout(() => {
        if (!panel.matches(":focus-within")) panel.hidePopover();
      }, 220);
    }
    button.addEventListener("pointerleave", leave);
    panel.addEventListener("pointerenter", () => clearTimeout(timer));
    panel.addEventListener("pointerleave", leave);
    panel.addEventListener("pointerdown", () => { preview = false; });
  }
  window.addEventListener("scroll", position, { passive: true });
  window.addEventListener("resize", position);
}
