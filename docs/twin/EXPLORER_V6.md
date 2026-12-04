# Unified reference explorer and evidence quality V6

## Public experience
The /twin landing page now contains a unified body/brain switch, lightweight SVG schematic by default, optional lazy-loaded Three.js orbit, shared controls and links to the existing specialized research pages. Body rendering adds ten procedural segment volumes following the existing reference rig. These are generic cylinders, not skin, muscles, bones, an anatomical mesh, personalized dimensions or a fitted body. Brain regions and edges are still illustrative. No new packages or third-party anatomy assets.

## Geometry quality
/twin/replay reports median joint-to-joint length, median absolute deviation relative to median, sample count and availability for each reference segment. Require at least five valid samples and 50% coverage. Degenerate or missing endpoints abstain; no imputation. Lengths are in the sequence's coordinate units; model meters do not imply calibrated anthropometry. A low variation does not establish accuracy. The descriptors support eventual personalized geometry fitting but do not perform it.

## Local evidence withdrawal
Registry v2 imports both existing v1 producer bundles and v2 registry exports. A locally excluded source/id pair drops its payload and prevents reimport even at a higher source revision. Exclusions are local preferences, not producer-authorized tombstones, deletion from source storage, or revocation of earlier exports. V2 exports retain the excluded opaque keys but no excluded payload. Clear registry and exclusions resets both; save/export before clearing if needed. Imported v2 exclusions are applied by explicit local import. No cross-device synchronization, authenticated vault or public data release.

## Qualification
Focused local check compiled exact GitHub blobs for body.ts (693994ed934e03d647ceae271b3cbbdd464b9849) and envelope.ts (9132881e5cae5907315c951d743170f2cf54ae54) with strict TypeScript settings and exercised endpoint reconstruction, unit directions, sparse/degenerate inputs and 101 reference crouch poses successfully. This is not full repository typecheck, UI rendering, or new registry/morphology test execution. Full checkout is DNS blocked; run all existing CI gates and browser audits. V5 head b8b6849d95b9d94a95f409e8b0f3e752c6f9e288 had a successful Vercel status, no returned exact-head PR workflow runs. Preserve #204 release gates.

## Remaining dependencies
Actual video/model inference qualification; owner-approved personal recording; licensed detailed anatomical meshes and individual geometry; motion reconstruction in calibrated world coordinates; native Woof/MotionOS adapters; cross-modal learning; prospective model validation. Woof default-branch search did not locate a suitable native recall-opportunity record. Do not turn aggregate coaching success rates into recall trials. EEG deferred, no live activity publication.
