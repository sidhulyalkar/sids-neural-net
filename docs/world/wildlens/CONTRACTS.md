# WildLens v1 integration contract
Status: candidate for coordinator review, not previously agreed or production-qualified.
Integration branch: rc/wildlens-contract-integration-20261203; base PR #232 at c8eb447a429c45bb05730704bbde9ec3fd92baee.
The executable boundary is lib/world/wildlens/contracts.ts.

## Identity and evidence
Use explicit stable world species IDs and separate instance IDs from authored registries. Never infer identity from mesh names or the nearest animal. Archive photo IDs and marine group IDs are separate namespaces. Match explicitly; preserve sure/likely/group identification and distinguish marine group association from a species match. Virtual-only animals remain collectible and show no fabricated evidence. Region IDs come from lib/world/model.ts; habitat suggestions do not establish world placement. Catalog and registry must be reviewed before use.

## Camera and capture
WorldHome owns mode and UI state; WorldScene exposes the renderer-owned WildLensPort. enter/exit are idempotent, restore prior camera/input state, and exclude active incompatible sports, other dialogs and teardown. Clamp zoom 1–4. A single capture is in flight. Abort and context loss resolve typed failures; no stale result is committed after exit. Capture on explicit shutter only. Use actual visible instances in the same frame as the image; require frustum, framing and occlusion checks, not proximity alone. If visibility cannot be established, omit the observation. Deduplicate known species IDs, up to 64. Empty captures may be saved without discovery credit. Blob is JPEG/PNG/WebP, maximum 2 MiB; encoding and readback are on demand, never normal-frame work. Capture ID is unique per shutter, time epoch ms, region authoritative at shutter. No coordinates, audio or device camera. No global preserveDrawingBuffer. Restore render target, viewport, camera, scissor, and dispose temporary resources even on error.

## Journal
WildLensCapture is structurally compatible with the provisional JournalCapture. Adapt only at boundary. Save after explicit shutter; report success only on committed transaction. Limits 200 records and 32 MiB image payload, no auto-eviction; report quota and allow explicit deletion/export. Repeat captures use unique IDs. Global progress counts distinct catalog IDs in retained captures; regional progress counts only catalog species captured in their cataloged region. Unknown IDs do not earn credit. Local only, no uploads, tracking or external requests.

## UI and archive
Camera and journal controls must work on keyboard and touch; native dialogs own focus, Escape restores the invoking control, prevent game shortcuts from leaking into modal/slider, reduced motion respected. Comparison uses verified local public links; no match is explicit. Archive must be derived deterministically from source and verify route anchors and assets. Do not port travel links until scoped travel source is present; do not include residence records or exact capture metadata from the owner archive.

## Ownership and gates
Renderer owner: live bridge and registry. UI owner: WorldHome/WorldScene adapter and lens/dialog. Archive owner: generator and explicit taxonomy links. Journal owner: persistence and UI. Coordinator: exact-head integration and qualification.
Existing performance budgets remain <100 calls in the qualified scenario and <320k habitat vertices; no extra per-frame readbacks, encodes, DB accesses or unbounded allocations. Test capture/occlusion, cancellation, input restore, context loss, Blob limits, real IndexedDB migration/concurrency, privacy, mobile/desktop and full CI before preview. No merge to master or deployment authorized.
