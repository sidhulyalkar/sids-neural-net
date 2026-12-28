# Branch, file ownership, and pinned-base rules

Contract version: `sensory-cortex.v1`
Integration base (master): `57f19216b9f0687f6b67d37e8dcae31578ebf812`
Dependency PR: https://github.com/sidhulyalkar/sids-neural-net/pull/244 (draft)
Worker base: `52b1feb683b366725ae9299bc6c99dee1639ebff` (contracts) on `sensory-cortex/luma-foundation`. Branch from the branch tip so the ledger pin is included.

## Pinned-base rules

1. Branch from `contractBaseline`. Pull requests from LU-01, LU-02, LU-04, and SC-01 target `sensory-cortex/luma-foundation`, not master and not a WildLens, travel, ski, or Rotation branch.
2. Do not rebase onto PR #243, #242, #213, #208, #205, #210, or #3. Those heads are recorded in ADR-001.md and are excluded from this base.
3. Do not push to `sensory-cortex/luma-foundation` except the integrator updating the ledger. Do not force-push.
4. One writer per path in the matrix. A needed edit outside the owned paths stops the task and is reported. It is not made "while here."
5. `npm test` discovers `tests/*.test.ts` only. New tests are `tests/sensory-cortex-<task>.test.ts` at the repository root of `tests/`.
6. Do not edit `package.json`, `package-lock.json`, `src/data/siteNav.ts`, `app/sitemap.ts`, `app/photography/**`, `app/rotation/**`, `app/perceptual-cortex/**`, or `app/archive/**`.
7. Do not upgrade dependencies. Do not merge to master. Do not deploy production.
8. Import contracts from `@/lib/sensory-cortex/contracts`. Reject documents whose `contractVersion` is not `sensory-cortex.v1`.
9. When another allowed PR lands on the foundation branch, rebase onto the new tip. Disjoint paths should rebase cleanly. Conflict on an owned path means stop and report.
10. LU-03 starts after LU-01 and LU-02 are on the foundation branch. LU-05 and LU-06 start after LU-03's vertical slice is demonstrably working.

## Ownership matrix

| ID | May write | Contract dependencies | Must not write |
|---|---|---|---|
| SC-00 | `docs/sensory-cortex/**` except another task's `artifacts/<id>/**`; `lib/sensory-cortex/contracts/**`; `tests/sensory-cortex-seed.test.ts`; `tests/sensory-cortex-contracts.test.ts` | owns `sensory-cortex.v1` | application routes outside the existing hub and Luma pages; package manifests; shared nav |
| SC-01 | `app/sensory-cortex/page.tsx`; `components/sensory-cortex/hub/**`; `tests/sensory-cortex-sc-01.test.ts`; `docs/sensory-cortex/artifacts/sc-01/**` | `experiencePolicy`, `parseSensorySeed`, `projectSeedCatalog` for any factual label | `app/sensory-cortex/luma/**`; `app/sensory-cortex/layout.tsx`; scene, PC, contracts, seed |
| LU-01 | `components/sensory-cortex/luma/scene/**`; `app/sensory-cortex/luma/dev/room/**`; `public/sensory-cortex/luma/scene/**`; `tests/sensory-cortex-lu-01.test.ts`; `docs/sensory-cortex/artifacts/lu-01/**` | `RoomSceneFixtureSchema`, `historicalUcsdRoomFixture`, `RenderBudgetSchema`, `experiencePolicy` | `app/sensory-cortex/luma/page.tsx`; PC modules; seed; contracts |
| LU-02 | `components/sensory-cortex/luma/pc/**`; `app/sensory-cortex/luma/dev/pc/**`; `public/sensory-cortex/luma/pc/**`; `tests/sensory-cortex-lu-02.test.ts`; `docs/sensory-cortex/artifacts/lu-02/**` | `SensoryCatalogSchema`, `ComponentNodeSchema`, `projectSeedCatalog`, `RenderBudgetSchema` | room scene; Luma page; seed content; contracts |
| LU-04 | `data/sensory-cortex/**`; `docs/sensory-cortex/evidence/**`; `tests/sensory-cortex-lu-04.test.ts`; `docs/sensory-cortex/artifacts/lu-04/**` | `SensorySeedSchema`, `parseSensorySeed`, `ReferenceDocumentSchema`, `EvidenceRecordSchema`, `publicDocumentIssues` | `lib/sensory-cortex/contracts/**`; geometry; hub page. Schema changes return to SC-00 |
| LU-03 | `components/sensory-cortex/luma/interaction/**`; `app/sensory-cortex/luma/page.tsx`; `tests/sensory-cortex-lu-03.test.ts`; `docs/sensory-cortex/artifacts/lu-03/**` | LU-01 scene exports, LU-02 PC exports, `experiencePolicy`, `evaluateDeviceCommand` | hub page; seed; contracts; shared nav |
| LU-05 | `lib/sensory-cortex/dsp/**`; `tests/sensory-cortex-lu-05.test.ts`; `docs/sensory-cortex/artifacts/lu-05/**` | pure DSP inputs from CONTRACTS.md; `evaluateDeviceCommand` | React or Three imports inside pure DSP modules; physical I/O; Perceptual Cortex route files |
| LU-06 | `components/sensory-cortex/luma/editor/**`; `tests/sensory-cortex-lu-06.test.ts`; `docs/sensory-cortex/artifacts/lu-06/**` | `RoomSceneFixtureSchema`, catalog version | mutating `historicalUcsdRoomFixture` or seed facts in place |
| SC-02 | `src/data/siteNav.ts`; `src/data/neuralAtlasLayout.ts`; `app/sitemap.ts` and the matching discoverability tests | after SC-01, LU-03, and QA | any other agent's feature files |

