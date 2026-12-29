# Cross-branch integration register — 2026-12-03

This is a release coordination record, not a canonical WildLens interface or permission to deploy. All SHA pins are snapshots; re-resolve heads and compare before any port. Never reset or force-push the parallel feature branches.

## Baseline and branch graph

- Last fully automated-qualified island: PR #227, `c50792e93a127c5078fcf0cb8d94f275acf322e9`, 10/10 workflows, 1,342 unit passes (3 skipped), 48 scooter tests, six activity browser cases, final world draw audit 99 (<100). Physical-device acceptance still outstanding.
- Lifecycle: PR #228 corrected head `2139031232e276f4aee08d1be86ff6f58874a85f`; 7/10 workflows passed, 3 running at review. Original head failed compilation; do not reuse it.
- Predictive museum: PR #229 `06c28b3856f9a5c897e6272d22c7c35eb5e91334`; gallery, mobile snorkeling and FRONTIER workflows passed; remaining qualification pending. Base for this reconciliation.
- Production master snapshot `b064705ebfcebcd093f9127f270aeeef81d82369`: one commit ahead on the production side; common ancestor `99a50f1694e7952029d31d11f4c00413343cadf7`. Island branch 336 commits ahead. GitHub compare returns at most 300 file entries: not an exhaustive release review.
- Two master-only FRONTIER JSON blobs have been ported byte-for-byte because both island blobs matched the common ancestor: discovery-ledger `e05603449abf8c5e5b8b8293010e8a62e370c66b`; latest `72c14b7fa01cf70c285a465d8b55d21db11f717c`. No other master files changed in this snapshot. This preserves content but does not merge master ancestry.

## Parallel work register

| Lane | Source pin | Delta / dependency | Integration status |
|---|---|---|---|
| Wildlife realism | #224 eda553d4a2701f62cb3d96901cfa83dc5376a588 | 12 wildlife files already selectively ported in #226, budgets fixed in #227 | Do not merge original branch wholesale |
| Wild animal photography | #210 b2fd45f6d76fc54cdb5046fa91dedcd7e7aabe0e | Published catalog source, 71 animal records, 79 photos; depends on #205 marine lineage | Preserve stable IDs and identification confidence |
| Travel | #213 258ab757622869c5da6991f6782315e93c793922 | Stacked on #210; includes marine and photography ancestors | Reconcile entire content chain once, review binaries, package changes and route links |
| WildLens archive | db3cc5183284d380ee30ea2a9da72974f4a635d8 | 4 files, 1 commit beyond #213; provisional snapshot | Block on canonical contract and privacy review |
| WildLens visitor journal | 6fc1888400d656d5fd29f333292d85df57392004 | 6 files, 8 commits beyond #226 head 32d5003; no existing renderer files modified | Block on canonical contract and real IndexedDB browser fixtures |
| WildLens core and UI | No published branch discovered at review | Capture/identity/interaction contracts; renderer bridge | Do not invent interfaces or claim integration |
| Ski video cinema | #212 8032946967a5740d190fe16d41af4b5bd643f288 | #211 R2 publisher, #208 ski content; shared photography navigation | Independent route/content integration after photography reconciliation; no media upload |

## Ordered integration plan

1. Freeze the #227 baseline. Qualify #228 and #229 on exact commits. This branch may be used as the next integration target only after its own checks pass. Recheck master and all branch heads at every integration boundary. Preserve unrelated upstream work.
2. Import photography/marine/travel once on a separate staging branch. Review binary asset paths, privacy approval, package/lockfile changes, content routes, links and sitemap. The travel lineage is 32 commits ahead and 337 behind #229 at this snapshot; blindly replacing the repository is unsafe. Compare both directions; enumerate commits or file sets beyond the compare limit.
3. Obtain the actual agreed WildLens CONTRACTS.md from the coordinator. It was absent in the journal and unified island refs checked; both handoffs expressly provisional. Reconcile identity, habitat mapping, capture metadata, confidence and progress semantics before adapting either implementation. Do not treat the handoffs as final specifications.
4. Integrate archive's four-file delta on top of its approved data sources. Require exact stable animal IDs, explicit no-match representation, no private originals or guessed travel locations. Verify public link/asset coverage.
5. Integrate the six-file visitor journal delta separately, then attach the shared capture adapter and UI once the contract exists. Require typed errors, bounded transactional storage, repeat captures, deletion/export, migration and world input suspension. Run actual IndexedDB browser fixture, including concurrent writes, quota and v1 migration. No uploads or telemetry of visitor imagery.
6. Renderer owner integrates the capture bridge in one reviewed change. Other feature work must use explicit ports and avoid modifying the frame loop independently. Capture is on demand; normal rendering must not enable preserveDrawingBuffer globally, add full-frame readbacks or allocate capture buffers every frame. Validate exact camera/capture semantics with the core owner before choosing implementation. No fabricated animal IDs from mesh names.
7. Qualify the combined world and photography routes; only then add further predictive resource scheduling, media upgrades and optional sports mechanics.

## Shared budgets / ownership

- Preserve <320,000 habitat vertices and <100 calls in the existing final world scenario. Keep collision, simulation tick and visual presentation clocks separate.
- Keep normal-frame work bounded; no journal DB queries, image encoding, capture copies or network lookups in the ordinary render loop. A camera overlay is UI state; graphics capture is an explicit event.
- Keep museum HD caps 4 desktop / 2 mobile and concurrent HD decoders 2. New media route players must not compete with hidden world rendering; verify page lifecycle and pause.
- Scooter visual residency <=1 per world; detachment on exit and disposal at teardown. Every new asset owner documents acquisition, suspension, eviction and context loss. A retained resource is not a memory leak when bounded and released.
- Journal handoff proposes 200 records, 32 MiB aggregate image payload, 2 MiB per image; subject to canonical reconciliation. Browser overhead and storage eviction remain separate.
- Keep user images local by default, no hidden capture, no new tracking.

## Release acceptance

Every combined candidate needs exact-head typecheck, lint, production build, full unit suite, security audit and all integrated activity/cairn/gallery/mobile/snorkeling/scooter browser gates. Add capture isolation, focus/keyboard restoration, IndexedDB and archive coverage checks when WildLens is integrated. Preserve current FRONTIER content checks. Record resource lifecycle traces, regional frame p50/p95, transition spikes, render submissions, geometry/texture counts and sample sizes. CPU render-submit duration is not GPU time. Physical GPU acceptance and actual visual review remain required. No production merge or promotion authorized by this record.

## Follow-up qualification and automated preflight

At the 15:34 PT review, exact #228 corrected head passed 10/10 workflows, #229 passed all 9 triggered workflows, and #230 passed its three content-oriented workflows. #229 did not independently trigger the scooter workflow; #228 did. The canonical WildLens contract was still absent in the archive, journal, travel and staging refs checked. No camera/core branch was discovered. Do not silently substitute a provisional handoff.

Run `python3 scripts/audit-cross-branch-integration.py --output /tmp/iland-preflight.json` from a full Git clone with authenticated read access to origin. The workflow checks the exact candidate head and fetches each source into disposable local audit refs. It inventories full-history changed paths, same-content versus divergent overlaps, shared paths, public media paths, actual git merge-tree conflicts and contract presence. No source checkout or code execution, no remote ref writes or merge commits. A clean merge-tree is not privacy or release approval; the report is informational and does not merge a lane. Refresh it before integration. The travel lineage also contains concerts, lineups, music and associated assets: scope and privacy review are necessary before importing the entire ancestry. The full travel comparison includes 291 changed paths at this review.
