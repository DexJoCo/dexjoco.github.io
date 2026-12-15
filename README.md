# DexJoCo Homepage

Static homepage for DexJoCo2 in Isaac Sim and the original DexJoCo benchmark and toolkit in MuJoCo.

## Structure

- `index.html` - static page content, semantic structure, and script declarations
- `style.css` - page styling
- `styles/mobile.css` - phone layout, typography, touch controls, and reduced-motion scrolling
- `scripts/intro.js` - one-shot opening film, playback and audio controls, and final still
- `scripts/videos.js` - nearby demo video preloading, visible playback, and reduced-motion handling
- `scripts/navigation.js` - mobile menu state and closing after navigation
- `scripts/tasks.js` - DexJoCo2 task selection, thumbnail navigation, keyboard and swipe input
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
| Domain randomization | `data-domains` groups video links with `data-poster` and `data-caption` attributes and shares a single `data-domain-video` player |
| Carousels | `data-carousel` contains `data-carousel-viewport`, `data-carousel-prev`, `data-carousel-next`, and cards marked `data-carousel-item`; optional `data-carousel-status` shows the current position |
| Coming soon | `data-coming-soon` links display the shared `data-coming-soon-toast` status element |
| Citations | `data-citation` contains a `data-copy-bibtex` button and `data-bibtex` code element |

Navigation, carousel, and citation state is scoped to each component, so additional
instances can be added independently. Missing component markup is skipped. Keep
content in HTML so it remains available without JavaScript; add new behavior in a
separate script and declare it with `defer` in `index.html`.

## Opening film

The seven-second DexJoCo2 intro plays muted once on desktop and mobile. Its WebP
poster shows the first frame. At the end, the video fades away once the matching
PNG has decoded. Both layers share the same centered crop. Reduced motion, data
saver, or blocked autoplay leave the still visible with a manual play option.

## DexJoCo2 tasks

The task viewer uses the order, titles and descriptions in `index.html`. The 18
videos live in `assets/video/dexjoco2/` and their matching WebP posters in
`assets/image/video-posters/dexjoco2/`. The picker crops each poster to its top
4:3 camera view. The main video retains the full 960 × 1080 frame and tactile maps.

Select a preview or open the numbered menu to jump to a task. With a preview
focused, arrow keys move within the grid and Home/End select the first/last task.
At widths up to 800px the grid becomes a horizontal strip. Swiping across the
scene or caption switches tasks. Without JavaScript the videos scroll horizontally.

## DexJoCo2 domain randomization

The `#domain-randomization` section groups four settings used during teleoperation
and six used during replay and synthesis. Matching MP4 and WebP files live in the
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

On small screens, devices with a coarse primary pointer, reduced-motion settings,
or data saver enabled, demo videos keep their posters until played. The task and
MuJoCo videos use native controls in this mode.
Only one video plays at a time in this mode; leaving the viewport or hiding the page
pauses playback without automatically resuming. Desktop playback retains visibility-
based preloading and autoplay. The playback mode is selected when the page loads.

Keep the main article grid constrained with `minmax(0, 1fr)` and its children with
`min-width: 0`; long code blocks must scroll within their own container instead of
widening the entire page.

## Local Preview

This is a static site, so it can be previewed by opening `index.html` directly in a browser.

If you prefer serving it locally:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://localhost:8000`.

## Deployment

This repository is intended to be published as a GitHub Pages site.
