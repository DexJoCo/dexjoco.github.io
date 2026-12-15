(() => {
  "use strict";

  const nav = document.querySelector("[data-navigation]");
  if (!nav) return;
  const header = nav.closest("header");
  const toggle = nav.querySelector("[data-nav-toggle]");
  const menu = nav.querySelector("[data-nav-menu]");
  const chapters = nav.querySelector(".chapters");
  const summary = chapters.querySelector("summary");
  const links = [...chapters.querySelectorAll("a")];
  const sections = links.map(link => document.querySelector(link.hash));
  const start = document.querySelector("#tasks");
  const original = document.querySelector("#dexjoco");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function openMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    if (!open) chapters.open = false;
  }

  toggle.addEventListener("click", () => openMenu(!menu.classList.contains("is-open")));
  menu.addEventListener("click", event => {
    if (event.target.closest("a")) openMenu(false);
  });
  summary.addEventListener("keydown", event => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    chapters.open = true;
    links[0].focus({ preventScroll: true });
  });
  document.addEventListener("click", event => {
    if (!chapters.contains(event.target)) chapters.open = false;
    if (!nav.contains(event.target) || event.target.closest(".brand")) openMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!chapters.contains(event.target)) chapters.open = false;
    if (!nav.contains(event.target)) openMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (chapters.open) {
      chapters.open = false;
      summary.focus();
    } else if (menu.classList.contains("is-open")) {
      openMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(max-width: 720px)").addEventListener("change", () => openMenu(false));

  let startY = 0;
  let distance = 1;

  function measurePage() {
    startY = start.getBoundingClientRect().top + scrollY - header.offsetHeight;
    distance = Math.max(1, document.documentElement.scrollHeight - innerHeight - startY);
    updateHeader();
  }

  function updateHeader() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 16);
    header.style.setProperty("--read", Math.max(0, Math.min(1, (y - startY) / distance)));
  }

  function markChapter() {
    // On tall screens the final section can never reach the top of the viewport.
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
    const line = atEnd ? innerHeight : header.offsetHeight + innerHeight * .25;
    const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= line);
    const bounds = original.getBoundingClientRect();
    const onOriginal = bounds.top <= line && bounds.bottom > line;
    links.forEach((link, i) => {
      if (!onOriginal && i === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  chapters.addEventListener("toggle", () => { if (chapters.open) markChapter(); });
  window.addEventListener("scroll", () => {
    updateHeader();
    if (chapters.open) markChapter();
  }, { passive: true });
  window.addEventListener("resize", measurePage);
  if ("ResizeObserver" in window) new ResizeObserver(measurePage).observe(document.body);
  measurePage();

  const stats = document.querySelector(".dataset-stats");
  if (stats && !reduced.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < .4) return;
      stats.classList.add("revealed");
      observer.disconnect();
    }, { threshold: .4 });
    observer.observe(stats);
  }
})();
