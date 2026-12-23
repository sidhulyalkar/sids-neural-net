# 02 | Technical architecture and file ownership
## Runtime dataflow
Habitat owner -> explicit stable instance registration (mesh + optional instance index, additional anatomical parts) -> shared capture roster -> shutter-only visibility qualification -> JPEG + unique world IDs + authoritative region -> journal transaction -> field guide/expeditions and sanitized evidence comparison.

### Identity and roster (P0 integration boundary)
- WorldAnimal: id, name, regionIds, evidence (photo archiveId/confidence, marine ID/relationship, none). Archive IDs and runtime IDs are separate namespaces. No name-based matching.
- CaptureTarget in components/world/wildlensVisibility.ts extends CaptureObservation and CapturePart. CapturePart is THREE.Mesh plus optional index (required for InstancedMesh). parts are other anatomical meshes of same individual. IDs stable across updates; avoid duplicate registration and IDs assigned by transient array order when authored patch IDs exist.
- Current renderer at #242 creates captureBridge with targets: alpineWildlife.captureTargets, catalog: WILDLENS_PILOT_CATALOG. The pilot catalog contains proposals; UI and comparison server use ALPINE_CAPTURE_CATALOG filtering to pika/hare. Adding a new renderer target alone will not update visitor discovery or archive evidence.
- Coordinator should introduce a shared explicit installed roster at a small boundary, consumed by capture bridge, WorldHome, field journal, app/world/page.tsx server manifest and comparison. Keep proposed entries separate. Names and regions must match actual authoritative region function nearestRegion(player) at shutter, not merely intended encounter region. Provide test for marine-region ambiguity. Do not silently make all proposal IDs eligible.
- Visibility uses ranked candidates (64), up to five anatomical samples, max 512 intersecting parts per ray; over-budget ray inconclusive. No global scene cutoff. Ray uses actual transform/morph state and visible material groups. Full canvas captured; avoid mismatch between visual framing and recognition. No proximity-only credit, GPU readback each frame, or persistent preserveDrawingBuffer.
- Shutter can legitimately be empty. Do not confuse successful capture with recognized wildlife. Require explicit positive and negative browser cases.
- Maintain exact existing WildLensPort enter result, aim/move/clearInput/subscribe, setZoom and exit semantics. Deliberate camera movement is retained; restore orbit/input/visibility/aquatic state without snapping player back. No change to sport or collision rules.

## Ownership matrix
| Owner | Primary files | Boundaries |
|---|---|---|
| Coordinator | worldRenderer.ts; final shared catalog; integration docs | Sole writer for shared renderer registration and branch reconciliation |
| Raptor | new worldRaptorGeometry.ts, worldRaptorRig.ts, worldRaptorWildlife.ts; new lib/world/raptor*.ts; own tests | Propose placement/registration patch; no direct renderer edit until coordinator |
| Newt | new worldNewtGeometry.ts, worldNewtWildlife.ts; new lib/world/newt*.ts; own tests | Same owner boundary |
| Marine | worldSouthCoastalEcology.ts, southCoastHabitats.ts only if needed, marine tests | Expose existing explicit sea-lion target metadata, no new art or physics |
| Rainforest audit | worldHabitats.ts read-only initially; audit docs | Do not attach IDs to tree batches; propose per-animal geometry split |
| Visitor | WildLensPilot.tsx, WildLensComparison.tsx, WildLensEvidencePanel.tsx, WildLensFieldGuide.tsx, WildLensVisitorJournal.tsx and styles | Preserve #243 API, no capture or storage rewrite |
| Data | explicit catalog input and sanitized comparison manifest, encounter metadata | Coordinate shared roster with coordinator; preserve archive confidence and ready-only travel |
| QA | scripts/playtest-wildlens-*.mjs, tests/fixtures/*, review scripts, workflow triggers | Never weaken assertions, no overlapping workflow writer |

Names for new modules are proposals, not files asserted to exist. Use existing naming and architecture if more suitable. Before editing a shared file, reserve ownership with coordinator. Single integration writer; no agent silently overwrites another's changes.

## Resource lifecycle
Each habitat owner returns update, stable captureTargets, counts/metrics, dispose. Geometry ownership explicit; borrowed geometry/material not disposed by consumer; instance-specific morph textures disposed once. Keep existing native materials/instancing where practical; no new packages or external runtime imagery unless owner approves. Deterministic seeds, bounded routes, no unbounded caches. Fixed or capped presentation cadence independent of authoritative movement; hidden/distant/reduced-motion behavior tested. For large populations, shared family geometry and instance buffers; for articulated heroes, bounded compound parts. Exact budget gate remains <100 draw calls in existing qualified scenario and <320,000 habitat vertices. Measure before/after with same route, camera, viewport and build; if budget fails, optimize or leave draft blocked, not lower gate.
