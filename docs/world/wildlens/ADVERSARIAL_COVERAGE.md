# WildLens qualification matrix

WildLens recognizes registered island geometry. It does not classify photographs
of real wildlife. Only the production browser rows below establish that an
encounter works on the island. Never infer species acceptance from a mesh test.

| Risk | What must hold | Repeatable check |
| --- | --- | --- |
| Roster changes and habitat boundaries | Each installed ID qualifies only in its declared regions. Unregistered frogs, blue-yellow macaws and unknown IDs cannot earn discoveries. Hare credit cannot create archive evidence. | world-wildlens-adversarial, installed-roster and experience tests |
| Multiple subjects | Equal scores use stable instance IDs independent of input order. Larger centered subjects rank first. Repeat species collapse. | adversarial and contracts tests |
| Zoom and framing | 384 deterministic projections at four aspects exercise both sides of the 0.92 margin. A tiny subject requires zoom. Clip planes use forward depth. | adversarial test, seed 0x51d |
| Occlusion and stale geometry | Hidden parents, excluded layers, zero draw range, depth-only geometry, detached meshes, wrong instances and subjects behind the camera earn nothing. Other habitats still block sight. | adversarial and capture tests, WebGL JPEG pixel checks |
| Density | A crowded ray fails closed above 512 parts. More than 64 off-screen targets cannot starve a visible subject. | adversarial and capture tests |
| Shutter lifecycle | Parallel shutter returns busy. Abort, exit and reopen, command invalidation and lost eligibility reject pending results. Restore prior zoom. A transient empty canvas permits retry. A 720 × 1440 canvas produces a 640 × 1280 portrait. | wildlens-contracts/result.json, real WebGL with fixture geometry |
| Graphics failure | Explicit context loss rejects capture when the browser supports WEBGL_lose_context. Inspect the reported extension status. | wildlens-contracts/result.json |
| Persistence | Version migration preserves bytes and indexes. Concurrent writers cannot exceed limits. Duplicate, invalid and oversized writes leave previous data intact. Delete frees space. Clear, reopen and export preserve expected state. | wildlens-journal/result.json, real IndexedDB |
| Historical records | Unknown or misplaced sightings earn no guide, archive, regional or repeat credit. Original IDs and photo data remain exportable. Privacy-denied storage reports unavailable. | visitor journal and experience tests |
| Production entry | Homepage link opens /world. Entering without opt-in exposes no lens controls. The explicit opt-in route enables capture. | wildlens-canopy/opt-out.png and result.json |
| Production rainforest | Fast travel, aim, 4× zoom and keyboard shutter save sloth and scarlet macaw. Their journal comparisons decode with original confidence. The neighboring macaw stays unidentified. | wildlens-canopy JPEGs, journal and comparison screenshots |
| Production ridge | Desktop and touch layouts exercise zoom, capture, reload and deletion. Default view rejects distant rainforest IDs. Moving and aiming produce a pika JPEG. | wildlens-alpine and wildlens-island reports |
| Return to play | Check all activity and marine transitions, Grove return below 200 calls and isolated disc-golf exit below 100. | world-scenes/report.json and wildlens-budget/result.json |

## Reproduce

Run the following from the repository root with dependencies installed.

```sh
node --import tsx --test tests/world-wildlens-*.test.ts tests/wildlens-visitor-journal.test.ts tests/iland-animals.test.ts
npm run build
```

For Chromium, follow the Playwright setup in the WildLens Browser Contract
Fixtures, WildLens Alpine Pilot and iLand production scenes workflows. Set
PLAYWRIGHT_MODULE_ROOT to the Playwright package directory. Run
`node scripts/playtest-wildlens-contracts.mjs` for isolated browser checks.
Start the built site and run the production workflow scripts with WORLD_BASE_URL
pointing to that server. Keep artifacts out of Git. For a new subject, add an
authored target, region mapping and evidence status, then capture the actual
island subject and a plausible neighboring negative at known camera poses.

## Remaining checks

Test native iOS and Android touch, interrupted gestures, orientation changes
during a save, device thermal limits, restored GPU contexts, browser eviction
and actual disk exhaustion separately. Command invalidation during encoding
is a controlled fixture, not a timed fast-travel UI race. A blocked storage
getter simulates privacy restrictions. Exact coplanar depth ties, shader
discard, transparency and partially visible silhouettes require visual review.
Sea lions, eagle rays and snowshoe hares still need production positive JPEG
qualification in this matrix. Review the dive foreground boulder on hardware.
