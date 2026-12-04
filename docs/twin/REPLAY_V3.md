# Motion evidence replay and behavioral evaluation v3

## Local workflow
1. Export a pose sequence from a trusted pose estimator into the documented v1 envelope (download a reference example in /twin/replay). The MediaPipe-style converter accepts a deliberately explicit JSON interchange format: {"coordinateFrame":"mediapipe-world-m","frames":[{"offsetMs":0,"landmarks":[...33 entries...]}]}. Each entry has x, y, z, visibility; a frame may instead contain null landmarks. It does not perform detection, read video, or verify model provenance.
2. Run python scripts/twin/export-pose-landmarks.py --input /private/landmarks.json --output /private/pose.json --session-id example-session --artifact-id example-clip --model-version estimator-v1. Output cannot overwrite a file or reside inside the website repository.
3. Import the output into /twin/replay. Inspect missing frames, joint coverage, knee angles and optional 3D orbit. Source frames must be strictly ordered relative to pose zero. Gaps beyond 250 ms produce no available pose, not interpolation. A fixed display transform preserves sequence geometry; angles use original coordinates.
4. Attach a source video locally and enter the explicit video time (ms) corresponding to pose zero. Seek manually. No automatic synchronization, clock drift correction, or proof of source identity. Video object URLs are released when detached or replaced.
5. The converter recenters each frame at hip midpoint, flips image-down y and camera-depth z; source coordinate conventions must match the documented format. Hip-relative geometry cannot establish global trajectories, displacement or ground contact. The head point is the nose proxy, not an anatomical center.

## Behavior-only evaluation
With 5–20 complete reversal exports in collection order, the simulator reports three expanding-window holdouts, fitting each model only on preceding sessions. Compare log loss and Brier score against chance, fixed Q-learning and a smoothed repetition-only baseline learned on preceding sessions. The synthetic recovery button generates five synthetic sessions. Neither results nor imports are a personalized public model. Chronology is user supplied; distinct seeds do not establish independent days, and overlapping training folds are not independent statistical replicates. The metrics are descriptive; no confidence intervals or publication qualification.

## Scientific boundaries
No private motion, video, coordinates, EEG or learned weights are uploaded or committed. This is an in-memory local workspace served by a public site, not an authenticated vault. Imported evidence labels are unverified. Real anatomical reconstruction, global motion estimation, producer-native MotionOS integration and cross-modal embedding alignment are still pending. Woof producer-native export remains pending.

## Qualification
Run npm run typecheck, npm run lint, npm test, python scripts/twin/test_export_klip.py, python scripts/twin/test_export_pose.py, npm run build, and scripts/twin/browser-audit.cjs against the production server with Playwright available. Existing release gates remain mandatory. No actual personal recording is required for these fixture tests.