Dev harness routes under `app/sensory-cortex/luma/dev/**` are unlinked, carry `robots: { index: false }`, and exist so geometry tasks can run a real browser without editing the public Luma page. LU-03 may remove them when the public page mounts the canvas.

## Worker briefs

### LU-01

TASK ID / owner: LU-01 / room geometry
Pinned base SHA / dependency PR: integration base `57f19216b9f0687f6b67d37e8dcae31578ebf812`; contract baseline `52b1feb683b366725ae9299bc6c99dee1639ebff`; draft PR targeting `sensory-cortex/luma-foundation`; dependency PR #244
Read only relevant sections + named files: docs/sensory-cortex/ADR-001.md (scene and canvas), ROOM_AND_SIGNALS.md (historical arrangement), CONTRACTS.md (spatial), `lib/sensory-cortex/contracts/fixtures.ts`, `historicalUcsdRoomFixture`
Owned paths: `components/sensory-cortex/luma/scene/**`; `app/sensory-cortex/luma/dev/room/**`; `public/sensory-cortex/luma/scene/**`; `tests/sensory-cortex-lu-01.test.ts`; `docs/sensory-cortex/artifacts/lu-01/**`
Implement: a historical UCSD room that validates against `RoomSceneFixtureSchema`. Keep the camera seed deterministic. Estimated poses use `placementStatus: 'estimated'` and `approximation: true`. Leave unknown measurements null. Show seven hex panels, the perimeter strip path as an instanced mesh, dual displays without brand or model, compact speakers, desk, and the historical PC exterior (`historical-pc`). Include daylight and night materials. Honor `renderBudgetPolicy` and reduced motion by stopping animated lighting. Original procedural geometry only.
Explicit exclusions: current home as a measured room; `pc-01` internals; light-bar placement in the historical scene; monitor models; pixel counts; GPIO; voltages; `app/sensory-cortex/luma/page.tsx`; contracts; seed.json; package manifests; photography, Rotation, Perceptual Cortex, archive, nav, sitemap
Acceptance tests and visual artifacts: `npm run typecheck`; `npm run lint`; `node --import tsx --test tests/sensory-cortex-lu-01.test.ts tests/sensory-cortex-contracts.test.ts`. Unit tests assert the fixture still parses, poses that exist are tagged estimated, LED mesh is instanced, and `galaxy-light` has no command frame. Real Chromium at the dev room route: desktop and a 320px-wide viewport, daylight and night, reduced motion. Save screenshots under `docs/sensory-cortex/artifacts/lu-01/` and record viewport, browser, and commit SHA in the report. No screenshot means the visual gate is unmet.
Report: SHA, draft PR, changed paths, test outputs, unresolved data, rollback, next task.

