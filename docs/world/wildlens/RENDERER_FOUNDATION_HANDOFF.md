# WildLens renderer foundation — recovery milestone

Base #239 `39b0a0f0`; scoped additive deltas from #238 `b07fc9d4`, #240 `83becc8e`, #241 `7f044985`. No divergent history merge. The interrupted local commit `4a80c1007152ecaf9a8bc90e222370c970dc6ce3` could not be pushed and its checkout was lost. Restored from recorded changes; this candidate also extracts visibility into a dedicated module.

- Camera activation returns explicit success/failure; moving first-person lens uses existing run/swim physics and isolated modal input. Closing restores orbit configuration and translates the prior view by deliberate player movement. No aquatic-state override.
- Shutter-only visibility: rank up to 64 framed targets; per-instance bounding spheres; up to five anatomical sample centers; at most 512 intersecting parts per ray. Overflow is inconclusive for that ray, never a global scene cutoff. Ordinary/skinned mesh raycasts retain their own deformation; per-instance morph state copied to a borrowed proxy.
- Existing capture JPEG limits, cancellation, journal storage and evidence catalog retained.
- Opt-in `world-render-audit=1` exposes read-only lens position/yaw/pitch for actual island navigation qualification.
- Pika baseline review harness uses real WebGL geometry in an isolated lit scene. This is not island capture evidence.

Current checkpoint: TypeScript passes. Prior interrupted run passed 27 focused tests, real WebGL synthetic capture and seven IndexedDB groups; those results do not qualify this restored head. Actual island positive pika, integrated budgets, lifecycle tests and current browser gates still required. No new animal family completed. No hardware performance claim. No merge or deployment.

Immediate lanes: UI/journal owners can keep their existing contracts; species owners should await qualified family rigs. Rainforest animals share geometry with supporting trees and need per-animal separation or triangle identity before capture registration. Existing south-coast sea lions can expose explicit mesh/index identities without new geometry.
