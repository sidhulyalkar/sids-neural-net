# LU-03 captures

SHA for the labeled screenshots: `d6ff5866f1e879932df88ba9d93e90a7ef3dbf59`

Browser: Chrome/157.0.8103.50, HeadlessChrome, SwiftShader/ANGLE. These are software-WebGL captures, not a discrete GPU measurement.

Each filename includes the step, viewport, browser, and short SHA. A label bar in the image repeats viewport, browser, and the full SHA.

## Steps

At 1440×900, 390×844, and 320×640:

- `room-overview-*-chrome157-d6ff5866.png`
- `pc-selected-room-*-chrome157-d6ff5866.png`
- `pc-exterior-*-chrome157-d6ff5866.png`
- `exploded-*-chrome157-d6ff5866.png`
- `component-doc-*-chrome157-d6ff5866.png`
- `returned-room-*-chrome157-d6ff5866.png`

Contact sheet: `contact-sheet-1440-chrome157-d6ff5866.png`

The contact sheet crops each thumbnail from the top. The individual files are the captures to review. Narrow room frames are cropped to the canvas, so the desk and tower fill the 390 and 320 views.

Camera signals, the Next badge, and the site `Return home` control were not visible in these captures.

## Observed browser flow

Headless Chrome 157, 1440×900, `next dev`, after waiting for Luma hydration:

- Hub link opened `/sensory-cortex/luma`.
- Clicking the historical PC hotspot entered `?view=pc`.
- Exploded tab set `mode=exploded`.
- Selecting GPU set `part=gpu` and opened the GPU panel.
- Return restored `?select=pc-exterior`.
- Deep link `?view=pc&part=gpu` opened the GPU panel.
- Escape cleared the part and left `?view=pc`.
- `prefers-reduced-motion: reduce` set `data-reduced-motion="true"`.
- `/photography`, `/rotation`, and `/perceptual-cortex` returned their existing titles and headings.
- Horizontal overflow was 0 at all three capture viewports.
- Camera signals and the home link were not visible.

The flow script sampled canvas count before the lazy room canvas mounted on the first two steps. The labeled capture pass recorded one canvas inside the experience.

## Measurements

Recorded in `measurements.json`. SwiftShader only. Probe values below were read at capture time. A later overlay on the 320 PC screenshots showed a hitch sample and is not the probe value.

| Viewport | Step | Frame time | Draw calls |
|---|---|---|---|
| 320×640 | room overview | 621.3 ms | 94 |
| 320×640 | returned to room | 696.3 ms | 83 |
| 390×844 | PC exterior | 102.45 ms | 47 |
| 390×844 | exploded | 78.33 ms | 48 |
| 390×844 | GPU selected | 112.65 ms | 44 |
| 320×640 | PC exterior | 15.90 ms | 47 |
| 320×640 | exploded | 16.52 ms | 48 |
| 320×640 | GPU selected | 29.14 ms | 44 |

Desktop 1440×900 frame time and draw calls: NOT MEASURED. The room and PC probes were still null at capture time.

390×844 and 1440×900 room probes also missed a completed sample during this pass. 320×640 PC-selected room frame time was also NOT MEASURED.
