# Independent WildLens encounter and qualification package

Base: 3091ab6cf8cf430f65281dd18238c93bb6f59fc7 (PR #236). This package is additive and intentionally does not modify the live archive, renderer, camera, UI, storage, contracts, assets or workflows. Reconcile with Astra's unpublished coverage work before importing any proposals.

## Use

- `node --import tsx scripts/audit-wildlens-qualification.ts`: verify every current archive ID has exactly one proposed encounter, region IDs exist, and no extra/private fields occur. Emits deterministic coverage counts.
- `node --import tsx --test tests/world-wildlens-qualification.test.ts`: regression fixtures, included in npm test.
- `node --import tsx scripts/audit-wildlens-qualification.ts evidence.json <40-character-candidate-SHA>`: validate ordered, exact-head readiness assertions. Evidence is an array of {archiveId, proofs: {geometry: {sha, artifact}, placement: ..., registration: ..., evidence: ..., browser: ...}}. Each artifact is a nonempty reference to a human-reviewed evidence item. This utility checks structure and SHA, not whether an artifact exists or proves its claim. A report with errors is not acceptable. Invalid or duplicated records contribute no stage counts. Malformed records are rejected explicitly. Missing evidence is unqualified, not a validator failure unless a separate release gate requires full coverage. No evidence records are provided because this branch has no new runtime acceptance.

## Inventory

72 archive entries, 80 photo references, 79 unique images. One shared banana slug/millipede image is intentional. All 72 entries now have a proposed region, family, microhabitat, motion and visual cue. The archive remains the taxonomy/confidence authority. Proposed geometry cues and ecological choices are design hypotheses, not field-verified facts; validate against owner photos and reliable natural-history references before final art acceptance. Do not map group-level photos to a precise species without review. No new exact owner locations, dates or media included.

## Visual acceptance protocol

For each asset, record exact candidate SHA, archive ID, registered world ID, camera/LOD, viewing direction and artifact path. Capture real rendered views: front, side, rear, three-quarter, normal gameplay, maximum supported zoom, and representative motion sequence. Use reference photos where published and available; mark absent evidence. Review recognizable silhouette, proportions, color, distinctive anatomy, locomotion, terrain contact, and camera readability. Require independent review of no severe defects; reject false identity, floating/clipping, broken joints, materially wrong silhouette or failing existing budgets irrespective of visual score. Do not label stylized renders as photorealistic.

## Integration guardrails

Proposals are not verified world placement. Existing region IDs represent coarse editorial anchors: new wetland and offshore pockets may require terrain/hydrology work and actual nearest-region verification. Keep newt and bullfrog pockets separate; alligator and crocodile habitats separate. Protect sport corridors, museum access, water boundaries and existing budgets (<100 calls in qualified scenario; <320k habitat vertices). Keep the canonical capture contract and journal limits unchanged. No auto-registration, no claim of full runtime coverage. Astra owns renderer integration and novel geometry. Other models can implement reviewed families and placements after handoff. No release or deployment.

## Test evidence

The pure validator functions and pinned archive inventory were exercised in an isolated JavaScript runtime before writing the branch (12 checks). Repository Node/TypeScript, lint, full CI, real browser and hardware acceptance are still pending; no native timing claim.
