# DexJoCo Homepage

Static homepage for DexJoCo2 in Isaac Sim and the original DexJoCo benchmark and toolkit in MuJoCo.

## Structure

- `index.html` - static page content, semantic structure, and script declarations
- `style.css` - page styling
- `styles/mobile.css` - phone layout, typography, touch controls, and reduced-motion scrolling
- `scripts/intro.js` - one-shot opening film, playback and audio controls, and final still
- `scripts/film.js` - on-demand DexJoCo2 project film and quality selection
- `scripts/player.js` - shared play, seek and fullscreen controls for both generations of demo videos
- `scripts/videos.js` - visibility-based playback, single-player coordination and data saving
- `scripts/navigation.js` - chapter navigation, scroll progress and the summary entrance animation
- `scripts/tasks.js` - DexJoCo2 task selection, thumbnail navigation, keyboard and swipe input
- `scripts/trajectory.js` - linked pipette camera, tactile depth, plunger and liquid readings
- `scripts/datasets.js` - LeRobot download estimates for the selected video streams
- `scripts/contact.js` - synchronized fingertip simulations, depth maps and measurement readouts
- `scripts/generation.js` - scene selection, chapter playback, progress and fullscreen controls
- `scripts/domains.js` - domain randomization selection, captions, playback and fullscreen controls
- `scripts/carousels.js` - MuJoCo demo carousel scrolling and arrow availability
- `scripts/citation.js` - BibTeX clipboard action and result feedback
- `assets/` - images, videos, and the locally hosted DM Sans font with its SIL Open Font License

## Interaction modules

Deferred scripts run in document order after the HTML is parsed. The task viewer
initializes before the shared player wraps the videos. The playback policy then
observes the resulting layout. The site works both from `file://` and on GitHub
Pages without a build step.

Use `data-*` attributes for behavior and CSS classes for presentation:

| Feature | Markup contract |
| --- | --- |
| Intro | `data-intro` layers the video over a matching image and includes playback and sound controls |
| Project film | `data-film-link` links to the 720p MP4 and supplies the 1080p URL in `data-hd` for the `data-film` dialog |
| Demo videos | Other native `video` elements follow visibility and reduced-motion preferences |
| Navigation | `data-navigation` contains `data-nav-toggle` and `data-nav-menu` |
| Task viewer | `data-task-viewer` contains one `data-task` article per video, a name selector, previous/next controls, and `data-task-picker` |
| Task design | Each `data-skill` filter selects the articles with a matching skill description |
| Multimodal trajectory | `data-trajectory` uses a single video, one range input, `data-signal` plots and `data-frame` shortcuts |
| Datasets | `#datasets` links to both releases. The `data-download` fieldset controls the all-task size comparison |
| Fingertip contact | `#fingertip-contact` contains two experiments, a depth selector and an upper plate control |
| Task generation | `data-generation` contains a shared `data-generation-video` player, chapter buttons with `data-start`, and film links with `data-poster` and `data-description` |
| Domain randomization | `data-domains` groups video links with `data-poster` and `data-caption` attributes and shares a single `data-domain-video` player |
| Carousels | `data-carousel` contains `data-carousel-viewport`, `data-carousel-prev`, `data-carousel-next`, and cards marked `data-carousel-item` |
| Citations | `data-citation` contains a `data-copy-bibtex` button and `data-bibtex` code element |

Keep content in HTML so it remains available without JavaScript. Each carousel
and citation manages its own state.

## Opening film

The seven-second DexJoCo2 intro plays muted once on desktop and mobile.
The browser selects a single MP4 at startup. Viewports up to 1024, 1920 and
2880 CSS pixels use the 1280, 1920 and 2560 pixel encodes respectively.
Larger viewports use the 3492 pixel original. The poster shows the first frame.
At the end, the video fades away after the matching WebP still has decoded,
with the original PNG as a fallback. Both layers share the same centered crop.
Reduced motion, data saver, reported 2G speeds or blocked autoplay leave the
still visible with a manual play option.

When replacing the opening, update all three H.264 encodes with fast-start MP4
metadata and the original audio, the poster, the still in both formats and the
share preview.

## DexJoCo2 project film

Watch film opens a native dialog. The player gets its source only on click and
releases it on close. Screens up to 1024 CSS pixels wide, data saver and reported
3G or slower connections default to 720p. Other viewers start at 1080p. Switching
quality keeps the playhead and pause state. Without JavaScript or dialog support,
the link opens the 720p file directly.

