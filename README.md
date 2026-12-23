# [DexJoCo website](https://dexjoco.github.io/)

## Preview locally

Use Node.js 24. Run `npm ci` on first setup or when the lockfile changes.
Run `npm run dev` and open the URL printed in the terminal.

## Edit the site

| To change | Edit |
| --- | --- |
| Section order | [src/index.njk](src/index.njk) |
| News | Add entries to the top of [src/_data/news.json](src/_data/news.json) using `YYYY-MM`. The first five are visible by default. |
| Leaderboard preview | [Simulated results](src/_data/preview-results.json), [ranking and analysis](src/scripts/benchmark.js), [ranking rules](src/evaluation-protocol.njk), [submission guide](src/submit.njk) |
| Page content and layout | [Templates](src/_includes/) and [base layout](src/_layouts/base.njk) |
| Tasks, video lists, datasets and citations | [src/_data/](src/_data/) |
| Styling and interactions | [Styles](src/styles/) and [scripts](src/scripts/) |
| Published images and videos | [assets/](assets/) |

Keep original footage in `assets_raw/`. The build generates `dist/` automatically.

## Leaderboard preview

Open `/leaderboard.html` after starting the dev server. Names, scores, versions
and evaluation sources are fictional. Use one suite per dataset. Each entry
contains a team, model, version, evaluation tier, policy scope and tactile
delivery and usage maps. Each available protocol (`sync` or `rt`) stores one
array per seed, with 50 trials per task in `tasks` order. Core has one seed
and Full has three. Use `configuration` to distinguish additional settings
beyond sensor rates. Set `comparison_id` only for matched input ablations.

[Ranking logic](src/scripts/core/ranking.js) checks input declarations and
trial counts before selecting a single result per model. The website uses
curated preview data. Validate archives separately before publishing results.
The submission page links to the evaluation CLI guide. Teams email the
validated ZIP for public submissions or request a private run separately.

## Publish

Run `npm run build` and `npm test` to check the site locally.
Set **Settings → Pages → Source** to **GitHub Actions** before the first deployment.
The [Pages workflow](.github/workflows/pages.yml) checks pull requests and publishes
`dist/` after checks pass on `main`.

The pipette trajectory adapts [DexJoCo2-Raw](https://huggingface.co/datasets/DexJoCo/DexJoCo2-Raw)
by DexJoCo2 contributors (2026), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Depth and plunger travel are in mm, and liquid volume is in µL.
