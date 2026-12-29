# Sea lion actual-island acceptance protocol (pending execution)
Candidate: bfbcfa4bb77e095558db738d0b25893dc9bd3679 and descendants retaining the same registration. This is a test protocol, not a result. Use the verified latest preview or local production build; record full SHA and browser/device, DPR, viewport, software/native GPU.

## 1. Positive actual encounter
- Open /world?wildlens=1&world-render-audit=1; enter world; navigation menu -> South shore. Existing scripts/playtest-south-shore.mjs verifies arrival at surface, region south-shore, zone south-channel and ordinary V dive.
- Dive with V before opening camera. Existing southeast-kelp population includes two sea lions in waterfall-kelp-garden and one in octopus-boulder-nook. Use authored points from SOUTH_HABITATS/southHabitatPoint; do not teleport, change scene geometry, inject captures or override recognition. Normal WASD/swim and aim controls only. At a reachable clear sightline, photograph actual visible sea lion. If not reachable, record navigation/visibility blocker instead of forcing success.
- Confirm committed journal record contains sea-lion and region south-shore, JPEG decodes, max edge 1280, <=2 MiB, actual visible subject, owner reference /photography/wild#california-sea-lion displays and decodes. Compare source photo confidence sure and taxon relationship. Save screenshots of viewfinder, photograph, comparison and journal. Verify no page errors.
- Close lens, confirm diver remains in correct aquatic mode and normal swimming resumes; reopen journal and reload to prove retained capture. Delete capture to prove expedition reversal.
## 2. Negative cases
Photograph visible harbor seal alone and otter alone, sea lion outside frame, behind opaque rock, hidden habitat, and empty water. No sea-lion credit. A transparent water surface may complicate ray occlusion; measure actual camera/material path, never blanket-ignore arbitrary transparent meshes. Record any false negatives and preserve existing occlusion fixtures.
## 3. Budget and lifecycle
Compare same scene/route with #254. Registration adds metadata only, no extra meshes, draw calls or geometry. Record actual render audit metrics, frame p50/p95 and shutter visibility latency separately. No per-frame readback; resource cleanup and hidden/reduced-motion behavior intact. Existing south shore and touch browser tests and sports gates must pass. If positive or negative test fails, leave draft blocked. 
## 4. Evidence
Record exact commit, test script or precise manual steps, screenshot and capture artifact paths, results, remaining defects. Do not label protocol as passed until performed. Use a disposable browser profile; no private visitor data. 
