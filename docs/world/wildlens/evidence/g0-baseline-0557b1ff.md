# G0 baseline — corrected visitor experience

Integration baseline SHA: `0557b1ff0d4ac2880632ba8714cda9f13993c493`  
Parent renderer foundation: `89abda901df6d4c7938d1d9c115ac1c4b1d7f1d7` (#242)  
Verdict: qualified as the WildLens integration base. No reproduced functional defect in the inspected artifacts. Not a production promotion.

## CI on exact head 0557b1ff (refreshed 2026-12-06)

Nine pull_request workflows completed success. Artifact `tested-sha.txt` values that were opened match this SHA.

| Workflow | Run | Result |
|---|---|---|
| Website CI | [47699928616](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928616) | success |
| WildLens Alpine Pilot Browser Gate | [47699928593](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928593) | success |
| WildLens Browser Contract Fixtures | [47699928652](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928652) | success |
| iLand Complete Activity & Cairn Browser Gate | [47699928673](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928673) | success |
| iLand Master-Port Browser Evidence | [47699928734](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928734) | success |
| iLand Orientation-Aware Gallery Browser Gate | [47699928665](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928665) | success |
| World Master-Port Integration Gate | [47699928735](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928735) | success |
| Arcade Cavern Artwork Review | [47699928702](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928702) | success |
| FRONTIER Sensor QC Gate | [47699928577](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928577) | success |

#242 at `89abda90` remains 11/11 success, including iLand Mobile Touch Snorkeling Qualification (47558899269) and iLand South Shore Snorkeling Browser Gate (47558899318). Those two workflows did not run on #243 because their path filters do not include the visitor-experience files, and `git diff 89abda90 0557b1ff` does not touch snorkeling, south-coast ecology, renderer, or sports modules. They are unchanged relative to the verified foundation, not re-executed on this head.

## Images opened (not badge-only)

Alpine pilot artifact [16008976340](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928593/artifacts/16008976340):

- `wildlens-island/island-pika.jpg` — stylized pika on granite, nonblank. Copy: `g0-island-pika-0557b1ff.jpg` (15,089 bytes, the committed JPEG).
- `island-viewfinder.png` — camera active at 4.0× with the pika in frame and the acknowledgement “Camera active. Walking and swimming controls remain available.”
- `island-discovery.png` — saved photograph decoded in the panel, labeled American pika, compare control present.
- `island-comparison.png` — island JPEG beside the published owner thumbnail; text “Archive identification: confident”; scientific name Ochotona princeps.
- `island-expeditions.png` — journal shows 1 photograph, Granite ridge, same comparison.
- `capture-1280.png` and `capture-390.png` — desktop and 390px camera saves with “No verified animal in frame” (empty alpine frame, not a species credit).

Contract artifact [16008857806](https://github.com/sidhulyalkar/sids-neural-net/actions/runs/47699928652/artifacts/16008857806): positive pika id, occlusion fixture, activation/cancel/zoom restore/context loss, IndexedDB v1 migration, atomic capacity, duplicate rejection, deletion, byte limits, migrated indexes.

Activity artifact skim `qa.json`: north shore, lip air, skate transition, rainforest transfer; errors empty; start draw calls 93. Opened `01-north-shore.png` (beach, skimboards, sports menu). Aerial `desktop-keyboard-left-180.png`: ski mode, “180° · clean landing”. Gallery `desktop-03-gallery-return-to-sea.png`: dive controls and underwater return to the wild coast; trace `passed: true`, arrival draw calls 69.

## Machine-readable island budget (software WebGL)

Source: `wildlens-island/result.json`. Method: Playwright Chromium headless with `--enable-unsafe-swiftshader`, viewport 1000×760, `world-render-audit=1`. `frameP95` is the page’s CPU frame-sample window in milliseconds, not a native GPU frame time and not an FPS claim.

| Sample | Draw calls (`data-draw-calls`) | Render-audit calls | Triangles | frameP95 ms |
|---|---:|---:|---:|---:|
| Camera on, granite arrival | 44 | 44 | 129,452 | 433.30 |
| After walk | 34 | 30 | 127,407 | 650.00 |
| Aimed at pika, 4× | 38 | 38 | 127,983 | 483.30 |
| Camera restored | 97 | 90 | 164,950 | 966.60 |

Hard gates observed in this scenario: draw calls under 100; triangles well under 320,000 (triangle count is not the habitat-vertex counter in `tests/world-habitats.test.ts`). Capture JPEG 15,089 bytes, 750×570, `image/jpeg`, region `mountain`, ids `["american-pika"]`. One recognized id (limit 64).

## Checks confirmed from those artifacts

Actual-island positive pika; camera activation and restoration (`wildlensActive` true then false, aquatic stays land); desktop move and aim; mobile 390 camera save, zoom, reopen, deletion; image decode in the island script; IndexedDB migration and concurrency in the journal and contract fixtures; archive comparison with the published thumbnail and confident identification; expedition progress and deletion back to 0 photographs / First encounter 0. Skiing, skimboarding, skate transition, gallery, arcade review, master-port, and FRONTIER workflows succeeded. Snorkeling gates were not re-run; see above.

## Not claimed

No native-device FPS. No visual acceptance of animals beyond the existing pika capture. Hare positive capture is G3’s lane. Preview for this SHA was READY at inspection: https://sids-neural-qzrxfb7fr-sidsoccer21-6129s-projects.vercel.app (deployment `dpl_EH6vanX73PMi5VT9byhV9EhFjK1S`, not production).
