# Living Twin V8 frontend refinement

The landing page places a unified reference explorer first, with a graphite/sage/ivory palette, responsive stage and inspector, compact heading, and grouped research and local-workspace directories. No global theme changes or dependencies. The dedicated body and brain pages reuse the same reference diagrams. The schematic remains default, with 3D lazy loaded on explicit selection and a reset control. The body offers region focus, envelope/rig selection, crouch, lean, orthographic view angle, and modeled knee angle. Brain offers region selection, schematic edge visibility, and selected-node degree. Both 3D scenes reflect relevant selection state. Generic volumes and illustrative neural graph remain clearly labeled; no fitted anatomy, physiology, or connectivity is represented.

## Checks
Isolated strict TypeScript 5.8.3 compile and Node 22.16.0 tests passed (3/3) on byte-matching Git blobs: body.ts 693994ed934e03d647ceae271b3cbbdd464b9849, visual.ts bf8012c868b62a79f89fecdd1241e497c59086fe, twin-visual.test.ts 048f3ff16aac7af4a2ce8b75c83c9cd70335456c. Tests cover focus classification, orthographic projection, and joint bounds across 315 combinations of reference pose/lean/view angle. This does not certify rendered geometry or frontend quality.

Browser audit now checks focus, pose controls, reset, edge toggle, narrow-screen overflow, and captures body/brain desktop and mobile screenshots. Full checkout failed with GitHub DNS resolution; actual browser rendering, screenshots, WebGL, accessibility and site-level lint/build remain unverified. V7 exact-head Vercel status was successful; no pull-request workflow results returned. Keep draft and preserve prior release gates. No personal dataset, EEG, publication or production promotion.

## Next visual gate
Inspect the new preview on desktop and mobile, check visual proportions and controls, WebGL performance/fallback and keyboard use, then replace procedural geometry with licensed and reviewed anatomical assets. Do not confuse an attractive reference visualization with personal anatomical accuracy.
