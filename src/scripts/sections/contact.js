// Each entry contains reference pixels and TacMap misses at a depth step of 0.01 mm.
import counts from "../../_data/contact.json";

export function initContact() {
  const section = document.getElementById("fingertip-contact");
  if (!section) return;

  const slider = section.querySelector("#indentation");
  const reading = section.querySelector("[data-depth-reading]");
  const result = section.querySelector(".thin-case.contact-result");
  const far = section.querySelector('[value="far"]');
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const directory = new URL(".", section.querySelector("[data-map]").src);

  async function load(file) {
    const image = new Image();
    image.src = new URL(file, directory).href;
    await image.decode();
    return image;
  }

  const setup = section.querySelector(".contact-setup .far-case");
  const tacmap = section.querySelector("[data-far-tacmap]");
  const farResult = section.querySelector(".far-case.contact-result");
  const withPlate = [...farResult.childNodes];
  const setupAlt = setup.alt;
  const tacmapAlt = tacmap.alt;

  function showPlate(present) {
    setup.src = new URL(present ? "far-simulation.png" : "single-simulation.png", directory).href;
    setup.alt = present ? setupAlt : "Only the lower plate presses on the finger pad.";
    // The single-plate TacMap array and two-plate TacMap-LI array are identical.
    tacmap.src = new URL(present ? "far-tacmap.png" : "far-tacmap-li.png", directory).href;
    tacmap.alt = present ? tacmapAlt : "TacMap matches the reference with the upper plate removed.";
    if (present) farResult.replaceChildren(...withPlate);
    else farResult.textContent = "With only the lower plate in place, both methods detect all 4,550 contact pixels. Neither reports contact at any of the 1,888 points clear of the pressing plate.";
  }

  let automatic = !reduced.matches && !navigator.connection?.saveData;
  let animation;
  let visibility;
  function stop() {
    automatic = false;
    cancelAnimationFrame(animation);
    visibility?.disconnect();
  }
  section.addEventListener("pointerdown", stop);
  section.addEventListener("focusin", stop);
  reduced.addEventListener("change", stop);
  section.addEventListener("change", ({ target }) => {
    stop();
    if (target.name === "upper-plate") showPlate(target.value === "on");
  });

  function whenVisible(element, options, callback, delay = 0) {
    if (!("IntersectionObserver" in window)) return callback();
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (!entry.isIntersecting || entry.intersectionRatio < (options.threshold || 0)) return;
      timer = setTimeout(() => {
        observer.disconnect();
        callback();
      }, delay);
    }, options);
    observer.observe(element);
  }

  function prepareSlider(motion, maps) {
    const contexts = [...section.querySelectorAll("[data-map]")].map(image => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = image.dataset.map === "simulation" ? 640 : 240;
      canvas.className = image.className;
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", image.alt);
      image.replaceWith(canvas);
      return canvas.getContext("2d");
    });
    const [scene, reference, original, local] = contexts;
    scene.globalCompositeOperation = "lighter";
    const missedRate = result.querySelector("strong");
    const pixelCount = result.querySelector("span");
    const format = new Intl.NumberFormat("en-US");
    const min = Number(slider.min);
    const max = Number(slider.max);
    let previous = -1;

    // The setup sheet holds 6 x 6 RTX renders, cropped only in the transparent margins.
    function drawSetup(index) {
      const frame = index / 5;
      const first = Math.floor(frame);
      const mix = frame - first;
      scene.clearRect(0, 0, 640, 640);
      function layer(i, alpha) {
        scene.globalAlpha = alpha;
        scene.drawImage(motion, (i % 6) * 640, Math.floor(i / 6) * 352, 640, 352, 0, 144, 640, 352);
      }
      layer(first, 1 - mix);
      if (mix) layer(first + 1, mix);
    }

    function update() {
      const position = (slider.valueAsNumber - min) / (max - min);
      const index = Math.round(position * (counts.length - 1));
      slider.style.setProperty("--progress", position * 100 + "%");
      drawSetup(position * (counts.length - 1));
      if (index === previous) return;
      previous = index;

      // Each depth has three lossless sensor windows. Restore their original 240 x 240 coordinates.
      const x = (index % 16) * 152;
      const y = Math.floor(index / 16) * 312;
      [reference, original, local].forEach((ctx, row) => {
        ctx.fillRect(0, 0, 240, 240);
        ctx.drawImage(maps, x, y + row * 104, 152, 104, 66, 66, 152, 104);
      });
      const [total, missed] = counts[index];
      const rate = 100 * missed / total;
      const percent = rate > 0 && rate < 0.1 ? "<0.1%" : (missed ? rate.toFixed(1) : "0") + "%";
      const depth = (min + index / 100).toFixed(2) + " mm";
      reading.textContent = depth;
      slider.setAttribute("aria-valuetext", depth + ", TacMap misses " + percent);
      pixelCount.textContent = format.format(total);
      missedRate.textContent = percent;
      original.canvas.setAttribute("aria-label", "TacMap misses " + missed + " of " + total + " contact pixels.");
    }

    slider.addEventListener("input", () => {
      stop();
      update();
    });
    slider.addEventListener("keydown", event => {
      const delta = { ArrowLeft: -1, ArrowDown: -1, ArrowUp: 1, ArrowRight: 1, PageUp: 10, PageDown: -10 }[event.key];
      if (!delta) return;
      event.preventDefault();
      stop();
      slider.value = (Math.round(slider.valueAsNumber * 100) + delta) / 100;
      update();
    });

    const panels = section.querySelector(".contact-panels");
    if (automatic && !far.checked) slider.value = min;
    update();
    slider.parentElement.hidden = false;
    if (automatic) whenVisible(panels, { threshold: 0.65 }, () => {
      if (!automatic || far.checked) return;
      if ("IntersectionObserver" in window) {
        visibility = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) stop();
        });
        visibility.observe(panels);
      }
      const start = performance.now();
      function advance(now) {
        const t = Math.min(1, Math.max(0, (now - start) / 3800));
        slider.value = min + (max - min) * t * t * (3 - 2 * t);
        update();
        if (t < 1) animation = requestAnimationFrame(advance);
        else visibility?.disconnect();
      }
      animation = requestAnimationFrame(advance);
    });
  }

  // Keep each experiment's static comparison if its own interactive assets can't load.
  whenVisible(section, { rootMargin: "260px 0px" }, () => {
    Promise.all([load("plate-motion.webp"), load("depth-maps.webp")]).then(
      ([motion, maps]) => prepareSlider(motion, maps), () => {}
    );
    load("single-simulation.png").then(() => {
      section.querySelector(".contact-steps").hidden = false;
      if (section.querySelector('[value="off"]').checked) showPlate(false);
    }, () => {});
  }, 160);
}