### LU-02

TASK ID / owner: LU-02 / modular PC geometry
Pinned base SHA / dependency PR: integration base `57f19216b9f0687f6b67d37e8dcae31578ebf812`; contract baseline `52b1feb683b366725ae9299bc6c99dee1639ebff`; draft PR targeting `sensory-cortex/luma-foundation`; dependency PR #244
Read only relevant sections + named files: docs/sensory-cortex/PC_EXHIBIT.md, ADR-001.md (evidence and controllability), `projectSeedCatalog` output for `pc-01`
Owned paths: `components/sensory-cortex/luma/pc/**`; `app/sensory-cortex/luma/dev/pc/**`; `public/sensory-cortex/luma/pc/**`; `tests/sensory-cortex-lu-02.test.ts`; `docs/sensory-cortex/artifacts/lu-02/**`
Implement: procedural case and child meshes keyed by catalog component id. Case origin on the bottom face center. Unknown parts (PSU, cooler, storage mounts, Lucas) are neutral labeled placeholders. Front of the historical observation shows three fan rings as their own ids. Exterior, cutaway, and exploded views are separate and exploded offsets do not write `localTransform` back as installed geometry. Materials and bounds travel with each child. GPU, board, memory, and cables use family-level scale only where the catalog has a family envelope; otherwise the placeholder is unlabeled as to SKU. Lucas is a simple original placeholder.
Explicit exclusions: invented board-partner GPU dimensions; DIMM count; cable connector generation; licensed or ripped game models; room layout; Luma page; seed content; contracts; physical control of any device
Acceptance tests and visual artifacts: `npm run typecheck`; `npm run lint`; `node --import tsx --test tests/sensory-cortex-lu-02.test.ts tests/sensory-cortex-contracts.test.ts`. Tests assert every catalog component id has a mesh id, exact SKUs stay null, and the case family envelope is not copied into installed dimensions. Real Chromium contact sheet plus exterior, cutaway, and exploded screenshots at desktop and mobile widths under `docs/sensory-cortex/artifacts/lu-02/`, with viewport, browser, and SHA.
Report: SHA, draft PR, changed paths, test outputs, unresolved data, rollback, next task.

### LU-04

TASK ID / owner: LU-04 / hardware evidence and manuals
Pinned base SHA / dependency PR: integration base `57f19216b9f0687f6b67d37e8dcae31578ebf812`; contract baseline `52b1feb683b366725ae9299bc6c99dee1639ebff`; draft PR targeting `sensory-cortex/luma-foundation`; dependency PR #244
Read only relevant sections + named files: docs/sensory-cortex/PC_EXHIBIT.md reference index, CONTRACTS.md implemented module, `data/sensory-cortex/seed.json`, `SensorySeedSchema`
Owned paths: `data/sensory-cortex/**`; `docs/sensory-cortex/evidence/**`; `tests/sensory-cortex-lu-04.test.ts`; `docs/sensory-cortex/artifacts/lu-04/**`
Implement: extend the seed only with facts that `parseSensorySeed` already accepts. Keep an unresolved-SKU queue in `docs/sensory-cortex/evidence/`. Separate owner statements, historical video notes, and manufacturer-family URLs. Record link status without changing `linkChecked` to true unless a fresh fetch is described in the evidence note. CPU naming stays owner-reported until a redacted system inventory exists. Galaxy light and light bar remain `autonomous-native`.
Explicit exclusions: edits to `lib/sensory-cortex/contracts/**`; invented SKUs, GPIO, voltages, or geometry; flipping `geometryMeasured`, `publicMediaApproved`, or `historicalConfigurationVerified` (those need a SC-00 version bump); copying the private video file or its filename into public JSON; hub and scene code
Acceptance tests and visual artifacts: `npm run typecheck`; `npm run lint`; `node --import tsx --test tests/sensory-cortex-lu-04.test.ts tests/sensory-cortex-seed.test.ts tests/sensory-cortex-contracts.test.ts`. Tests call `parseSensorySeed` and `publicDocumentIssues` and assert no new exact SKU without `verified-installation`. Real Chromium screenshot of `/sensory-cortex/luma` showing the inventory still labels unknowns, desktop and 320px, saved under `docs/sensory-cortex/artifacts/lu-04/`.
Report: SHA, draft PR, changed paths, test outputs, unresolved data, rollback, next task.