Keep the source in the ignored `assets_raw/video/dexjoco2/DexJoCo2.mp4`.
The two H.264 encodes in `assets/video/dexjoco2/` use 30 fps, yuv420p,
a maximum keyframe interval of 60 frames and MP4 fast start.

| File | Frame size | x264 preset / CRF | Max rate / buffer | Stereo AAC |
| --- | --- | --- | --- | --- |
| `film-1280.mp4` | 1280 × 720 | slow / 24 | 1850k / 3700k | 112k |
| `film-1920.mp4` | 1920 × 1080 | slow / 22 | 4600k / 9200k | 160k |

## DexJoCo2 tasks

The task viewer uses the order, titles and descriptions in `index.html`. The 18
videos live in `assets/video/dexjoco2/` and their matching WebP posters in
`assets/image/video-posters/dexjoco2/`. The picker loads 224 × 252 previews from
the adjacent `thumbs/` folder as the viewer approaches. Each preview has the
same filename as its poster and is cropped to its top 4:3 camera view by CSS.
When replacing a recording, refresh both images. The main video retains the full 960 × 1080 frame and tactile maps.

Select a preview or open the numbered menu to jump to a task. With a preview
focused, arrow keys move within the grid and Home/End select the first/last task.
The home page action jumps to `#tasks-title`. At widths up to 800px the title
moves above the recording and the grid becomes a horizontal strip. Swiping across the
scene or caption switches tasks. Without JavaScript the videos scroll horizontally.

