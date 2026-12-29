# Qualifying iLand changes

Use the iLand production scenes workflow on a pull request or by manual dispatch.
It builds the checked-out tree with classic skiing and starts Next on loopback.
The existing activity, scooter, jet ski and touch workflows provide longer runs.

For local reproduction use Node 24, npm ci, npm run build and npm start.
Point PLAYWRIGHT_MODULE_ROOT at an installed Playwright package directory and
optionally set WORLD_BROWSER_EXECUTABLE to a compatible Chromium binary.
WORLD_BASE_URL is the origin only, defaulting to http://127.0.0.1:3000.

Run these scripts separately with Node so a failed scene can be isolated.

- scripts/playtest-world-scenes.mjs exercises keyboard access, focus, region
  changes, every ACTIVITIES item, a shoreline jump, dive and return.
- scripts/playtest-wildlens-budget.mjs checks the post-disc-golf exit pose.
- scripts/playtest-wildlens-island.mjs covers framing, capture and journal UI.
- scripts/playtest-wildlens-journal.mjs exercises IndexedDB in a clean browser.

## Adding coverage

Pair each new destination with a deterministic geography or physics case in
tests/world-*.test.ts and a visit plus scene in the browser script. Use the
accessible label and an independent expected region or state. Wait for an
actual rendered transition and verify cleanup after leaving. New core activity
names and IDs come from ACTIVITIES. Add explicit cases for equipment and
special controls that are outside this list.

Inspect artifacts/world-scenes/report.json and the ridge, basin, surf and
dive captures together. Tree count alone cannot prove placement. Review the
crest for intersecting snow sheets and the basin for trees above the granite
boundary. The basin-swim tests check elevation, substrate and terrain topology.
Draw counts are sampled per rendered frame. Keep diving and post-disc exit
below 100. The measured ridge, skate, bike and ski counts were 158, 172, 186
and 170 on software WebGL. Use a provisional ceiling of 210 exclusive for
mountain views, 200 at the grove return (179 measured) and 140 for other
surface views. Entry and deep dive are recorded separately. The deep dive
checks that dry cliff scenery is excluded and resurfacing restores it. These detect growth from the measured
baseline and do not certify that mountain performance is acceptable.
Frame times on software WebGL help diagnose timeouts and cannot certify device FPS.
