# [DexJoCo website](https://dexjoco.github.io/)

## Preview locally

Use Node.js 24. Run `npm ci` on first setup or when the lockfile changes.
Run `npm run dev` and open the URL printed in the terminal.

## Edit the site

| To change | Edit |
| --- | --- |
| Section order | [src/index.njk](src/index.njk) |
| News | Add entries to the top of [src/_data/news.json](src/_data/news.json) using `YYYY-MM`. The first five are visible by default. |
| Page content and layout | [Templates](src/_includes/) and [base layout](src/_layouts/base.njk) |
| Tasks, video lists, datasets and citations | [src/_data/](src/_data/) |
| Styling and interactions | [Styles](src/styles/) and [scripts](src/scripts/) |
| Published images and videos | [assets/](assets/) |

Keep original footage in `assets_raw/`. The build generates `dist/` automatically.

## Publish

Run `npm run build` and `npm test` to check the site locally.
Set **Settings → Pages → Source** to **GitHub Actions** before the first deployment.
The [Pages workflow](.github/workflows/pages.yml) checks pull requests and publishes
`dist/` after checks pass on `main`.

The pipette trajectory adapts [DexJoCo2-Raw](https://huggingface.co/datasets/DexJoCo/DexJoCo2-Raw)
by DexJoCo2 contributors (2026), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Depth and plunger travel are in mm, and liquid volume is in µL.
