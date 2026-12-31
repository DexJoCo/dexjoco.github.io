export function initResearch() {
  const section = document.querySelector("#research");
  const works = section?.querySelector("#works");
  if (!works) return;

  const tools = section.querySelector(".research-tools");
  const filters = [...tools.querySelectorAll("[data-usage]")];
  const collapse = tools.querySelector(".research-collapse");
  const input = tools.querySelector("input");
  const more = section.querySelector(".paper-toggle");
  const status = section.querySelector("[role=status]");
  const summary = status.parentElement;
  const clear = summary.querySelector("button");
  const empty = section.querySelector(".paper-empty");
  const preview = 5;
  let expanded = true;
  let category = "all";
  let institution = "";

  // Include method names and coauthors omitted from the short credit.
  const normalize = value => value.toLowerCase().normalize("NFKD")
    .replace(/π/g, "pi").replace(/[^\p{L}\p{N}]/gu, "");
  const list = section.querySelector(".paper-list");
  const entries = [...list.children].map(row => ({
    title: normalize(row.querySelector("h3").textContent),
    row, groups: row.dataset.groups.split("|"),
    keywords: normalize(row.dataset.keywords + row.textContent)
  }));

  let ordered = entries;
  let promoted;
  function render() {
    const terms = input.value.split(/\s+/).map(normalize).filter(Boolean);
    // A full title can also be mentioned in another project's summary.
    const query = terms.join("");
    const exact = !institution && query
      ? entries.find(entry => query.startsWith(entry.title) && terms.every(term => entry.keywords.includes(term)))
      : undefined;
    if (promoted !== exact) {
      if (promoted) {
        const next = entries[entries.indexOf(promoted) + 1];
        list.insertBefore(promoted.row, next?.row || null);
      }
      if (exact) list.prepend(exact.row);
      ordered = exact ? [exact, ...entries.filter(entry => entry !== exact)] : entries;
      promoted = exact;
    }
    const totals = { all: 0, evaluated: 0, derived: 0, cited: 0 };
    let count = 0;
    let firstExtra;
    for (const { row, groups, keywords } of ordered) {
      const included = !institution || groups.includes(institution);
      if (included) {
        totals.all++;
        totals[row.dataset.usage]++;
      }
      const match = included && (category === "all" || category === row.dataset.usage)
        && (institution || terms.every(term => keywords.includes(term)));
      if (match && count === preview) firstExtra = row;
      row.hidden = !match || (!expanded && count >= preview);
      if (match) count++;
    }
    for (const button of filters) {
      button.setAttribute("aria-pressed", String(category === button.dataset.usage));
      button.querySelector("span").textContent = totals[button.dataset.usage];
    }
    collapse.hidden = !expanded || count <= preview;
    more.hidden = count <= preview;
    more.firstElementChild.textContent = "View all " + count + " works";
    more.setAttribute("aria-expanded", String(expanded));
    empty.hidden = count > 0;
    status.textContent = !expanded && count > preview
      ? `Showing ${preview} of ${count} works`
      : count + (count === 1 ? " work" : " works");
    summary.classList.toggle("sr-only", !institution);
    clear.hidden = !institution;
    if (institution) status.textContent += " involving " + institution;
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

  const links = [...section.querySelectorAll("[data-institution]")];
  function selectInstitution(link) {
    category = "all";
    institution = link.dataset.institution;
    input.value = institution;
    expanded = true;
    render();
    works.focus({ preventScroll: true });
    works.scrollIntoView({ behavior: "instant" });
  }
  function clearInstitution() {
    if (institution && location.hash.startsWith("#institution-")) {
      history.replaceState(history.state, "", "#works");
    }
    institution = "";
  }
  function followInstitution() {
    const link = links.find(item => item.hash === location.hash);
    if (link) selectInstitution(link);
    else if (institution) reset();
    else render();
  }
  for (const link of links) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.replaceState(history.state, "", link.hash);
      selectInstitution(link);
    });
  }
  window.addEventListener("hashchange", followInstitution);

  input.addEventListener("input", () => {
    clearInstitution();
    filter();
  });
  for (const button of filters) {
    button.addEventListener("click", () => {
      category = button.dataset.usage;
      filter();
    });
  }
  function reset() {
    category = "all";
    input.value = "";
    clearInstitution();
    expanded = true;
    render();
  }
  function clearFilters() {
    reset();
    input.focus({ preventScroll: true });
    works.scrollIntoView({ behavior: "instant" });
  }
  clear.addEventListener("click", clearFilters);
  empty.querySelector("button").addEventListener("click", clearFilters);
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
  followInstitution();
}
