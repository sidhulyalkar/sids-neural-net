# Integrated candidate: marine and mechanics review

## Integration scope

Start from PR #204 at 7f1e37650ad6177573782bb1ca430b8b9f39f34a, retaining classic skiing, WASD aerial rotation, disc slingshot cancellation, gallery return behavior, latest FRONTIER, dependency patches and skate bowl smoothing.

Integrate PR #205 (marine encounter footage and photography page) and #206 (Living Twin / Neural Observatory foundation). Preserve the candidate's newer FRONTIER ledger/snapshot instead of overwriting it with #205's unrelated content changes. Preserve the photography gallery world link. The twin remains a demonstrator with synthetic task data, not a measured personal brain model.

## Underwater improvements

Replace oval/cone shoals with shared fish meshes: slender silver schooling fish and broader reef fish, paired eyes, swept pectoral/dorsal fins and articulated forked tails. Maintain 84 fish and six instanced draws. Reuse the existing fauna geometry, without duplicating the existing rays, sharks, mammals or benthic life.

Correct headings using the actual position trajectory through formation transitions. Freeze tail motion as well as body positions under reduced motion. Preserve depth and habitat constraints, deterministic replay and disposal.

## Edge-case coverage and outstanding qualification

Run the combined test suite, TypeScript, lint and production build on this integration. Regression coverage includes habitat/depth boundaries, formation transitions, heading alignment, reduced-motion toggling and instance disposal, alongside existing disc, ski, skate, gallery and navigation suites.

This is not exhaustive real-device acceptance. Still inspect underwater silhouette readability, close-up fins, near-stationary turning, water visibility transitions and frame timing on desktop/mobile. Recheck nine-hole disc play/retrieval, bowl contact/camera continuity, gallery enter/exit and full-world browser journey against the published candidate. Verify media playback and optional Twin WebGL fallback in a browser. Keep release candidate draft until these gates pass; no production merge or deployment is authorized by this review.

## Local results

- Combined suite: 1,238 passed, zero failed, three retired-ski skips.
- TypeScript, strict lint, production build and diff whitespace checks passed.
- World validation: desktop 1,000/1,000 and strict WebXR 1,000/1,000 passed; validator still reports advisory layout warnings. These are mathematical validations, not headset measurements.
- Bundle budget unverified: required artifacts/bundle-analyzer/data/analyze.data is absent locally.
- Fixed the imported Twin timing handler to use click event timestamps consistently.
- Browser visual acceptance, actual media playback, hardware frame timing and exact published-commit CI remain pending.
