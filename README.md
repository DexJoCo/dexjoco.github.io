# DexJoCo Homepage

Static homepage for DexJoCo2 in Isaac Sim and the original DexJoCo benchmark and toolkit in MuJoCo.

## Structure

- `index.html` - static page content, semantic structure, and script declarations
- `style.css` - page styling
- `styles/mobile.css` - phone layout, typography, touch controls, and reduced-motion scrolling
- `scripts/intro.js` - one-shot opening film, playback and audio controls, and final still
- `scripts/player.js` - shared play, seek and fullscreen controls for both generations of demo videos
- `scripts/videos.js` - visibility-based playback, single-player coordination and data saving
- `scripts/navigation.js` - chapter navigation, scroll progress and the summary entrance animation
- `scripts/tasks.js` - DexJoCo2 task selection, thumbnail navigation, keyboard and swipe input
- `scripts/trajectory.js` - linked pipette camera, tactile depth, plunger and liquid readings
- `scripts/contact.js` - synchronized fingertip simulations, depth maps and measurement readouts
- `scripts/generation.js` - scene selection, chapter playback, progress and fullscreen controls
- `scripts/domains.js` - domain randomization selection, captions, playback and fullscreen controls
- `scripts/carousels.js` - MuJoCo demo carousel scrolling and arrow availability
- `scripts/coming-soon.js` - temporary notice for links marked `data-coming-soon`
- `scripts/citation.js` - BibTeX clipboard action and result feedback
- `assets/` - images, videos, and the locally hosted DM Sans font with its SIL Open Font License

## Interaction modules

Each script initializes independently after the HTML is parsed (`defer`) and keeps
its state inside a private closure. There are no shared globals, script ordering
dependencies, runtime imports, or build requirements. Classic scripts preserve
direct `file://` preview as well as GitHub Pages hosting.

Use `data-*` attributes for behavior and CSS classes for presentation:

| Feature | Markup contract |
| --- | --- |
| Intro | `data-intro` layers the video over a matching image and includes playback and sound controls |
| Demo videos | Other native `video` elements follow visibility and reduced-motion preferences |
| Navigation | `data-navigation` contains `data-nav-toggle` and `data-nav-menu` |
| Task viewer | `data-task-viewer` contains one `data-task` article per video, a name selector, previous/next controls, and `data-task-picker` |
| Task design | Each `data-skill` filter selects the articles with a matching skill description |
| Multimodal trajectory | `data-trajectory` uses a single video, one range input, `data-signal` plots and `data-frame` shortcuts |
| Fingertip contact | `#fingertip-contact` contains two experiments, a depth selector and an upper plate control |
| Task generation | `data-generation` contains a shared `data-generation-video` player, chapter buttons with `data-start`, and film links with `data-poster` and `data-description` |
| Domain randomization | `data-domains` groups video links with `data-poster` and `data-caption` attributes and shares a single `data-domain-video` player |
| Carousels | `data-carousel` contains `data-carousel-viewport`, `data-carousel-prev`, `data-carousel-next`, and cards marked `data-carousel-item`; optional `data-carousel-status` shows the current position |
| Coming soon | `data-coming-soon` links display the shared `data-coming-soon-toast` status element |
| Citations | `data-citation` contains a `data-copy-bibtex` button and `data-bibtex` code element |

Navigation, carousel, and citation state is scoped to each component, so additional
instances can be added independently. Missing component markup is skipped. Keep
content in HTML so it remains available without JavaScript; add new behavior in a
separate script and declare it with `defer` in `index.html`.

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

The task, demonstration and video counts use the [DexJoCo2 release metadata](https://huggingface.co/datasets/DexJoCo/DexJoCo2/tree/b456e431250d480a47ccd13b8ae331f3ff92cbc7/metadata).
Each of the 1,800 demonstrations has three camera views in each of two replays
(standard and visually randomized), yielding 10,800 videos. The benchmark figure of
2,538 asset variants counts variations of simulation assets.

The six filters describe overlapping manipulation skills. They are editorial
examples, independent of the dataset splits. An article's `data-<skill>` attribute
both includes it in the filter and describes how it uses that skill. All tasks
restores the original instructions. The picker, task menu, keyboard and swipes
navigate only the current selection.

## Multimodal trajectory

The interactive example adapts [DexJoCo2](https://huggingface.co/datasets/DexJoCo/DexJoCo2)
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

On desktop the player advances through the films while visible. Selecting a
thumbnail or a task in the mobile menu loops that film. Selecting a chapter
plays it once and holds the final frame. Play continues from there. Without
JavaScript the first film uses native controls and each thumbnail links to its MP4.

## DexJoCo2 domain randomization

The `#domain-randomization` section groups four settings used during teleoperation
and six used during replay. Matching MP4 and WebP files live in the
`domain-randomization/` subfolders of the DexJoCo2 video and poster directories.
The grouped links in `index.html` also populate the mobile menu and work directly
without JavaScript.

On desktop the player advances through the clips while visible until the viewer
chooses a setting using the list, menu or arrows. Each selection then loops until
the next selection or a page reload. Scrolling away and back preserves the selection
and any explicit pause. In manual playback mode the first clip also loops when
started. Controls sit below the frame to keep diagrams and labels visible.

## Mobile behavior

The original benchmark demo rows also support touch,
buttons, and arrow keys when their viewport is focused. Carousel steps use the
rendered card width and CSS gap, so spacing changes do not require script edits.

On small screens and devices with a coarse pointer, reduced motion, data saver
or a reported connection of 3G or slower, demos wait for manual playback.
The shared player keeps
controls above the task tactile maps and at the lower left on MuJoCo videos.
Use the left and right arrows on a focused demo seek bar to move by one second.
The MuJoCo overview includes a sound toggle.
Native controls remain available without JavaScript.
Demonstrations pause when another starts, when they leave the viewport or when
the page is hidden. In manual mode they stay paused on return. The original
MuJoCo demo grids and the interactive trajectory always start paused. Other
desktop players wait until at least 55% visible and scrolling has settled for
160 ms. Direct playback bypasses the wait. Non-intro videos request native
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
