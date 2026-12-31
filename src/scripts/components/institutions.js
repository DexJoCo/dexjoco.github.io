export function initInstitutions() {
  const root = document.querySelector(".affiliations");
  if (!root) return;
  const filters = root.querySelector(".institution-filters");
  const land = root.querySelector(".institution-land");
  const dots = land.querySelectorAll("i");
  const links = [...root.querySelectorAll(".institution-logos a")];
  const more = root.querySelector(".institution-more");
  const preview = 12;
  const selected = { region: "", sector: "" };

  function render() {
    const { sector, region } = selected;
    const matches = links.filter(link => (!region || region === link.dataset.region)
      && (!sector || sector === link.dataset.sector));
    // Each count reflects the other filter, so a press always gives the promised result.
    for (const group of filters.querySelectorAll("[data-filter]")) {
      const key = group.dataset.filter;
      const other = key === "region" ? "sector" : "region";
      const available = links.filter(link => !selected[other] || link.dataset[other] === selected[other]);
      for (const button of group.querySelectorAll("button")) {
        const value = button.dataset.value;
        const count = available.filter(link => !value || value === link.dataset[key]).length;
        button.setAttribute("aria-pressed", String(value === selected[key]));
        button.querySelector("b").textContent = count;
        button.disabled = !count;
      }
    }

    // The map always covers the full selection, even with a shortened logo list.
    const limited = more && !region && !sector && matches.length > preview;
    if (more) more.hidden = !limited;
    const collapsed = limited && more.getAttribute("aria-expanded") === "false";
    links.forEach((link, index) => {
      dots[index].hidden = !matches.includes(link);
      link.hidden = dots[index].hidden || (collapsed && index >= preview);
    });
    filters.querySelector("[aria-live]").textContent = matches.length === 1
      ? "1 institution" : matches.length + " institutions";

    // Equirectangular projection, cropped from 85° N to 60° S.
    const { lat, lon, zoom } = filters.querySelector('[data-filter="region"] [aria-pressed="true"]').dataset;
    land.style.transform = region
      ? `scale(${zoom}) translate(${-lon / 3.6}%, ${(lat - 12.5) / 1.45}%)` : "";
    land.style.setProperty("--pin-scale", region ? 1 / zoom : 1);
  }

  filters.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    selected[button.closest("[data-filter]").dataset.filter] = button.dataset.value;
    render();
  });
  more?.addEventListener("click", () => {
    const expand = more.getAttribute("aria-expanded") === "false";
    more.setAttribute("aria-expanded", String(expand));
    render();
    if (expand) links[preview].focus();
    else more.scrollIntoView({ block: "nearest", behavior: "instant" });
  });
  links.forEach((link, index) => {
    for (const event of ["focus", "pointerenter", "blur", "pointerleave"]) {
      link.addEventListener(event, () => dots[index].classList.toggle("active", link.matches(":focus, :hover")));
    }
  });
  render();
  filters.hidden = false;
}
