# [DexJoCo website](https://dexjoco.github.io/)

[Community](https://dexjoco.github.io/#community) · [Discord](https://discord.gg/ZTxu5r5zpS) · [Discord QR](https://dexjoco.github.io/#discord) · [WeChat](https://dexjoco.github.io/#wechat)

## Preview locally

Use Node.js 24. Run `npm ci` on first setup or when the lockfile changes.
Run `npm run dev` and open the URL printed in the terminal.

## Edit the site

| To change | Edit |
| --- | --- |
| Homepage | [Section order](src/index.njk) and [technical highlights](src/_includes/dexjoco2/highlights.njk) |
| Original benchmark | [dexjoco.html](src/dexjoco.njk) shares its introduction with the homepage. Edit [the original project sections](src/_includes/dexjoco/). |
| Research directory | [research.html](src/research.njk) and the [homepage research summary](src/_includes/shared/research.njk) share the same collection. Edit the featured projects and selected affiliations in [src/_data/research.js](src/_data/research.js). Map exact institution or project names to local files in [research-logos.json](src/research-logos.json) and record [logo sources](docs/research-logo-sources.md). |
| Research | Add each verified work once to [the collection](docs/research-with-dexjoco.json). Set `kind` to `Paper`, `Report` or `Project` and `usage` to `evaluated`, `derived` or `cited`. Include the first-listed `institution` when available, a public `url`, evidence and a short English `scope` for evaluations and extensions. For revised arXiv papers, set `first_evidence_version` to the earliest verified version supporting the listed usage. Include `first_evidence_date` for an intermediate revision. Omit scores. See the [research notes](docs/research-with-dexjoco.md). |
| News | Add entries to the top of [src/_data/news.json](src/_data/news.json) using `YYYY-MM`. The first five are visible by default. Standalone counts are highlighted automatically. Set `highlightHeadline` to emphasize a name. The entry with `researchSummary` uses live collection counts. |
| Leaderboard | [Published results](src/_data/submissions.json), [ranking and analysis](src/scripts/benchmark.js), [ranking rules](src/evaluation-protocol.njk), [submission guide](src/submit.njk) |
| Page content and layout | [Templates](src/_includes/) and [base layout](src/_layouts/base.njk) |
| Tasks, video lists, datasets and citations | [src/_data/](src/_data/) |
| Styling and interactions | [Styles](src/styles/) and [scripts](src/scripts/) |
| Published images and videos | [assets/](assets/) |

Keep original footage in `assets_raw/`. The build generates `dist/` automatically.

## Community invitations

The homepage and subpage footers share [community.json](src/_data/community.json).
To renew WeChat, replace [wechat.png](assets/image/wechat.png) with a QR-only PNG
and set `wechat.expiresAt` to the first invalid instant, including the time zone.
For example, “before January 5” means `2027-01-05T00:00:00+08:00` in Beijing.
Never commit the original group screenshot. The dialog switches to email at expiry
without a rebuild. If the Discord invite changes, update `discord.invite`, the
README link and [discord.png](assets/image/discord.png) together. Verify both codes
by scanning them before publishing. Use the stable `#wechat` and `#discord` links
above when sharing QR codes.

## Local reference notes

The task criteria and evaluation notes are a local snapshot of DexJoCo2
at commit `8d3a0b22ed8e7f30cb297adf1e616c2042ce20ae` ([MIT license](assets/dexjoco-license.txt)).
Update [criteria](src/_data/criteria.json) from the task guide and review the
[submission notes](src/_includes/benchmark/submission-notes.njk) and
[protocol notes](src/evaluation-protocol.njk) when the evaluator changes.

## Leaderboard

Open `/leaderboard.html` after starting the dev server. The site invites submissions
until eligible results are published. Only add validated public results to
[the submissions file](src/_data/submissions.json). The fictional data in
[tests/fixtures](tests/fixtures/) is only used in automated tests.

Maintain [Updates](src/_data/leaderboardUpdates.json) alongside published results.
Use one group per publication date (`YYYY-MM-DD`, newest first), distinct from the
ZIP receipt date. The leaderboard shows the latest two dates and folds older ones
under **Earlier updates**. Add short sentences to `items` for new results,
replacements, corrections, withdrawals and protocol changes. State which modes
or tiers changed and whether earlier scores still apply. Use `**model name**`
for emphasis. Preserve earlier entries when a result is superseded.

Use one suite per dataset. Each entry records `team`, `name`, `version`, `tier`
(Core or Full), `source`, `access`, `policy_scope` and the evaluator's
[method_type](src/_data/methods.json). Copy `delivered_hz`, `used_hz` and, for
maps, `deform_format` from the validated run.
Use the optional `version_label` for a team-provided display name. Keep the
submitted `version` for ranking, comparison links and CSV exports.
For up to two verified features of a specific run, set `highlights` on that entry
(e.g. `["Ego-View Only"]`). Define any new labels in `highlightDescriptions` in
[benchmark.js](src/scripts/benchmark.js). Omit the field for untagged runs.

Tactile comparisons are optional. Publish eligible standalone runs even when
there is no vision baseline or comparison ID. For Tactile Analysis, copy the
submitted `comparison_id` and any `comparison_notes`. The site groups runs by
team, comparison ID, version, mode and tier. It calculates gain only for groups
with a nonempty ID, exactly one vision run and at least one tactile run.
Pairing has no effect on leaderboard eligibility or rank.

Set `source` to `Official` for organizer runs
and `Community` for team submissions. The public ZIP validator defaults to
`community` and cannot establish who ran the evaluation.
Set `baseline: true` only on official DexJoCo reference runs. Baseline pins show a flag
and the first five characters of the model name in place of a logo. Set `baseline_label`
to a short label (up to five characters) to distinguish variants, e.g. `ACT-D`. Other organizer
evaluations retain the Official source without a Baseline badge.

Maintainers set `submitted_at` to the date the final ZIP for that entry arrived
in the submission inbox (`YYYY-MM-DD`). A replacement ZIP uses its own receipt
date. Teams do not need to provide this field. Keep separate entries for runs
received on different dates.

Each mode (`sync` or `rt` for `real_time_async`) stores one success-count array per
seed, with 50 trials per task in `tasks` order. Core has one seed and Full has three.
Include the run's `async_settings` for `rt`. Earlier Async schedules are ineligible.
Optional `metrics.sync` and `metrics.rt` use the evaluator's `breakdown.by_condition`
and `performance.latency_ms` fields. Copy each task's `standard` and `randomized`
rates from `breakdown.by_task` using the task ID as the key. These fractions
appear as percentages in task details and the CSV. Entries without `by_task`
still show overall task scores. Entry-level `external_data`, `paper`, `code`,
`checkpoint` and `project_url` appear only in expanded results.
For a team or model logo, place its SVG or PNG in `assets/image/leaderboard/`
and set the entry's optional `logo` to the filename, such as `primotion.svg`.

[Ranking logic](src/scripts/core/ranking.js) checks input declarations and
trial counts before selecting a single result per model. Validate archives separately before publishing results.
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
