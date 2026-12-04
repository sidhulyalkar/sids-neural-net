# EEG-independent integration v1

## Implemented consumer contracts
The website consumes a versioned event envelope: source, stable opaque event and session identifiers, kind, session-relative interval, evidence class and artifact/model version, feature-space version, normalized feature pair and ordered relative samples. Four source-specific kinds are currently accepted. The public atlas rejects every non-synthetic event until an independent publication pipeline exists. Do not put real private records into this public Git repository.

| Source | Intended mapping | Current maturity |
| --- | --- | --- |
| MotionOS | board-relative correction, recovery window, normalized magnitude and duration | Contract only; repository not located in connected search |
| Woof | observed recall opportunity and re-engagement, pair-scoped evidence; preserve source authority and corrections | README reviewed; no producer adapter deployed |
| Adventure-Klip | reviewed source-relative event interval, visual-change and temporal-coverage features; owner approval remains independent | README reviewed; no producer adapter deployed |
| iLand | simulation-relative throw events, normalized power and aim deviation | Contract only; no game telemetry instrumentation yet |

Feature definitions, units and normalization must be fixed by each producer before a real export is accepted. The current fixture values are invented. The adapter validates an already-normalized envelope; it does not extract from native storage. Never align events from different clocks merely because their offsets match. Future cross-source joins require explicit shared session registration, clock mapping and uncertainty, source identity and revision manifests.

## Atlas
Each project has a separate, interpretable two-feature space. Nearest neighbors use Euclidean distance within the same feature version and evidence class. Trajectories connect events ordered within a source session. Replay scrubs recorded fixture samples using last available sample, without inventing intermediate observations. Links are artifact identifiers, not actual video playback. No brain connectivity, learned cross-modal embeddings, or physiological data are claimed. Future learned embeddings need a documented training corpus, held-out retrieval metrics and alignment tests.

## Behavior-first simulator
Use the Neural Gym to collect 3–20 completed reversal demonstration exports with distinct seeds; order them chronologically in the calibration page (the app cannot verify chronology). A grid of learning rate, sensitivity and perseveration parameters is fit on all but the last session. Held-out choices are predicted before each trial's observed feedback updates values. Compare log loss and Brier against a chance baseline and fixed reference. Synthetic recovery uses four independently seeded sessions. No single holdout result grants publication authority. Imported files stay local to the tab; no storage or upload.

Public GET /api/twin/simulate accepts trials (20–200), high (.6–.9), reversal (interior integer trial count), seed (uint32); only a fixed synthetic policy is exposed. Unsupported inputs return 400. No public personal model, arbitrary prompt, health inference, or neural prediction. Production qualification requires request/rate limits at deployment, browser checks and a reviewed model artifact registry. A future personalized release requires repeated prospective sessions, independent holdouts, calibration, uncertainty estimates, model cards and explicit owner approval.

## Next steps
1. Implement and test producer-native exporters in each source repository (no private data transfer by default). Specify normalized feature units and source artifact hashes. Add fixture conformance tests in both languages.
2. Add explicit clock mappings and revision-aware private session registry. Validate alignment against reference events.
3. Collect blinded behavioral protocols without EEG; fit and compare RL, repetition and history baselines across multiple held-out days, report uncertainty and test/retest stability.
4. Add real evidence only through reviewed, minimal public exports; introduce approved clip replay and separate neural graph when available.
5. Add EEG acquisition and neural encoder later without replacing event/behavior contracts.

CI previously stopped at a React purity warning in the demo timing handler. Event timestamps now replace direct performance.now calls in that handler. Browser timestamps remain uncalibrated. Requalify exact commit, including lint, typecheck, tests, build, routes, WebGL fallback and mobile layout.
