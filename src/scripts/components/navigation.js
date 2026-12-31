export function initNavigation() {
  const nav = document.querySelector("[data-navigation]");
  if (!nav) return;
  const header = nav.closest("header");
  const toggle = nav.querySelector("[data-nav-toggle]");
  const menu = nav.querySelector("[data-nav-menu]");
  const menus = [...nav.querySelectorAll(".chapters")];
  const links = [...nav.querySelectorAll('.chapters a[href^="#"]')];
  const sections = links.length ? [...document.querySelectorAll(links.map(link => link.hash).join(","))] : [];
  const start = document.querySelector("#tasks") || document.querySelector("#top");
  const mobile = window.matchMedia("(max-width: 720px)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function closeChapters(except) {
    for (const group of menus) {
      if (group !== except) group.open = false;
    }
  }

  function openMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    if (!open) closeChapters();
  }

  toggle.addEventListener("click", () => openMenu(!menu.classList.contains("is-open")));
  menu.addEventListener("click", event => {
    if (event.target.closest("a")) openMenu(false);
  });
  for (const group of menus) {
    const item = group.closest(".project-nav");
    const link = item.querySelector("a");
    const summary = group.querySelector("summary");
    let closeTimer;
    item.addEventListener("pointerenter", () => clearTimeout(closeTimer));
    link.addEventListener("pointerenter", event => {
      if (mobile.matches || event.pointerType !== "mouse") return;
      closeChapters(group);
      group.open = true;
    });
    item.addEventListener("pointerleave", event => {
      if (mobile.matches || event.pointerType !== "mouse") return;
      // Allow diagonal movement from the summary into the dropdown.
      closeTimer = setTimeout(() => {
        if (!group.querySelector("a:focus-visible")) group.open = false;
      }, 150);
    });
    item.addEventListener("keydown", event => {
      if (event.key !== "ArrowDown" || (event.target !== link && event.target !== summary)) return;
      event.preventDefault();
      group.open = true;
      group.querySelector("a").focus({ preventScroll: true });
    });
    group.addEventListener("toggle", () => { if (group.open) markChapter(); });
  }
  document.addEventListener("click", event => {
    closeChapters(event.target.closest(".chapters"));
    if (!nav.contains(event.target) || event.target.closest(".brand")) openMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!nav.contains(event.target)) openMenu(false);
    // On touch, collapsing the first list before click would move the second summary.
    else if (event.target.matches(":focus-visible")) closeChapters(event.target.closest(".chapters"));
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const active = menus.find(group => group.open);
    if (active) {
      active.open = false;
      active.querySelector("summary").focus();
    } else if (menu.classList.contains("is-open")) {
      openMenu(false);
      toggle.focus();
    }
  });
  mobile.addEventListener("change", () => openMenu(false));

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
    const current = sections.findLast(section => section.getClientRects().length && section.getBoundingClientRect().top <= line);
    links.forEach(link => {
      if (current && link.hash === "#" + current.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", () => {
    updateHeader();
    if (menus.some(group => group.open)) markChapter();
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
}