### SC-01

TASK ID / owner: SC-01 / Sensory Cortex hub and narrative
Pinned base SHA / dependency PR: integration base `57f19216b9f0687f6b67d37e8dcae31578ebf812`; contract baseline `52b1feb683b366725ae9299bc6c99dee1639ebff`; draft PR targeting `sensory-cortex/luma-foundation`; dependency PR #244
Read only relevant sections + named files: docs/sensory-cortex/FRONTEND_SPEC.md (hub and composition), ADR-001.md (routes), `app/sensory-cortex/page.tsx`, `experiencePolicy`
Owned paths: `app/sensory-cortex/page.tsx`; `components/sensory-cortex/hub/**`; `tests/sensory-cortex-sc-01.test.ts`; `docs/sensory-cortex/artifacts/sc-01/**`
Implement: hub art direction and narrative using the existing Geist type and cyan, violet, and rose palette. Keep links to `/photography`, `/rotation`, `/sensory-cortex/luma`, and `/perceptual-cortex`. Introduce the line "From signals to sensations." State that the name is a portfolio metaphor. Desktop and mobile layout with no horizontal overflow at 320px, visible focus, and a real heading hierarchy. Do not add a canvas.
Explicit exclusions: `app/sensory-cortex/layout.tsx` (it would wrap Luma); `app/sensory-cortex/luma/**`; scene and PC components; seed; contracts; `siteNav.ts`; sitemap; photography and Rotation internals
Acceptance tests and visual artifacts: `npm run typecheck`; `npm run lint`; `node --import tsx --test tests/sensory-cortex-sc-01.test.ts`. Real Chromium on `/sensory-cortex` at desktop and 320px, keyboard focus across the four links, and a load of `/photography` and `/rotation` confirming those routes still render. Screenshots under `docs/sensory-cortex/artifacts/sc-01/` with viewport, browser, and SHA. Reduced motion has no essential motion to disable on the hub; record that check.
Report: SHA, draft PR, changed paths, test outputs, unresolved data, rollback, next task.

## Later tasks (do not start early)

LU-03, interaction. Depends on LU-01 and LU-02. Owns `components/sensory-cortex/luma/interaction/**` and `app/sensory-cortex/luma/page.tsx`. Implements room, select PC, exterior, cutaway or exploded, select component, evidence, and return, with one lazy canvas, keyboard and HTML fallback, and deep-link tests. Browser screenshots of each state, desktop and mobile, plus back/forward. Excludes contract edits, seed invention, and shared nav.

LU-05, signal lab. Depends on a working LU-03 slice. Owns `lib/sensory-cortex/dsp/**`. Pure modules, synthetic fixtures, numerical tests, and plots. Autonomous devices receive no command frames. Excludes copyrighted audio and raw biosignals.

LU-06, spatial editor. Depends on SC-00 and LU-01. Owns `components/sensory-cortex/luma/editor/**`. Draft transforms, undo, and import/export with the contract version. Unknown dimensions stay null. Excludes rewriting historical evidence in place.
