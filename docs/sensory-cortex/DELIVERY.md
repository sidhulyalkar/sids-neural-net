# Agent work packages and delivery gates

## Coordination
Integration lead (GrokBot) selects latest compatible base by inspecting master and active draft PRs, pins commit SHA, records branch inventory and merge dependencies. Recent concurrent work includes WildLens, travels, photography/ski archive. Do not assume master includes those branches; use isolated feature worktrees, never overwrite other work, never force-push shared branches, never merge production. Initial branch contains isolated starter routes and documents. Compare to chosen base and cherry-pick/rebase only intended changes; resolve overlap with owner. One integration owner controls shared navigation and route metadata. No broad dependency upgrades.

SC-00 pinned that base and recorded the decision in ADR-001.md, the file matrix in OWNERSHIP.md, and the running status in LEDGER.md. Parallel workers branch from the foundation SHA in the ledger. They do not rebase onto WildLens, travel, ski, or Rotation heads.

## Work packets
| ID | Owner / scope | Dependency | Deliverable / exit gate |
|---|---|---|---|
| SC-00 | architect | none | baseline inventory, ADR on routing and compatibility, approved versioned schemas and validator, fixtures; unit tests for graph/provenance |
| SC-01 | content + design | SC-00 | hub art direction, sensory navigation, archive links, page narrative; desktop/mobile screenshots, no regression of photo or Rotation pages |
| LU-01 | geometry artist | SC-00 | original UCSD room scene, deterministic reference camera, seven panels, strip path, displays/desk/PC exterior, approximations tagged; day/night renders match visible arrangement |
| LU-02 | PC asset specialist | SC-00 | reusable case + child models, procedural placeholders where unknown, separate materials/LOD, IDs/anchors/bounds, actual contact sheet of parts; no unlicensed assets |
| LU-03 | interaction engineer | LU-01/02 | single canvas focus/return, case cutaway/explosion, inspector, accessible fallback; keyboard/mobile/deep link tests |
| LU-04 | data/reference agent | SC-00 | catalog, authoritative manuals with link status, unresolved SKU queue, owner and vendor evidence separate; no fabricated model |
| LU-05 | DSP engineer | SC-00 | inspect audioFeatures/fusion/replay and share only suitable pure modules; synthetic fixtures, plots and deterministic lighting frames; numerical tests |
| LU-06 | editor engineer | SC-00, LU-01 | surface anchors, transforms, numeric editing, ruler, collision advisory, undo, local save/export/import; corruption and unknown dimension tests |
| LU-07 | evidence/recovery | owner files | private archive procedure, sanitized source diff, verified wiring and power; no electrical assumptions or raw media publication |
| LU-08 | QA/performance | integrated slice | keyboard/mobile/accessibility, real browser screenshots, fallback, performance traces, privacy/media review, cross-route regressions; draft Vercel preview |
| SC-02 | integration lead | SC-01, LU-03, QA | central nav label -> Sensory Cortex, old links preserved, update sitemap/atlas/search metadata as appropriate after reconcile; no other agent edits shared routes |

Ownership proposal: docs/sensory-cortex and lib/sensory-cortex/contracts (SC-00); app/sensory-cortex/page.tsx, components/sensory-cortex/hub (SC-01); components/sensory-cortex/luma/scene and approved asset directory (LU-01); components/sensory-cortex/luma/pc (LU-02); inspector/interaction (LU-03); data/sensory-cortex (LU-04); lib/sensory-cortex/dsp (LU-05); editor (LU-06). Define imports in CONTRACTS before workers code; only one writer per file. QA and integrator own test integration and shared routing. Agents can report blockers instead of inventing facts.

## Releases
R0: starter route, data and docs, no WebGL or hardware. R1: historical scene + full clickable PC inspection, no local hardware dependency. R2: signal lab + replay + editor. R3: recovered original code/current room and verified docs. R4: optional private orchestration and noninvasive research. Do not block R1 on R3. Publish honest placeholders only when they add value. Prioritize one polished vertical slice over breadth.

## Qualification
At each slice run focused tests; before integration npm run typecheck, npm run lint, npm run test, npm run build, npm run check:bundle where applicable. Confirm actual scripts and CI on chosen head. Report baseline failures separately, never skip or weaken checks to achieve green. Use real Chromium/WebKit/mobile if available; record viewport, browser, device, build SHA, screenshots for hub, room daylight/night, PC interior/exploded, missing data, fallback, mobile, keyboard focus. Explicit manual review of geometry, clipping, contrast and legibility. Test route back/forward and repeated mount/unmount, context loss, denied media, no autoplay, no private fetches, no broken navigation. No screenshot = no visual qualification. No preview = no deployed claim.
Target initial non-3D hub/HTML useful before JS, lazy 3D bundle, 55–60 FPS desktop and >=30 FPS mobile on documented hardware, adaptive DPR <=1.5 default, instanced LEDs, few real lights, selective bloom, pooled allocations, model/texture budgets measured against existing site. Pause offscreen, dispose geometry and workers. Profile p50/p95 frame time plus memory across repeated route navigation; don't treat targets as results. Use bounded scene size and fallback on low capability.
Security/repro: no external device controls, no raw private media, no copyrighted track audio, no unsafe flash; verify license manifest and asset provenance, scan JSON exports, validate imports and URLs, no fake metrics.

## Required agent handoff
Return task ID, base/head commit, PR URL, changed paths, contract version, summary, tests exact commands/results, visual artifacts and measured performance if relevant, remaining unknowns, integration dependencies, rollback steps, next scoped task. Mark NOT RUN explicitly; distinguish draft/qualified/merged/deployed. Integrator checks actual CI and diff before advancing. No asynchronous promises or claiming another agent performed work without evidence.
