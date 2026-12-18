# Living Twin / Neural Observatory v0
This slice is an explicitly synthetic public demonstrator, not a personal brain reconstruction. It uses existing Next.js/React/Three.js dependencies. No telemetry is uploaded; local trial JSON exports are opt-in.

## System boundaries
- Neural Gym: versioned task protocols, stimuli, outcomes, calibration and timing. Browser trial timing is not EEG-grade.
- Acquisition: separate private recorder; LSL/XDF or equivalent raw format, EEG-BIDS export; measured clock offsets, display/input timing, electrode montage, QC, EOG/EMG and session manifests.
- Modeling: offline session-split baselines, Q-learning and alternative behavioral models, EEG-only and multimodal comparisons; measure held-out predictive gain, calibration and artifact ablations. No inference from future trial outcomes.
- Brain geometry: reference atlas first, individualized MRI/electrode positions only when available; forward/inverse model uncertainty; separate structural, functional and effective connectivity.
- MotionOS, Woof, Adventure-Klip: separate authorities. Agree on versioned session IDs and timebases; join only with owner approval. Never infer that a workout includes a dog or that an EEG state is current.
- Public snapshots: allowlisted coarse metadata only, reviewed offline, no raw EEG, precise routine/location, private media links or visitor uploads. Strict schema is an input validation boundary, not a privacy proof. Do not commit private data into this public repository.

## Release gates
1. Typecheck, strict lint, unit suite, production build, and browser keyboard/mobile tests; test WebGL unavailable and context loss.
2. Verify deterministic simulator and local trial export; label uncalibrated timing.
3. Private acquisition and 10–20 hours pilot target (not a sufficiency threshold). Demonstrate reproducible task-locked signals before expansion.
4. Fit behavioral baselines on chronological splits; compare EEG incremental predictive value on held-out days with peripheral confound controls.
5. Add reviewed public evidence snapshot only after validation. Model cards with supported task domains, uncertainty, abstention, data lineage and explicit approval.
6. Integrate actual body geometry and synchronized Indo Board replay; separately qualify Woof and Adventure-Klip export adapters. Link the world without coupling to its physics.
7. Independently qualify site release candidate, existing world and Frontier gates. Do not merge this feature as a workaround for unrelated failures.

## Non-goals
No claims of reading thoughts, reconstructing a connectome, measuring attention from arbitrary band power, diagnosing conditions, or providing live location. The schematic is not an anatomical cortex and the demo agent is not fitted to Sid.
