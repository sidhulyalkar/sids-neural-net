# 01 | Checkpoint and remaining work
## Independently verified lineage
| PR | Exact checkpoint | Result at review |
|---|---|---|
| #237 | 0941381adce60bd88de7d2470c8b30ca5cc7f94b | 9/9 workflow success, consolidated island/travel |
| #238 | b07fc9d4bdc3215ccc9c19e19bd46613a1d066e4 | 4/4, 72-entry editorial encounter plan and structural review tooling |
| #239 | 39b0a0f0d358d42d79cbad6457532586c9611238 | 7/8, Website CI cancelled |
| #240 | 83becc8ecb3ce5a708c42f121760a44b6b52363f | 4/4, real WebGL fixture |
| #241 | 7f0449859bfa7d726b4db32d7c7e18ce91178433 | 4/4, real IndexedDB fixture |
| #242 | 89abda901df6d4c7938d1d9c115ac1c4b1d7f1d7 | 11/11 exact-head success |
| #243 | 81910bf9f86157282a46de0754d81ba5eddfaaa1 | 4/9 success; 5 workflows stopped at lint |
| #243 correction | 0557b1ff0d4ac2880632ba8714cda9f13993c493 | One JSX apostrophe escaped; rerun required |

#242 is the last fully verified renderer foundation. #243 is the newest visitor feature lane, stacked directly on #242. The 5 failures at 81910bf9 were lint-stage failures; confirmed dedicated pilot log job 145935315341: WildLensEvidencePanel.tsx 35:103 react/no-unescaped-entities. Do not equate the targeted fix with full CI success. Refresh exact-head results before choosing integration base. If corrected #243 is not green, repair scoped UI/CI issue or work from #242 and port only approved delta later. #244 Sensory Cortex/Luma, separate travel/concert and ski cinema branches are out of scope; no blind merge.

## Verified and reported
- #242 moving camera, acknowledgement, isolated keyboard/touch input, walking/swimming-compatible lens, reversible view, 1–4 zoom. Actual island browser test requires American pika recognition. Workflow 47558899319 passed; artifact 15949087349, not personally visually inspected by this reviewer. Real contract fixtures 47558899275 passed.
- Pika reference: 2,180 triangles, 6,540 nonindexed vertices, two relative position morphs (breathing/head), no extra draws; <=24 Hz near cadence, hidden/distant freeze and reduced-motion neutral. Enlarged stylized animal, no hopping, not a generic mammal rig. See PIKA_REFERENCE.md. Astra reported 50 focused tests before final gates; exact-head 11/11 workflows independently verified.
- Earlier ~125 to 9 ms visibility figure was Astra-reported, not a reproduced physical-device benchmark. Never claim physical GPU or FPS gains from that number.
- #243 comparison, local image URL cleanup, server-projected evidence, journal expeditions, field guide and browser extensions exist in source. New feature acceptance remains unverified until corrected head passes. Four expeditions derive from registered species and retained captures; no new DB. 
- Inventory: 72 archive entries, 80 references, 79 unique photographs. Editorial placement coverage 72/72. Active installed camera targets are 3 pika and 3 hare instances, two world animal IDs, only pika has owner photo match. Pika actual-island positive proven by CI; hare positive not yet established. All other proposed entries remain unqualified.

## Priorities and completion order
P0: verify corrected #243, maintain #242 baseline, inspect actual screenshots and benchmark artifacts, document shortcomings. P1: qualify existing sea lion registration (smallest runtime expansion); develop reusable raptor reference in independent branch, then integrate only when qualified. P2: newt reference, inspect rainforest geometry identity, hare positive capture, compact HUD and natural history. P3: derive avian/mammal/reptile/marine families, populate encounter plan, visual review per animal, publish approved preview. Complete one usable end-to-end habitat at a time. These priorities are proposed engineering choices; coordinator may reorder based on current evidence.

## Immediate preview
Last verified ready #242 preview:
https://sids-neural-2qld38cst-sidsoccer21-6129s-projects.vercel.app/world?wildlens=1
Do not assume newer Vercel deployment is READY; query by exact SHA and inspect environment. #243 preview from 81910bf9 is superseded by correction. Protected preview may require owner sign-in.
