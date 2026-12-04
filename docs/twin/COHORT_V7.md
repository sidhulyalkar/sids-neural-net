# Cross-session motion cohort V7

## Workflow
Open /twin/cohort from Living Twin or motion replay. Import 3–12 pose-sequence v1 JSON files, up to 8 MB each. Reserve a separately recorded final session for evaluation. Reorder explicitly and confirm same-subject intent. Each sequence must have distinct session and artifact IDs, identical modelVersion, coordinateFrame and evidence class. These checks do not establish independent recordings, true identity, calibration, or matching preprocessing. Local labels are unverified. A synthetic example uses resamplings of the same procedural sequence solely to demonstrate the interface; it is not an independent evaluation.

## Geometry
For each of ten procedural segments, compute a recording-level median joint distance when at least five valid observations and 50% sample coverage exist. Fit the median of qualifying training recording medians (at least two recordings), so a longer clip does not dominate. Report training support, dispersion, held-out median and relative absolute residual. Never fit to the final recording. Measurements are in model units, not calibrated anthropometry. Residual measures consistency, not accuracy. No meshes are fitted and no parameters are propagated into the public viewer. Local export includes ordered source metadata, method version and descriptive results; validated=false.

## Pose retrieval
A four-angle vector (bilateral knees and elbows, divided by 180 degrees) must be complete; missing or degenerate joints abstain. Compare held-out sampled frames only with training-session sampled frames. Deterministic frame-index stride caps each sequence at 300 candidates, not time-uniform sampling. Distances are unweighted Euclidean, invariant to common rigid transforms and uniform scaling, not learned embeddings. No movement-phase, skill or cross-sport equivalence claim. Source artifact and timestamp identify candidate observations; replay is separate. All imports/outputs remain in browser memory until explicitly exported. No backend storage or public publication.

## Qualification
Copied four committed source/test files into an isolated local directory and verified their Git blob hashes:
- body.ts 693994ed934e03d647ceae271b3cbbdd464b9849
- envelope.ts 9132881e5cae5907315c951d743170f2cf54ae54
- crossSession.ts 00372664c0faa14d87ef74bf444378f12371f8fe
- twin-cross-session.test.ts ca80d0cb3184fc2458b15919e06644a9b528904e

Strict TypeScript 5.8.3 compilation passed; Node 22.16.0 test runner passed all five tests. Tests cover session weighting and held-out exclusion, compatibility, scale/translation invariance, training-only retrieval, sampling cap and missing-data abstention. Git checkout still DNS-blocked; full site build/lint/browser tests unverified. Browser audit now includes synthetic and local cohort import, confirmation and report export. V6 preview was successful; no exact-head pull-request workflow runs returned at inspection. Keep draft and preserve prior release gates.

## Next
Collect separate controlled recordings using one fixed estimator and setup; verify timing, source identity, scale and repeatability. Add calibrated persistent shape fitting and multijoint temporal features only after qualification. Existing behavioral simulator remains unchanged. Native Woof/MotionOS adapters, licensed detailed anatomy, genuine personal data, learned multimodal alignment and EEG remain outstanding.
