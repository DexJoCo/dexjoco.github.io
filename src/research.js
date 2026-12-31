import { readFileSync } from "node:fs";

const source = new URL("../docs/research-with-dexjoco.json", import.meta.url);
const categories = {
  evaluated: { label: "Evaluations", tag: "Evaluation" },
  derived: { label: "Extensions", tag: "Extension" },
  cited: { label: "Citations", tag: "Citation only" }
};

export default function loadResearch() {
  const works = JSON.parse(readFileSync(source, "utf8"))
    .sort((a, b) => b.submitted.localeCompare(a.submitted) || b.url.localeCompare(a.url));
  const filters = Object.entries(categories).map(([id, { label }]) => ({
    id, label, count: works.filter(work => work.usage === id).length
  }));

  // A shallow twist keeps the illustration the same size as the collection grows.
  const count = Math.min(works.length, 60);
  const layers = Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 1 : i / (count - 1);
    return { y: (335 - t * 186).toFixed(1), angle: (-38 + t * 66).toFixed(1) };
  });
  const adoptionCount = works.filter(work => work.usage === "evaluated" || work.usage === "derived").length;
  return { works, categories, filters, layers, adoptionCount };
}
