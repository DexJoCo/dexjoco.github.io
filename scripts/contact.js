(() => {
  "use strict";

  const section = document.getElementById("fingertip-contact");
  if (!section) return;

  const slider = section.querySelector("#indentation");
  const reading = section.querySelector("[data-depth-reading]");
  const result = section.querySelector(".thin-case.contact-result");
  const far = section.querySelector('[value="far"]');
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const directory = new URL(".", section.querySelector("[data-map]").src);

  // [reference pixels, TacMap misses] in 0.01 mm increments from 0.25 to 2.00 mm.
  // Thresholding precedes color mapping. TacMap-LI has no misses in this sweep.
  const counts = [
    [711, 0], [745, 0], [780, 0], [814, 0], [845, 0], [879, 0], [915, 0], [946, 0],
    [980, 0], [1018, 0], [1054, 0], [1093, 0], [1122, 0], [1162, 0], [1205, 0], [1235, 0],
    [1272, 0], [1306, 0], [1353, 0], [1386, 0], [1423, 0], [1464, 0], [1500, 0], [1548, 0],
    [1583, 0], [1623, 0], [1662, 0], [1706, 0], [1755, 0], [1794, 0], [1830, 0], [1872, 0],
    [1922, 0], [1958, 0], [2002, 0], [2051, 0], [2091, 0], [2138, 0], [2185, 0], [2232, 0],
    [2275, 0], [2322, 0], [2365, 0], [2420, 0], [2467, 0], [2513, 0], [2561, 0], [2613, 0],
    [2659, 0], [2712, 0], [2757, 0], [2808, 1], [2865, 39], [2910, 66], [2958, 93], [3015, 126],
    [3062, 152], [3118, 177], [3176, 207], [3222, 239], [3280, 265], [3332, 292], [3388, 322], [3446, 349],
    [3495, 382], [3557, 410], [3615, 440], [3667, 469], [3722, 498], [3780, 527], [3840, 556], [3904, 591],
    [3960, 619], [4009, 650], [4077, 682], [4135, 710], [4203, 745], [4262, 778], [4324, 814], [4381, 844],
    [4443, 878], [4504, 914], [4568, 945], [4632, 979], [4691, 1016], [4766, 1053], [4825, 1090], [4886, 1120],
    [4953, 1161], [5019, 1203], [5083, 1235], [5155, 1271], [5221, 1304], [5284, 1352], [5354, 1384], [5420, 1422],
    [5491, 1462], [5557, 1498], [5629, 1544], [5692, 1583], [5763, 1623], [5833, 1656], [5901, 1703], [5977, 1750],
    [6043, 1793], [6114, 1827], [6185, 1871], [6258, 1919], [6340, 1958], [6405, 2001], [6480, 2048], [6550, 2091],
    [6624, 2132], [6705, 2183], [6788, 2231], [6860, 2272], [6923, 2321], [6991, 2362], [7060, 2419], [7122, 2465],
    [7192, 2510], [7251, 2558], [7311, 2611], [7364, 2652], [7420, 2712], [7478, 2753], [7536, 2806], [7599, 2861],
    [7651, 2908], [7702, 2956], [7762, 3011], [7813, 3059], [7865, 3112], [7920, 3171], [7973, 3219], [8022, 3275],
    [8073, 3328], [8122, 3385], [8179, 3442], [8226, 3489], [8282, 3554], [8328, 3611], [8377, 3657], [8419, 3720],
    [8467, 3775], [8526, 3835], [8570, 3899], [8621, 3953], [8666, 4005], [8716, 4072], [8759, 4131], [8800, 4200],
    [8859, 4256], [8909, 4321], [8958, 4377], [9010, 4439], [9054, 4500], [9093, 4562], [9138, 4624], [9176, 4690],
    [9230, 4763], [9279, 4821], [9323, 4881], [9367, 4948], [9401, 5014], [9440, 5074], [9477, 5150], [9528, 5219],
    [9572, 5277], [9613, 5349], [9650, 5416], [9686, 5483], [9723, 5552], [9757, 5624], [9801, 5687], [9838, 5758]
  ];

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
})();
