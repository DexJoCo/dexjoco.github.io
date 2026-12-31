import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { parse } from "parse5";
import generation from "../src/_data/generation.json" with { type: "json" };
import tasks from "../src/_data/tasks.json" with { type: "json" };
import datasets from "../src/_data/datasets.json" with { type: "json" };
import signals from "../src/_data/trajectory.json" with { type: "json" };
import counts from "../src/_data/contact.json" with { type: "json" };
import works from "../docs/research-with-dexjoco.json" with { type: "json" };

// Match case exactly even on Windows. Pages serves case-sensitive paths.
const files = new Set(readdirSync("dist", { recursive: true }).map(path => path.replaceAll("\\", "/")));
const ids = new Set();
const links = new Set();
const resources = new Set();
const skills = new Set();
const researchEntries = [];
const html = readFileSync("dist/index.html", "utf8");

function visit(node) {
  const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
  if (attrs.id) {
    assert(!ids.has(attrs.id), "Duplicate ID " + attrs.id);
    ids.add(attrs.id);
  }
  if (attrs["data-skill"]) skills.add(attrs["data-skill"]);
  if (node.tagName === "li" && attrs["data-usage"]) researchEntries.push(attrs["data-usage"]);
  for (const name of ["aria-controls", "aria-describedby", "aria-labelledby", "for", "popovertarget"]) {
    if (attrs[name]) attrs[name].split(/\s+/).forEach(id => links.add(id));
  }
  for (const name of ["src", "srcset", "href", "poster", "data-poster", "data-sd", "data-qr-src"]) {
    if (!(name in attrs)) continue;
    const value = attrs[name];
    if (value.startsWith("#")) links.add(value.slice(1));
    else if (!/^(https?:|mailto:|\/\/)/.test(value)) resources.add(value.split("?")[0]);
  }
  if (attrs.poster?.endsWith("_ego_tactile_960x1080.webp")) {
    resources.add(attrs.poster.replace("dexjoco2/", "dexjoco2/thumbs/"));
  }
  for (const child of node.content?.childNodes ?? node.childNodes ?? []) visit(child);
}

visit(parse(html));
assert(works.length > 0, "Empty research collection");
assert.deepEqual(researchEntries.sort(), works.map(work => work.usage).sort(), "Incomplete research list");
for (const id of links) assert(ids.has(id), "Missing target #" + id);
for (const file of ["plate-motion.webp", "depth-maps.webp", "single-simulation.png"]) {
  resources.add("assets/image/dexjoco2/fingertip-contact/" + file);
}
for (const path of resources) assert(files.has(path), "Missing resource " + path);
for (const skill of skills) assert(tasks.some(task => task.skills[skill]), "Empty filter " + skill);
for (const task of tasks) {
  assert(ids.has("task-" + task.id), "Missing task " + task.id);
  for (const skill of Object.keys(task.skills)) assert(skills.has(skill), "Unknown skill " + skill);
}
const keys = datasets.streams.map(stream => stream.id).sort();
for (let mask = 1; mask < 2 ** keys.length; mask++) {
  const key = keys.filter((_, i) => mask & (1 << i)).join(" ");
  assert(datasets.sizes[key] > 0, "Missing download estimate for " + key);
}
assert.equal(generation.chapters[0].start, 0);
for (const [index, chapter] of generation.chapters.entries()) {
  if (index) assert(chapter.start > generation.chapters[index - 1].start, "Chapters must be in time order");
}
assert.equal(signals.depth.length, signals.travel.length);
assert.equal(signals.depth.length, signals.volume.length);
assert.equal(counts.length, 176);
console.log(`Verified ${resources.size} resources, ${links.size} targets and ${tasks.length} tasks.`);
