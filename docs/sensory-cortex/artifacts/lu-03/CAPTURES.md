# LU-03 captures

SHA for the labeled screenshots: `1be8b4e44601f21ef547390ef4f6733d3df2b135`

Browser: Chrome/157.0.8103.50, HeadlessChrome, SwiftShader/ANGLE. These are software-WebGL captures, not a discrete GPU measurement.

Each filename includes the step, viewport, browser, and short SHA. A label bar in the image repeats viewport, browser, and the full SHA. Each capture scrolls the live canvas into view before the screenshot. Mobile component-doc captures keep the canvas and the documentation sheet in the same frame.

## Steps

At 1440×900, 390×844, and 320×640:

- `room-overview-*-chrome157-1be8b4e4.png`
- `pc-selected-room-*-chrome157-1be8b4e4.png`
- `pc-exterior-*-chrome157-1be8b4e4.png`
- `exploded-*-chrome157-1be8b4e4.png`
- `component-doc-*-chrome157-1be8b4e4.png`
- `pc-rear-*-chrome157-1be8b4e4.png`
- `returned-room-*-chrome157-1be8b4e4.png`

Contact sheet: `contact-sheet-1440-chrome157-1be8b4e4.png`

The contact sheet fits each full capture into its cell. The individual files are the captures to review.

The PC header is one row: Back to room, Exterior, Cutaway, Exploded, Back / cable management, RGB, Daylight, and Pause lights. Exterior and cutaway show the glowing Lian Li Strimer-family cables. Exploded frames hide labels until a part is selected or hovered. The GPU documentation capture uses a side panel on desktop and a bottom sheet with a drag handle on 390 and 320. The rear captures show the illustrative cable-management tray and the note `Illustrative routing, pending owner photos`.

These captures ran against `next dev`, so the frame-time readout is visible. Production visitors do not see that readout unless `capture=1` is set.

Camera signals, the Next badge, and the site `Return home` control were not visible in these captures. Horizontal overflow was 0 at all three viewports.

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
- Camera signals and the home link were not visible.

## Measurements

Recorded in `measurements.json`. SwiftShader only. Probe values below were read at capture time.

| Viewport | Step | Frame time | Draw calls |
|---|---|---|---|
| 390×844 | PC exterior | 45.34 ms | 47 |
| 390×844 | exploded | 58.96 ms | 48 |
| 390×844 | GPU selected | 89.22 ms | 44 |
| 390×844 | rear | 89.50 ms | 56 |
| 320×640 | PC exterior | 44.77 ms | 47 |
| 320×640 | exploded | 48.95 ms | 48 |
| 320×640 | GPU selected | 47.32 ms | 44 |
| 320×640 | rear | 58.91 ms | 56 |

Desktop 1440×900 frame time and draw calls: NOT MEASURED. The PC probe was still null at capture time. Some screenshot overlays show a completed SwiftShader sample; those overlays are not the probe values.

390×844 and 320×640 room-overview and PC-selected probes recorded room samples with draw-call counts of 1, 108, or 63. Those room samples are not a PC scene total.
