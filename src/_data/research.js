import { readFileSync } from "node:fs";

const source = new URL("../../docs/research-with-dexjoco.json", import.meta.url);
const logoSource = new URL("../research-logos.json", import.meta.url);

// Display only affiliations represented by an evaluation or extension.
const selectedAffiliations = [
  ["Massachusetts Institute of Technology", "MIT"],
  ["Harvard University", "Harvard"],
  ["Cornell University", "Cornell"],
  ["Carnegie Mellon University", "CMU"],
  ["National University of Singapore", "NUS"],
  ["KAIST", "KAIST"],
  ["Tsinghua University", "Tsinghua"],
  ["Peking University", "PKU"],
  ["Fudan University", "Fudan"],
  ["The University of Hong Kong", "HKU"],
  ["Horizon Robotics", "Horizon"],
  ["Sharpa Robotics", "Sharpa"]
];

const categories = {
  evaluated: { label: "Evaluations", tag: "Evaluation" },
  derived: { label: "Extensions", tag: "Extension" },
  cited: { label: "Citations", tag: "Citation only" }
};

// Short homepage descriptions. Credits and links come from the directory.
const highlights = [
  ["RLinf", "RLinf/RLinf", "Supports all 11 tasks, with SFT and PPO examples for CNN and π₀.₅ policies.", "Training framework"],
  ["PyRUA-Dex", "DAGroup-PKU/PyRUA-Lean/tree/dex", "Uses coding agents to write and test control programs for all 11 tasks."],
  ["TouchWAM", "PhanesAI/TouchWAM", "Tests all 11 tasks, then adds tactile feedback to study grip recovery on nine.", "HIT Shenzhen"]
];

// The linked revision may contain later edits unrelated to DexJoCo.
function evidenceDate(work) {
  if (!work.arxiv || work.version === "v1") return work.submitted;
  const first = work.first_evidence_version;
  const date = first === "v1" ? work.submitted
    : first === work.version ? work.version_date : work.first_evidence_date;
  if (!first || !date || date < work.submitted || date > work.version_date) {
    throw new Error("Check first DexJoCo evidence for " + work.label);
  }
  return date;
}

export default function loadResearch() {
  const logos = JSON.parse(readFileSync(logoSource, "utf8"));
  const works = JSON.parse(readFileSync(source, "utf8"))
    .map(work => ({
      ...work, evidenceDate: evidenceDate(work),
      logo: logos[work.institution || work.label]
    }))
    .sort((a, b) => b.evidenceDate.localeCompare(a.evidenceDate) || b.url.localeCompare(a.url));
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
  const featured = highlights.map(([label, repository, description, credit]) => {
    const work = works.find(entry => entry.label === label);
    if (!work || work.usage === "cited") throw new Error("Invalid research highlight " + label);
    return { ...work, description, credit: credit || work.institution, repository: "https://github.com/" + repository };
  });
  const affiliations = selectedAffiliations.map(([name, label]) => {
    const entry = works.find(work => work.institution === name && work.usage !== "cited");
    if (!entry?.logo) throw new Error("Missing adoption or logo for " + name);
    entry.anchor = "affiliation-" + entry.logo.split(".")[0];
    return { name, label, logo: entry.logo, anchor: entry.anchor };
  });
  return { works, categories, filters, layers, adoptionCount, featured, affiliations, logos };
}
