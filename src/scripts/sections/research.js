export function initResearch() {
  const section = document.querySelector("#research");
  if (!section) return;

  const tools = section.querySelector(".research-tools");
  const filters = [...tools.querySelectorAll("[data-usage]")];
  const collapse = tools.querySelector(".research-collapse");
  const input = tools.querySelector("input");
  const more = section.querySelector(".paper-toggle");
  const status = section.querySelector("[role=status]");
  const empty = section.querySelector(".paper-empty");
  const works = section.querySelector("#works");
  const preview = 5;
  let expanded = location.hash === "#works";
  let category = "all";

  // Include method names and coauthors omitted from the short credit.
  const normalize = value => value.toLowerCase().normalize("NFKD")
    .replace(/π/g, "pi").replace(/[^\p{L}\p{N}]/gu, "");
  const entries = [...section.querySelectorAll(".paper-list li")].map(row => ({
    row, keywords: normalize(row.dataset.keywords + row.textContent)
  }));

  function render() {
    const terms = input.value.split(/\s+/).map(normalize).filter(Boolean);
    let count = 0;
    let firstExtra;
    for (const { row, keywords } of entries) {
      const match = (category === "all" || category === row.dataset.usage)
        && terms.every(term => keywords.includes(term));
      if (match && count === preview) firstExtra = row;
      row.hidden = !match || (!expanded && count >= preview);
      if (match) count++;
    }
    for (const button of filters) {
      button.setAttribute("aria-pressed", String(category === button.dataset.usage));
    }
    collapse.hidden = !expanded || count <= preview;
    more.hidden = count <= preview;
    more.firstElementChild.textContent = "View all " + count + " works";
    more.setAttribute("aria-expanded", String(expanded));
    empty.hidden = count > 0;
    status.textContent = !expanded && count > preview
      ? `Showing ${preview} of ${count} works`
      : count + (count === 1 ? " work" : " works");
    return firstExtra;
  }

  function filter() {
    expanded = true;
    // Keep the first match in view when filtering from the sticky toolbar.
    if (works.getBoundingClientRect().top < tools.getBoundingClientRect().top - 32) {
      works.scrollIntoView({ behavior: "instant" });
    }
    render();
  }

  input.addEventListener("input", filter);
  for (const button of filters) {
    button.addEventListener("click", () => {
      category = button.dataset.usage;
      filter();
    });
  }
  function reset() {
    category = "all";
    input.value = "";
    expanded = true;
    render();
  }
  empty.querySelector("button").addEventListener("click", () => {
    reset();
    input.focus();
  });
  for (const link of section.querySelectorAll('a[href="#works"]')) {
    link.addEventListener("click", reset);
  }
  function collapseList() {
    expanded = false;
    render();
    if (location.hash === "#works") history.replaceState(history.state, "", "#research");
    works.focus({ preventScroll: true });
    works.scrollIntoView({ behavior: "instant" });
  }
  collapse.addEventListener("click", collapseList);
  more.addEventListener("click", () => {
    if (expanded) return collapseList();
    expanded = true;
    const firstExtra = render();
    firstExtra.querySelector("a").focus();
  });
  tools.hidden = false;
  render();
}
