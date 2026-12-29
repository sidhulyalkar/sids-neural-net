# LU-03 captures

SHA for the labeled screenshots: `853979d0ff89c13f53b37147c4d2c6f7aa1fc243`

Browser: Chrome/157.0.8103.50, HeadlessChrome, SwiftShader/ANGLE. These are software-WebGL captures, not a discrete GPU measurement.

Each filename includes the step, viewport, browser, and short SHA. A label bar in the image repeats viewport, browser, and the full SHA.

## Steps

At 1440×900, 390×844, and 320×640:

- `room-overview-*-chrome157-853979d0.png`
- `pc-selected-room-*-chrome157-853979d0.png`
- `pc-exterior-*-chrome157-853979d0.png`
- `exploded-*-chrome157-853979d0.png`
- `component-doc-*-chrome157-853979d0.png`
- `returned-room-*-chrome157-853979d0.png`

Contact sheet: `contact-sheet-1440-chrome157-853979d0.png`

The contact sheet crops each thumbnail from the top, so some 390 tiles show the intro rather than the canvas. The individual files are the captures to review.

## Observed browser flow

Headless Chrome, 1440×900, `next dev`:

- Hub link opened `/sensory-cortex/luma`.
- Clicking the historical PC hotspot entered `?view=pc`.
- Exploded tab set `mode=exploded`.
- Selecting GPU set `part=gpu`.
- Return restored `?select=pc-exterior`.
- Deep link `?view=pc&part=gpu` opened the GPU panel.
- Escape cleared the part and left `?view=pc`.
- `prefers-reduced-motion: reduce` set `data-reduced-motion="true"`.
- `/photography`, `/rotation`, and `/perceptual-cortex` returned their existing titles and headings.
- Horizontal overflow was 0 at all three viewports.
- Camera signals was not visible.

## Measurements

Recorded in `measurements.json`. SwiftShader only.

| Viewport | Step | Frame time | Draw calls |
|---|---|---|---|
| 320×640 | room overview | 671.8 ms average over 12 frames | 94 |
| 320×640 | PC selected in room | 595.4 ms | 83 |
| 320×640 | returned to room | 681.7 ms | 83 |
| 390×844 | PC exterior | 155.9 ms | 47 |
| 390×844 | exploded | 135.2 ms | 48 |
| 390×844 | GPU selected | 244.8 ms | 44 |
| 320×640 | PC exterior | 101.3 ms | 47 |
| 320×640 | exploded | 82.9 ms | 48 |
| 320×640 | GPU selected | 180.2 ms | 44 |

Desktop 1440×900 frame time and draw calls: NOT MEASURED. After a 20 s dwell the room probe still read “Measuring frames…”, and the later desktop PC sample did not complete.

390×844 and 1440×900 room probes also often missed the 12-frame window during the first pass.
