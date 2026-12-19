import { downloadSize } from "../core/download-size.js";
import datasets from "../../_data/datasets.json";

export function initDatasets() {
  const download = document.querySelector("[data-download]");
  if (!download) return;

  const controls = download.querySelector("fieldset");
  const inputs = [...controls.querySelectorAll("input")];
  const readout = download.querySelector("[data-size]");
  const unit = download.querySelector(".unit");
  const savings = download.querySelector("[data-savings]");
  const selected = download.querySelector("[data-selected]");
  const raw = datasets.raw;

  function update() {
    const ids = inputs.filter(input => input.checked).map(input => input.value);
    const size = downloadSize(datasets.sizes, ids);
    readout.textContent = size ? size.toFixed(2) : "—";
    unit.hidden = !size;
    savings.textContent = size
      ? Math.round(100 * (1 - size / raw)) + "% smaller than the full Raw release"
      : "Select at least one video stream to see the estimate.";
    selected.textContent = size ? size.toFixed(2) + " GB" : "—";
    download.style.setProperty("--selected-gb", size || 0);
  }

  controls.addEventListener("change", update);
  controls.hidden = false;
  update();
}
