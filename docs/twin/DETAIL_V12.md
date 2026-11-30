# V12 detailed research inspection

## Implemented
- Eight internal three-point joint angles: bilateral knees/elbows plus explicitly labeled trunk-based hip/shoulder proxies. Trunk orientation relative to model +Y (not calibrated gravity). Source coordinates, no imputation.
- Region-sensitive detailed joint inspector in central explorer and replay. Missing or degenerate geometry returns unavailable. Existing reference versus local evidence status remains visible.
- Multijoint timeline with selectable angle, sample median/min/max/coverage, shared pose cursor and observed-sample paths that split on missing data or >250 ms gaps. Connecting adjacent samples is a visual guide, not new observed data.
- Body region-specific research questions and links; brain region-specific questions, related experiment links and selectable schematic graph neighbors. No task-to-region localization or personal connectivity claims.
- Anatomy mesh-name search, retained selection outside filter, selected bounding-box extents in source units. No anatomy assets bundled, no personal fitting.
- Shared evidence: count distinct imported recall session IDs, observed return latency sample count and median, reviewed walking artifact counts and summed clip duration (overlaps may double count). Excluded records absent. No co-presence inference or recall safety assessment.

## Verification
Previous collection candidate 9df83649d057e5b66694fe6a679d9b7e15cb6237 had successful Vercel status. No exact-head PR workflows returned. Local Git checkout still DNS blocked.

Independently copied and hash-checked body.ts 693994ed934e03d647ceae271b3cbbdd464b9849, visual.ts bf8012c868b62a79f89fecdd1241e497c59086fe and kinematics.ts 3b95521e67d78252ea63549d11c160651305b0a0. Strict TypeScript 5.8.3 compilation succeeded. Node 22.16.0 ran 12 focused assertions for reference angles, trunk orientation, absent and degenerate joints, gap splitting, coverage, median/extrema and threshold rejection. Added three repository unit-test cases; browser audit now covers joint inspector, research graph navigation, timeline selection and cursor, mesh search and collection route. Full frontend, browser screenshots, actual personal recordings and WebGL performance not qualified. Retain draft and all previous release gates.

## Scope
This is a detail pass on body, brain, anatomy, motion and shared evidence interfaces. Existing behavioral tasks, calibration algorithm, historical activity model and native adapters are unchanged. No actual high-resolution anatomical meshes, EEG, individualized morphology, dog 3D reconstruction or learned embeddings. Next prioritize actual recording processing and visual verification over new routes.
