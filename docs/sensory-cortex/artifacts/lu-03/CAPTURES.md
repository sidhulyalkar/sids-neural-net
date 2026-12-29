# LU-03 captures

SHA for the labeled screenshots: `dee7aa9155b88b0083c6710baa6d7edf63581b8a`

Browser: Chrome/157.0.8103.50, HeadlessChrome, SwiftShader/ANGLE. These are software-WebGL captures, not a discrete GPU measurement.

Each filename includes the step, viewport, browser, and short SHA. A label bar in the image repeats viewport, browser, and the full SHA. Each capture scrolls the live canvas into view before the screenshot.

## Steps

At 1440×900, 390×844, and 320×640:

- `room-overview-*-chrome157-dee7aa91.png`
- `pc-selected-room-*-chrome157-dee7aa91.png`
- `pc-exterior-*-chrome157-dee7aa91.png`
- `exploded-*-chrome157-dee7aa91.png`
- `component-doc-*-chrome157-dee7aa91.png`
- `returned-room-*-chrome157-dee7aa91.png`

Contact sheet: `contact-sheet-1440-chrome157-dee7aa91.png`

The contact sheet fits each full capture into its cell. The individual files are the captures to review.

Narrow room frames show the desk, monitors, and tower. PC selection centers the highlighted tower. Narrow PC exterior frames show the whole case. Narrow exploded frames keep the parts in view and hide labels until a part is selected or hovered. The GPU documentation capture uses a side panel on desktop and a bottom sheet on 390 and 320. `Back to room` is visible in the PC captures.

Camera signals, the Next badge, and the site `Return home` control were not visible in these captures. Horizontal overflow was 0 at all three viewports.

## Observed browser flow

Headless Chrome 157, 1440×900, `next dev`, after waiting for Luma hydration:

- Hub link opened `/sensory-cortex/luma`.
- Clicking the historical PC hotspot selected `?select=pc-exterior`, then the camera ease entered `?view=pc`.
- Exploded tab set `mode=exploded`.
- Selecting GPU set `part=gpu` and opened the GPU panel.
- Return restored `?select=pc-exterior`.
- Deep link `?view=pc&part=gpu` opened the GPU panel.
- Escape cleared the part and left `?view=pc`.
- `prefers-reduced-motion: reduce` set `data-reduced-motion="true"`.
- `/photography`, `/rotation`, and `/perceptual-cortex` returned their existing titles and headings.
- Camera signals and the home link were not visible.

The flow script sampled canvas count before the lazy room canvas mounted on the first steps. Later steps recorded one canvas inside the experience.

## Measurements

Recorded in `measurements.json`. SwiftShader only. Probe values below were read at capture time.

| Viewport | Step | Frame time | Draw calls |
|---|---|---|---|
| 390×844 | PC exterior | 91.46 ms | 47 |
| 390×844 | exploded | 79.23 ms | 48 |
| 390×844 | GPU selected | 177.30 ms | 44 |
| 320×640 | PC exterior | 17.48 ms | 47 |
| 320×640 | exploded | 16.64 ms | 48 |
| 320×640 | GPU selected | 724.96 ms | 93 |
| 320×640 | returned room | 607.0 ms | 109 |

Desktop 1440×900 frame time and draw calls: NOT MEASURED. The room and PC probes were still null at capture time. Some later screenshot overlays show a completed SwiftShader sample; those overlays are not the probe values.

390×844 and 320×640 room-overview and PC-selected probes missed a completed sample during this pass. The 320×640 GPU sample recorded 93 draw calls, unlike the 44 recorded at 390×844.