The task, demonstration and video counts use the [DexJoCo2-Raw release metadata](https://huggingface.co/datasets/DexJoCo/DexJoCo2-Raw/tree/b456e431250d480a47ccd13b8ae331f3ff92cbc7/metadata).
Each of the 1,800 demonstrations has three camera views in each of two replays
(standard and visually randomized), yielding 10,800 videos. The benchmark figure of
2,538 asset variants counts variations of simulation assets.

The six filters describe overlapping manipulation skills. They are editorial
examples, independent of the dataset splits. An article's `data-<skill>` attribute
both includes it in the filter and describes how it uses that skill. All tasks
restores the original instructions. The picker, task menu, keyboard and swipes
navigate only the current selection.

## Multimodal trajectory

The interactive example adapts [DexJoCo2-Raw](https://huggingface.co/datasets/DexJoCo/DexJoCo2-Raw)
by DexJoCo2 contributors (2026), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
It uses `pipette_transfer` episode `de8a60f9-d83d-4601-9ffe-1dfd66c25b2e`
and standard replay `9be648a7-b47f-48ec-ba0e-84ed26d783cd` from the revision above.
The 743 steps are indexed from zero. Each frame of `pipette-trajectory.mp4`
combines the resized ego and right wrist views and the Inferno-colored right
thumb deformation map at the same index. The poster shows frame 500.

At each step, `scripts/trajectory.js` reports the maximum indentation in mm
across the 240 × 240 right thumb map before color mapping or video compression.
The other two readings are plunger travel in mm
(`button_travel_m` × 1,000) and liquid in the tip in µL (`liquid_volumes_ul`
column 0). The cursor spans the first through last observation timestamps.
Dragging on any plot, using arrow keys or selecting a phase pauses playback.
Hovering over the plots previews a timestamp without moving the cursor.
The video loads on demand. Native controls remain available without JavaScript.

## DexJoCo2 datasets

The hero and chapter menu link to `#datasets`. The download estimates cover all
18 tasks in [DexJoCo2-LeRobot](https://huggingface.co/datasets/DexJoCo/DexJoCo2-LeRobot/tree/021311cb9269170401dd84c97faad415eb685864).
Use the release card's published estimates where available. For the remaining
combinations, sum the shared files (732,180,984 bytes including checksums)
once and add the selected video groups in decimal GB. Standard RGB uses
7,758,958,579 bytes, randomized RGB 7,799,925,257 and tactile 3,033,649,414.
The selector estimates sizes locally. The linked download guide explains how
to select individual tasks and streams.

When updating sizes, keep the HTML fallback and chart proportions in sync
with the estimates in `scripts/datasets.js`. Without JavaScript the comparison
shows standard RGB and tactile maps, and all three links remain available.

## DexJoCo2 fingertip contact

The 0.76 mm plate slider moves continuously from 0.25 to 2.00 mm. The readout,
maps and counts use the nearest of 176 simulated depths spaced 0.01 mm apart.
Arrow keys advance by 0.01 mm and Page Up/Down by 0.10 mm. The first visit
sweeps the range once unless reduced motion or data saver is enabled. User
interaction stops the sweep. Both experiments retain static comparisons when
JavaScript or the interactive assets are unavailable.

In `assets/image/dexjoco2/fingertip-contact/`, `plate-motion.webp` holds 36
Isaac Sim renders at 0.05 mm intervals. Only this illustration blends adjacent
frames. The lossless `depth-maps.webp` sheet has 16 depth samples per row group,
with three rows for the reference, TacMap and TacMap-LI. Each 152 × 104 tile
starts at (66, 66) in the original 240 × 240 sensor grid. Update the counts
in `scripts/contact.js` alongside the sheet if these experiments change.
At 2.00 mm, the reference and TacMap-LI fallback images are identical and
share `200-reference.png`. The interactive views use separate sensor rows.

Keep the depth maps and the scale together. They use the same quantized Inferno
palette as the task videos. The counts use the raw depths at a 0.01 mm threshold,
before display filtering. In the far-side experiment the 1,888 false contacts
refer to the selected region clear of the lower plate. Removing the upper plate
leaves the reference and TacMap-LI unchanged. The resulting TacMap depths equal
the TacMap-LI depths, so these views share one image.

## DexJoCo2 task generation

The seven films in `assets/video/dexjoco2/task-generation/` illustrate how scenes
are assembled in four layers. Each ends with object motion replayed from a human
demonstration. The chapter buttons share the same start times (in seconds) across
all films. Keep these cuts aligned when replacing a film. Matching posters and
`-thumb.webp` previews live in `assets/image/video-posters/dexjoco2/task-generation/`.

With autoplay enabled, the player advances through films while visible. Selecting a
thumbnail or a task in the mobile menu loops that film. Selecting a chapter
plays it once and holds the final frame. Play continues from there. Without
JavaScript the first film uses native controls and each thumbnail links to its MP4.

## DexJoCo2 domain randomization

The `#domain-randomization` section groups four settings used during teleoperation
and six used during replay. Matching MP4 and WebP files live in the
`domain-randomization/` subfolders of the DexJoCo2 video and poster directories.
The grouped links in `index.html` also populate the mobile menu and work directly
without JavaScript.

With autoplay enabled, the player advances through clips while visible until the viewer
chooses a setting using the list, menu or arrows. Each selection then loops until
the next selection or a page reload. Scrolling away and back preserves the selection
and any explicit pause. In manual playback mode the first clip also loops when
started. Controls sit below the frame to keep diagrams and labels visible.

## Playback and mobile behavior

The original benchmark demo rows also support touch,
buttons, and arrow keys when their viewport is focused. Carousel steps use the
rendered card width and CSS gap, so spacing changes do not require script edits.

Phones, tablets and desktops use the same autoplay rules. Demos wait for manual
playback with reduced motion, data saver, a reported 2G or slower connection,
or when the browser lacks IntersectionObserver support.
The shared player keeps controls above the task tactile maps and at the lower
left on MuJoCo videos.
Use the left and right arrows on a focused demo seek bar to move by one second.
The MuJoCo overview includes a sound toggle.
Native controls remain available without JavaScript.
Demonstrations pause when another starts, when they leave the viewport or when
the page is hidden. In manual mode they stay paused on return. The original
MuJoCo demo grids and the interactive trajectory always start paused. Other
players wait until at least 55% visible and scrolling has settled for
160 ms. Direct playback bypasses the wait. Demo videos request native
lazy loading and use `preload="none"`. The task viewer releases buffers beyond
the three most recently played recordings and restores their positions when
played again. Playback mode is selected when the page loads.

Keep the main article grid constrained with `minmax(0, 1fr)` and its children with
`min-width: 0`; long code blocks must scroll within their own container instead of
widening the entire page.

## Share preview

The Open Graph and Twitter cards use `assets/image/dexjoco2/share.jpg`
(1200 × 630), based on the opening still and the benchmark title.

## Local Preview

This is a static site, so it can be previewed by opening `index.html` directly in a browser.

If you prefer serving it locally:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://localhost:8000`.

## Deployment

This repository is intended to be published as a GitHub Pages site.
