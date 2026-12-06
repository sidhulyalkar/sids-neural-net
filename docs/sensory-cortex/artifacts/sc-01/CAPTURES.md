# SC-01 visual captures

Hub implementation commit: `b6421af29343e85322b4e5dc42091bd378b2681c`
Browser: Google Chrome 157.0.8103.50, headless, on this VM.
Viewports: 1280×800 and 320×720. Device scale factor 1.
Page served by `next dev` on port 3456 from that working tree.

Filenames use viewport, browser, and the hub commit SHA.

## Hub

| File | What was on screen |
|---|---|
| `hub-desktop-1280x800-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | First screen. Title, insight, metaphor, and all four pathway cards. |
| `hub-desktop-1280x800-luma-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Luma entry, scrolled to the flagship section. |
| `hub-desktop-1280x800-unresolved-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Device ledger and the unresolved list. |
| `hub-desktop-1280x800-reduced-motion-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Same hub with `prefers-reduced-motion: reduce`. |
| `hub-desktop-1280x800-full-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Full page. |
| `hub-desktop-1280x800-focus-photography-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Keyboard focus on `/photography`. |
| `hub-desktop-1280x800-focus-rotation-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Keyboard focus on `/rotation`. |
| `hub-desktop-1280x800-focus-luma-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Keyboard focus on `/sensory-cortex/luma`. |
| `hub-desktop-1280x800-focus-perceptual-cortex-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Keyboard focus on `/perceptual-cortex`. |
| `hub-mobile-320x720-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | 320px first screen. |
| `hub-mobile-320x720-luma-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | 320px Luma entry. |
| `hub-mobile-320x720-unresolved-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | 320px unresolved list. |
| `hub-mobile-320x720-full-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | 320px full page. |

Measured on the hub at both widths: `documentElement.scrollWidth === clientWidth`. No page-level horizontal overflow.

Tab order reached `/photography`, `/rotation`, `/sensory-cortex/luma`, and `/perceptual-cortex` at both widths. Each focused link was an anchor with a 2px solid outline, `rgb(102, 227, 255)`.

Reduced motion did not remove hub content. The page has no camera and no animated lighting. The check is recorded in the scope copy and in `tests/sensory-cortex-sc-01.test.ts`.

## Preserved routes

| File | Observation |
|---|---|
| `rotation-desktop-1280x800-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | `/rotation` rendered the heading "Sid's Rotation" and the track gallery. |
| `rotation-mobile-320x720-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Same route at 320px. Page scroll width matched the viewport. A theme label inside the control is clipped by that control; that page was not edited. |
| `photography-desktop-1280x800-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Unmodified capture. The h1 text "visual cortex" was in the DOM and hit-testable, but its `header` ancestor stayed at opacity 0. |
| `photography-mobile-320x720-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Same unmodified capture at 320px. |
| `photography-desktop-1280x800-opacity-revealed-chromium-b6421af29343e85322b4e5dc42091bd378b2681c.png` | Diagnostic only. After setting that header's opacity to 1 in the page, the existing Visual Cortex archive was visible. No photography source was edited. |

`prefers-reduced-motion` was false during the photography check. The header opacity was still 0 after a further 3 seconds. `ComicSectionLayout` starts that header at opacity 0. This session's headless Chrome did not advance that entrance. That file is outside SC-01.
