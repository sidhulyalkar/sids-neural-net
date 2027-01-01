# Independent camera and locker checks

Baseline 8e6835b7a9f551de9f4ae6c5257a35e75ea63852. Run npm run build and start Next in production mode. Set WORLD_BASE_URL to the origin, PLAYWRIGHT_MODULE_ROOT to the directory containing node_modules/playwright, and WORLD_BROWSER_EXECUTABLE for an external Chromium.

- Run `node scripts/playtest-wildlens-wetland.mjs` for lagoon, canyon and the reverse-facing egret control.
- Run `node scripts/playtest-wildlens-wetland.mjs --rotation` with a separate WORLD_AUDIT_DIR for the default Fern Falls sequence. The test watches visitor IDs on the audit canvas, aims with pointer events, and uses the visible shutter. No time, position, deck, visibility, capture or journal state is injected. The 30-second slots require 600 frames minimum. Slot 7 is bullfrog and slot 10 is newt, after 180 and 270 eligible simulation seconds. Composition suspends the slot clock. A slow software renderer can hit the existing Playwright page timeout before the next visitor. Treat incomplete runs as unqualified.
- Inspect result.json, the actual JPEG files and the review screenshots together. The expected archive relationship for newt is group, for bullfrog likely. The test checks the archive URL. The field encounter and roster unit tests cover confidence.

## Arcade evidence

The tested-sha files in artifacts 18273024722 (run 52829229587, bcaad35a3ea74a68c4cb611f14ec2bdb5b301b15) and 18279987531 (run 52841558723, baseline) match the two exact heads. Both locker-room-04-at-exhibit screenshots show the Skiing prompt and camera disabled. In the failed run the avatar is farther from the lockers. Listening Room completed including return to surface. The trace has no page errors and includes 1 FPS samples. Job 163576241562 timed out on the heading after prompt click returned, line 176. There is no post-click screenshot or selected-panel trace. These observations rule out a missing room or missing initial prompt. They do not establish which panel opened or whether rendering was late.

The two heads have identical bunker script, UI, layout and locker data. The added field visitor is gated off in bunkers. The script accepts a failed walkTo on attempt four if a prompt is briefly visible. Gaze can select a locker up to 3 units from its view, while nearest fallback requires less than 1.15. A screenshot separates the discovery assertion from the click. For the next targeted run record the player-to-view distance, discovery and clicked button text at click dispatch, then URL panel, dialog heading and screenshot on failure. Require a settled approach before clicking if drift is observed. Preserve the 10-second heading assertion and both camera lockout checks.

## Local evidence

The two telemetry records here are from the baseline. The original image evidence remains in local review commit `923bd139be35f38d62617099b7b0a4043c7668f3`. The integrated test now derives Fern Falls positions from the runtime anchors, including the pool lip. Recheck the snowy egret after its neck and terrain changes and the octopus after slope alignment. Neither baseline result qualifies a newer build.

Production Next build, external Chromium with software WebGL, 860 × 660. All 87 tests in world-field-encounters and cliff-bunkers passed. The direct route `/world?bunker=locker-room&wildlens=1&panel=locker:skiing` showed the heading within 10 seconds, although a subsequent screenshot timed out at 30 seconds. This isolates panel rendering only. I did not replay the entire hosted walk.

| View | Actual JPEG | Calls | Triangles | Result |
| --- | --- | ---: | ---: | --- |
| Moss Canyon, diving | Octopus | 19 | 161239 | Correct caption and archive ID. At 4× the arms clip at the edges. |
| Wild Coast, land | Snowy egret | 46 | 311800 | Correct caption and archive ID. Archive confidence remains likely. |
| Lagoon reef, land | Blocked view | 33 | 167960 | Foreground fills the frame. Correctly no caption identifying an animal or archive link. This does not qualify the crab. |
| Fern Falls, facing away | Empty view | 41 | 137188 | No species or archive link while the great egret was active. |

The first lagoon probe expected the crab and failed that expectation. The default regression now treats this exact obstructed sightline as a negative control. Reinspect the JPEG if the site or landing changes. The original JSON retains the positive-probe failure. JSON records omit the long renderAuditGroups list. Run with `--coast` for the snowy egret and its opposite view.

The unaccelerated rotation timed out before slot 2 at 180 seconds wall time on software WebGL. No later slot is qualified here. In particular bullfrog, newt, mallard on both sides, the ray from above, and a clear small-subject view need fresh browser evidence. All field additions except black bear, common raven, great egret (previous work), octopus and snowy egret remain unqualified for positive browser capture in this review. These are capture checks only. The JPEGs still show stylized geometry and do not demonstrate realistic anatomy.

Reopened journal shows the two unidentified views and the octopus. All three images decoded after reload. [Probe record](camera-8e6835b/openers.json) preserves the failed crab expectation. The adjusted negative expectation has not had a second live run.

[Wild Coast run](camera-8e6835b/coast.json) passed both shots and the journal reload. The opposite view remained unidentified with 36 calls and 157967 triangles. These call counts are sampled audit readings, not a full scene budget sweep or a device frame rate qualification.
