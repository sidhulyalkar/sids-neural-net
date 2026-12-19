# WildLens development ledger

Compact shared state. One writer for `components/world/worldRenderer.ts`, the installed capture roster, the pilot catalog, and the sanitized evidence manifest. Do not merge to master from this ledger.

| Task | Owner | Base SHA | Reserved files | Status | Deps | Commit | Evidence | Blocker | Next |
|---|---|---|---|---|---|---|---|---|---|
| G0 | Lead/integration | `0557b1ff0d4ac2880632ba8714cda9f13993c493` | ledger and `docs/world/wildlens/evidence/g0-*` only | qualified | #242 `89abda901df6d4c7938d1d9c115ac1c4b1d7f1d7` | this commit | `evidence/g0-baseline-0557b1ff.md`; CI runs 47699928577–47699928735; opened alpine, skim, aerial, and gallery images | none for baseline choice | G1 sea lion registration on this SHA |
| G1 | Lead/integration (only renderer/roster writer) | `0557b1ff` | `worldRenderer.ts`, `worldSouthCoastalEcology.ts`, `lib/world/wildlens/pilotCatalog.ts`, `lib/world/wildlens/captureRoster.ts`, evidence manifest consumers, sea-lion tests and playtest | not started | G0 | | | | Register existing southeast-kelp sea lions only |
| G2 | Raptor engineer | must not use this branch’s renderer | additive eagle files only; do not edit `worldRenderer.ts`, roster, catalog, manifest, or south-coast ecology | no bald-eagle branch on origin at G0 refresh (`feat/eagle-ray-passage-v1` is the ray passage, not this task) | independent of G1 until integration | | | | Return seven renders and a proposed patch; lead integrates after qualification |
| G3 | QA/UI | #243 head | no renderer edits | parallel; hare positive is theirs | G0 | | | | Do not duplicate hare or camera-chrome audit here |

## G0 decision

Corrected #243 is the integration baseline. Nine of nine triggered workflows succeeded. Two snorkeling workflows stayed on the #242 result because those paths were not in the #243 diff. Histories were not merged. Sensory Cortex, concert, and ski-cinema branches were not pulled.

## G2 integration notes

When a qualified eagle branch exists, integrate one milestone: disjoint diff, no edits to south-coast batches, capture targets added only for the new rig’s own meshes, catalog row separate from `california-sea-lion`, and a fresh draw-call measurement in the qualified scenario. Do not treat `feat/eagle-ray-passage-v1` as the raptor reference.

## 2026-12-08 integration reset
- #252 Visual Cortex / WildLens links and #253 arcade posters integrated; #254 camera HUD 9731700f all seven triggered workflows passed. Current source, not PR description, was authoritative: alpine-only renderer, eagle ray incorrectly advertised, no sea-lion targets.
- G1 draft integration: add explicit three existing sea-lion instance targets keyed by authored patch and local index, no new geometry or draws; shared installed roster drives renderer, UI, journal, server manifest and site link flags. South-channel shutter region aligned to HUD. Photo confidence copied from source separately from group/taxon relation; sloth likely/group preserved. Runtime registration is not underwater acceptance. Fresh tests and actual sea-lion capture outstanding.
- G2 raptor and G4 newt deferred behind user-prioritized rainforest sloth/macaw; Astra owns anatomy, eye rig, geometry split and capture parts. Read CAMERA_HUD_AND_RAINFOREST_HANDOFF.md. Reserve worldHabitats and new animal geometry/animation modules; coordinator integrates registry changes. Do not mark any proposed animals installed until exact targets exist.
- #251 visual release owner approval and ski media release checks separate; no production merge. Luma/Sensory Cortex branches remain independent. See INTEGRATION_REGISTER_20261208.md.

## 2026-12-08 independent qualification and camera controls
- #255 9596f799: 10/11 completed workflows successful. Dedicated WildLens pilot 48150980922, browser contracts 48150980882, South Shore 48150980895 and mobile snorkeling 48150980913 passed. Website CI 48150980955 failed at photography-archive media lifecycle (job 147777902511), two /travel WebGL creation errors. Earlier steps including unit tests/build passed. This does not establish a positive sea-lion capture.
- Corrective commit: explicit software WebGL flags for archive audit; require actual renderer creation marker (not canvas existence), travel globe error boundary with usable list, forced no-WebGL fallback browser case. No errors suppressed; fresh execution pending. Camera composition grid can be toggled with G or accessible button, no capture/renderer changes. Existing moving-camera browser scenario asserts toggle and keeps positive pika capture. Native device and new exact-head CI pending.
- Astra lane remains untouched. Marine actual-island qualification still outstanding; see evidence/SEA_LION_ACCEPTANCE_PROTOCOL.md.

- Added controlled actual habitat-owner sea lion geometry qualification: three authored instance identities at two animation times, opaque foreground occlusion, hidden parent, offscreen and visible harbor-seal negative. Tests are added, not locally executed. Isolated geometry/raycast test is not a genuine underwater island capture and does not replace that acceptance gate.

## 2026-12-09 qualification follow-up
- #255 3722526a: 10/11 workflows passed, including expanded marine owner geometry tests (WildLens pilot 48161634411), actual moving pika, composition grid and snorkeling. Website CI 48161634624 job 147815556577 reached forced no-WebGL fallback test and timed out waiting for fallback; normal desktop/mobile renderer checks completed. Add explicit WebGL2 capability check before mounting the async R3F canvas, release temporary probe context, retain boundary for synchronous rendering errors, require no canvas in negative scenario. No suppression of errors; fresh CI required. Actual underwater island recognition remains unqualified.
- #256 377ff040 is a sibling of #254/#255, with 89 changed paths relative to #253, overlapping only WorldHome.tsx and worldRenderer.ts. Its Website CI repeats the old /travel WebGL error and Complete Activity gate 48402199649 reports 103 draws (limit <100). Do not merge as qualified. Prepare separate scoped integration and preserve budget gate; cliff/bunker and arcade content remain separate until qualified.

## December 9 marine expansion
- Integrated #257 fc42e8f4: 9/11 workflows success, 1 failed bunker ascent, 1 cancelled Master-Port. Website CI green; qualified activity render audit 99 draws (previous 103). Added progress-aware ascent/descent test, not a production behavior change.
- Southern Eagle Ray Passage now exposes eight individual authored body targets plus every active fever body (96 desktop/72 narrow-screen), stable per-instance IDs; body-only, no new meshes or draws. Manta, stingrays, tails and coastal manta assets excluded. Conservative wing bounds expanded .19 local units. Installed roster, archive reverse links, group-level marine evidence and visitor systems now agree. Added geometry ownership, stable transform and controlled recognition tests, fresh execution pending. Actual underwater positive and negative island captures still required; no claim of completed acceptance.
