# Scooter Dynamics V1 lab

Tracks #214. Parent 7cf436f3ad47ecc939c3d5a98ba1f1e8374a02fc (latest observed integrated iLand draft). Experimental route /world/scooter-lab; no changes to sport selection, existing renderer or production deployment. Do not promote or merge until exact-SHA CI and visual review.

## Implemented
- Metric component dimensions, dedicated pure TS 120 Hz simulation, wheelbase support fitting, kick/coast/brake, steering/lean, slope forces, pump assist, hop and air translation, relative headset whip/heel/barspin, body yaw, landing/bail, finite flat-rail capture and friction, grind exit, score and reset.
- Three.js via existing react-three-fiber dependencies, separate steering and deck assemblies, articulated grips and wheels, procedural rider endpoints, follow camera, touch and keyboard controls, responsive HUD.
- A contained qualification course with mirrored curved banks and two rails; this is not yet the existing island geometry. No stock textures or personal media.
- Eight initial unit tests, including deterministic cadence and seeded stress. Execution must be verified on CI.

## Remaining gates
- Validate exact build/typecheck/lint, local/browser gameplay and all site tests. Fix any failures before expanding. Lab visual verification needed on desktop/mobile; check wheel contact and rider proportions at curvature, grip reach and foot catch.
- Core is deliberately approximate: two-wheel height field, bounded steering/lean and game-tuned trick trajectories, not a rigid-body or biomechanical validation. Pump work, headset inertia, ground obstacles, ramp lip collision, rail/wheel side impacts, grind stability, real hand/foot IK and combo qualification need refinement. Ground height field does not represent overhangs. No claim of validated scooter measurements.
- Add world adapter to actual shared geometry/obstacles, sport menu, aquatic/cave/minigame ownership, real halfpipe/spine, lifecycle and camera; keep disabled until qualified. No historical advanced ski merge. Add world and lab browser tests to existing CI and enforce feature-off regression.
- Report exact candidate SHA, screenshots, bundle budget and hardware timing. No production promotion.

Browser gate: CI now includes /world and /world/scooter-lab HTTP smoke plus a dedicated Chromium lab journey (kick, hop/landing, reset and mobile-sized pointer). Full existing world playtest, real-device touch and visual acceptance remain separately required. Grind credit is awarded only after landing; longitudinal capture uses an offset deck edge to clear wheels.

## V1.1 qualification update
Previous head had clean typecheck and several existing activity browser checks, but strict lint flagged render-time ref initialization and mutable controls props. Input consumption now belongs to the owner callback, the simulation is initialized inside the frame loop, and blur cancels buffered edges. Added a wheel-circle support envelope and bounded pitch solve, preload-dependent takeoff, fixed-length two-bone limb solver, and grind balance. These are still 2D wheel-plane approximations; roll/steering support and 3D terrain integration remain open. Production audit also found inherited cross-spawn 7.0.6 GHSA-ghv9-86vm-4v8m; patched release 7.1.0 must be resolved via npm and committed with a verified lockfile. No security exceptions. Local npm DNS unavailable.

The new island course adapter is inactive and uses current groundHeight, halfpipe collision guards, water boundaries and the existing obstacle sweep. Added tests using the authored halfpipe/spine. Rails are intentionally excluded until exact cap collision geometry is validated. A dedicated exact-head CI workflow runs scooter tests/build/browser independently of the existing full security gate; a read-only separate job generates a proposed cross-spawn lockfile update and audit artifact for review. Neither job authorizes release or auto-pushes security changes.

## V1.2
Added finite sloped-rail capture, gravity/friction in both travel directions, rail-height-following support, tangent exit velocity and a matching third sloped practice rail in the lab. Sequential whip/heel/bar tricks are tracked as a landing-qualified combo (up to four); no score until landing, incomplete final trick invalidates the combo. Shared island rails are still disabled pending mesh/contact verification. Applied the runner-generated cross-spawn 7.1.2 integrity/URL/version only, preserving unrelated optional-platform metadata; exact committed audit remains pending. Prior official scooter qualification 16/16, build and browser passed; whole-world checkpoint recorded 140 draw calls versus <100 budget. No budget weakening or production promotion.

## V1.3
Added selectable qualification locations using the actual authored island height and collision adapter for Grove halfpipe and spine, with independent course spawn/reset and camera support. Rendered views are sampled surface reconstructions, not the complete iLand meshes or free-roam runtime. Added four official tests (spawn/reset, passive halfpipe rollback, spine ascent, isolated switching), plus browser journey selection and screenshots. Island rail contact remains disabled; no changes to main renderer or sports menu. Previous V1.2 official 19/19 scooter and 1275/1278 repository pass (3 skips), zero production audit vulnerabilities; full production FRONTIER reader timeout and whole-world ski jump timeout still block release. The world browser log showed 217 draw calls and 1050 ms software-rendered p95 at the failed checkpoint, not hardware benchmarks.
