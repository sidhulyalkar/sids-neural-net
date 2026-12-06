# WildLens development ledger

Compact shared state. One writer for `components/world/worldRenderer.ts`, the installed capture roster, the pilot catalog, and the sanitized evidence manifest. Do not merge to master from this ledger.

| Task | Owner | Base SHA | Reserved files | Status | Deps | Commit | Evidence | Blocker | Next |
|---|---|---|---|---|---|---|---|---|---|
| G0 | Lead/integration | `0557b1ff0d4ac2880632ba8714cda9f13993c493` | ledger and `docs/world/wildlens/evidence/g0-*` only | qualified | #242 `89abda901df6d4c7938d1d9c115ac1c4b1d7f1d7` | this commit | `evidence/g0-baseline-0557b1ff.md`; CI runs 47699928577–47699928735; opened alpine, skim, aerial, and gallery images | none for baseline choice | G1 sea lion registration on this SHA |
| G1 | Lead/integration (only renderer/roster writer) | `0557b1ff` | `worldRenderer.ts`, `worldSouthCoastalEcology.ts`, `lib/world/wildlens/pilotCatalog.ts`, `lib/world/wildlens/captureRoster.ts`, evidence manifest consumers, sea-lion tests and playtest | not started | G0 | | | | Register existing southeast-kelp sea lions only |
| G2 | Raptor engineer | must not use this branch’s renderer | additive eagle files only; do not edit `worldRenderer.ts`, roster, catalog, manifest, or south-coast ecology | no bald-eagle branch on origin at G0 refresh (`feat/eagle-ray-passage-v1` is the ray passage, not this task) | independent of G1 until integration | | | | Return seven renders and a proposed patch; lead integrates after qualification |
| G3 | QA/UI | #243 head | no renderer edits | parallel; hare positive is theirs | G0 | | | | Do not duplicate hare or camera-chrome audit here |

## G0 decision

Corrected #243 is the integration baseline. Nine of nine triggered workflows succeeded. Two snorkeling workflows stayed on the #242 result because those paths were not in the #243 diff. Histories were not merged. Sensory Cortex, concert, and ski-cinema branches were not pulled.

## G2 integration notes

When a qualified eagle branch exists, integrate one milestone: disjoint diff, no edits to south-coast batches, capture targets added only for the new rig’s own meshes, catalog row separate from `california-sea-lion`, and a fresh draw-call measurement in the qualified scenario. Do not treat `feat/eagle-ray-passage-v1` as the raptor reference.
