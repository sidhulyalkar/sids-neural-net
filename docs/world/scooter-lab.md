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
