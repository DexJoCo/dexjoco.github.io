(() => {
  "use strict";

  const download = document.querySelector("[data-download]");
  if (!download) return;

  // All-task estimates in decimal GB. Each selection includes the shared files once.
  // See README.md for the dataset revision and how to update these values.
  const sizes = {
    rgb: 8.49,
    randomized: 8.53,
    tactile: 3.77,
    "rgb randomized": 16.29,
    "rgb tactile": 11.53,
    "randomized tactile": 11.57,
    "rgb randomized tactile": 19.32
  };
  const controls = download.querySelector("fieldset");
  const inputs = [...controls.querySelectorAll("input")];
  const readout = download.querySelector("[data-size]");
  const unit = download.querySelector(".unit");
  const savings = download.querySelector("[data-savings]");
  const selected = download.querySelector("[data-selected]");
  const raw = parseFloat(download.querySelector("[data-raw]").textContent);

  function update() {
    const key = inputs.filter(input => input.checked).map(input => input.value).join(" ");
    const size = sizes[key];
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
})();
