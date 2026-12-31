// The homepage used to contain the entire original benchmark and research list.
function followMovedLink() {
  const { hash, search } = location;
  if (["#article", "#benchmark", "#toolkit", "#policy", "#evaluation"].includes(hash)) {
    location.replace("dexjoco.html" + search + hash);
  } else if (hash === "#works" || hash === "#paper-list") {
    location.replace("research.html" + search + hash);
  }
}

export function initHighlights() {
  const section = document.querySelector("#highlights");
  if (!section) return;
  const tabs = section.querySelector('[role="tablist"]');
  const buttons = [...tabs.querySelectorAll("button")];
  const panels = buttons.map(button => document.getElementById(button.getAttribute("aria-controls")));

  function show(index) {
    panels.forEach((panel, i) => {
      const selected = i === index;
      buttons[i].tabIndex = selected ? 0 : -1;
      buttons[i].setAttribute("aria-selected", String(selected));
      if (!selected && !panel.hidden) panel.querySelector("video")?.pause();
      panel.hidden = !selected;
    });
  }

  function activate(index) {
    show(index);
    history.replaceState(history.state, "", "#" + panels[index].id);
  }

  function followHash() {
    followMovedLink();
    const target = document.getElementById(location.hash.slice(1));
    const index = panels.findIndex(panel => panel.contains(target));
    if (index < 0) return;
    show(index);
    const destination = panels[index] === target ? section : target;
    destination.scrollIntoView({ behavior: "instant" });
  }

  buttons.forEach((button, index) => {
    const panel = panels[index];
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", button.id);
    panel.tabIndex = 0;
    button.addEventListener("click", () => activate(index));
    button.addEventListener("keydown", event => {
      const last = buttons.length - 1;
      const next = {
        ArrowLeft: index === 0 ? last : index - 1,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      activate(next);
      buttons[next].focus();
    });
  });

  tabs.hidden = false;
  show(0);
  followHash();
  window.addEventListener("hashchange", followHash);
}
