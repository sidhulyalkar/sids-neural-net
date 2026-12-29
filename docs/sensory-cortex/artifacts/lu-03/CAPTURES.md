# LU-03 captures

SHA for the latest cutaway and component-doc screenshots: `1f3bca9a4f47a00dde7364d5d66ec7c77e0e30a8`

Earlier exterior, rear, and contact-sheet captures remain labeled `fb9f799a`.

Browser: Chrome/157.0.8103.50, HeadlessChrome, SwiftShader/ANGLE. These are software-WebGL captures, not a discrete GPU measurement.

Each filename includes the step, viewport, browser, and short SHA. A label bar in the image repeats viewport, browser, the full SHA, and `capture=1`. Captures ran against `next start`. `capture=1` hides the frame-time readout. Each full-page capture includes the page header and the view switcher.

## Steps

At 1440×900, 390×844, and 320×640, the latest recapture is:

- `pc-cutaway-*-chrome157-1f3bca9a.png` and `pc-cutaway-*-exhibit-chrome157-1f3bca9a.png`
- `component-doc-*-chrome157-1f3bca9a.png` and `component-doc-*-exhibit-chrome157-1f3bca9a.png`, with the Lian Li cable selected

The earlier full set remains:

- `pc-exterior-*-chrome157-fb9f799a.png`
- `pc-cutaway-*-chrome157-fb9f799a.png`
- `pc-rear-*-chrome157-fb9f799a.png`
- `component-doc-*-chrome157-fb9f799a.png` with the Lian Li cable selected

Contact sheet: `contact-sheet-1440-chrome157-fb9f799a.png`

The contact sheet fits each full capture into its cell. The individual files are the captures to review.

The PC header is one row: Back to room, Exterior, Cutaway, Exploded, Back / cable management, RGB, Daylight, and Pause lights. Exterior and cutaway show the Lian Li Strimer-family ribbons. The rear captures show the illustrative cable-management tray and the note `Illustrative routing, pending owner photos`.

Earlier room, exploded, and return captures remain labeled `1be8b4e4`. Those earlier files were taken against `next dev`.

Camera signals, the Next badge, and the site `Return home` control were not visible in the new captures. Horizontal overflow was 0 at all three viewports. The frame-time readout was hidden.

## Observed browser flow

Headless Chrome 157, 1440×900, `next start`, after waiting for Luma hydration:

- Hub link opened `/sensory-cortex/luma`.
- Clicking the historical PC hotspot entered `?view=pc`.
- Exploded tab set `mode=exploded`.
- Selecting GPU set `part=gpu` and opened the GPU panel.
- Return restored `?select=pc-exterior`.
- Deep link `?view=pc&part=gpu` opened the GPU panel.
- Escape cleared the part and left `?view=pc`.
- `prefers-reduced-motion: reduce` set `data-reduced-motion="true"`.
- `/photography`, `/rotation`, and `/perceptual-cortex` returned their existing titles and headings.
- With `capture=1`, the frame-time readout, camera signals, and the home link were not visible. Horizontal overflow was 0.

## Measurements

Recorded in `measurements.json`. SwiftShader only. This recapture did not record frame times.

| Viewport | Rear tray fill |
|---|---|
| 1440×900 | about 71% of canvas width and 71% of canvas height |
| 390×844 | about 74% of canvas width and 47% of canvas height |
| 320×640 | about 74% of canvas width and 50% of canvas height |

On the portrait canvases the tray is wider than it is tall relative to the canvas, so width is the limiting dimension. The whole tray stays in frame.

Desktop 1440×900 frame time and draw calls: NOT MEASURED.
