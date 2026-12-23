# Integrated iLand release register (2026-12-08)
Baseline #254 `9731700fe41a73ec22c82496765070d781c352be` (7/7 triggered workflows succeeded). Inherited #253 7d4d607c (10/10) and #252 68a2421b (9/9 Actions runs observed, additional PR checks not counted here). Keep exact ancestry; no rebase of other agents' work. 
| Workstream | Source | State | Next owner |
|---|---|---|---|
| Sports, terrain, museum/gallery, travel | #237 onward | inherited; existing regression gates | coordinator |
| Camera and positive pika | #242 | 11/11 on baseline | QA |
| Journal/comparison/expeditions | #243 corrected 0557b1ff | 9/9 | UI |
| Visual Cortex archive & site links | #251/#252 | integrated draft; owner release review outstanding | archive lead |
| Arcade lineup posters | #253 | 10/10 | arcade lead |
| Camera HUD, Q/E, Space | #254 | 7/7, visual native-device review outstanding | UI |
| Shared roster + existing sea-lion registration | this draft | implemented source, no fresh CI or actual underwater positive yet | coordinator + QA |
| Sloth and scarlet macaw | #254 handoff | rendered but not registered; expressive redesign outstanding | Astra |
| Eagle ray | existing artwork | not registered; honest site link | marine owner |
| Eagle/newt | #245 packets | proposed | Astra after rainforest |
| Luma/Sensory Cortex | #244/#246/#247/#248/#250 | separate lane; no shared navigation integration assumed | sensory lead |

## Integration protocol
1. Pin active branch and fetch exact head; compare before porting. Owner of worldRenderer/captureRoster/installed ID file is coordinator only. Other agents deliver isolated modules or diff proposals.
2. Installed roster is explicit and small: src/data/wildlensInstalled.ts -> lib/world/wildlens/captureRoster.ts; renderer target owners must agree with set, tests instantiate alpine + marine owners. Keep proposals in pilotCatalog, not in active UI denominator. A registered instance may still require positive actual-island and visual qualification. Update reverse links only with runtime wiring. Do not mark planned inventory installed.
3. For each new family, require instance/part identity, correct visible subject, owner evidence confidence and relationship, actual positive + negative captures, decoded owner thumbnail, journal/expedition behavior, no budget/physics regressions. Maintain <100 draws and <320k habitat vertices in established scenario. Keep source of authoritative shutter region explicit; south-channel uses south-shore.
4. Run exact-head typecheck, strict lint, focused and full tests, build, all relevant browser gates. Broaden trigger paths for new family modules. Record actual evidence and metrics in DEVELOPMENT_LEDGER; never inherit green status across a changed commit.
5. Preview only, verify Vercel exact SHA + READY. No production promotion without Sid's approval. Owner to review archive/travel privacy and incomplete ski release. 
## Next concrete tasks
Astra: sloth and scarlet macaw independent anatomy/eye rig, actual perch and separate animal-only capture geometry, seven-view rendered evidence. UI lane: grid toggle and review usability; QA: underwater positive sea lion and negative seal/occlusion tests, actual hare positive, native hardware. Coordinator: integrate qualifying family modules into shared roster, reconcile #245 documents when necessary, then expand verified fauna. No fabricated progress or photos.
