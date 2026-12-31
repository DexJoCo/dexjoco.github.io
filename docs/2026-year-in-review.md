# DexJoCo 2026 Year in Review

The December 31, 2026 snapshot is fixed. Updating the live directory or publishing new datasets should leave these figures unchanged. The page lives in `src/2026.njk`, with records and monthly increments in `src/_data/year2026.json`.

## Dataset downloads

The [Hugging Face API](https://huggingface.co/api/datasets?author=DexJoCo&expand=downloadsAllTime) returned these all-time download counts. The site rounds the total down to 120,000+. This measures downloads across formats. It cannot identify unique users.

| Repository in DexJoCo | Downloads |
| --- | ---: |
| DexJoCo-Datasets-Raw | 71,366 |
| DexJoCo-Datasets-LeRobot | 25,088 |
| DexJoCo-Datasets-v1.1 | 3,349 |
| DexJoCo2-Raw | 5,423 |
| DexJoCo2-LeRobot | 8,766 |
| DexJoCo2_OXT | 6,090 |
| **Total** | **120,082** |

The two releases list 11 and 18 tasks. The sum includes task concepts that appear in both. DexJoCo2 has 1,800 human demonstrations with 1,007,736 synchronized frames, displayed as 1,000,000+. The 2,538 figure counts asset variants.

## Community

We used the first verified evidence date from [the research loader](../src/_data/research.js) and grouped [directory entries](research-with-dexjoco.json) by month. All 87 entries concern the first generation. They comprise 51 evaluations, 16 extensions and 20 citation-only works. The first two categories contribute to the adoption curve. The [shared institution map](../src/institutions.json) links 60 selected institutions (including coauthor affiliations and officially confirmed team affiliations) to examples from those two categories. It counts HIT and HIT Shenzhen separately and groups Linkerbot EvoLabs with Linkerbot. The review keeps a pinned example as evidence for each institution. Both maps link to the same filtered directory of evaluations and extensions. A work can match several institutions. The chart counts it once. The poster uses a 12-university subset. Approximate coordinates use the same equirectangular projection as the [Natural Earth 1:110m land polygons](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/), cropped to 85° N through 60° S.

The [public model search](https://huggingface.co/api/models?search=dexjoco&full=true&limit=1000) returned 161 entries. We counted 156 public third-party repositories with DexJoCo in their ID and at least one file ending in `.safetensors`, `.pth`, `.bin`, `.pt` or `.ckpt`. This includes separate runs, task-specific releases and 104 repositories whose identifiers contain DexJoCo-X or DexJoCo_X. This count cannot establish how many distinct models were trained or evaluated.

The [GitHub repository](https://api.github.com/repos/brave-eai/dexjoco) recorded 332 stars and 37 forks. The default branch had [32 commits](https://api.github.com/repos/brave-eai/dexjoco/commits?per_page=100) and [three contributors](https://api.github.com/repos/brave-eai/dexjoco/contributors?per_page=100). Of the [38 issue records](https://api.github.com/repos/brave-eai/dexjoco/issues?state=all&per_page=100), 22 have a pull_request field. The 100 and 300 star milestones come from the news archive.

## Release dates and homepage promotion

October was a dataset preview. The DexJoCo2 code release was in December. The date of a preview should never be used as the code release date. The homepage shortcut and full-width banner above the leaderboard are shown through January 21, 2027 (Shanghai time). The December news link and the archive URL remain available.

## Updating the images

Run `npm run build`, then `node tools/render-review.mjs` and `npm run build` again. The renderer uses the existing Playwright browser, local images and compiled page styles. The social preview is 1200 × 630. The 2160 × 3040 PNG includes a QR code for https://dexjoco.github.io/2026.html. Keep this address stable for printed copies.
