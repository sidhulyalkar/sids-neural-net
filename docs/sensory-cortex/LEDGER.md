# Sensory Cortex / Luma progress ledger

Updated: 2026-12-29 by LU-03, after SC-00, SC-01, LU-04, LU-01, and LU-02.
Integration base (master): `57f19216b9f0687f6b67d37e8dcae31578ebf812`
Foundation seed commit: `b36774e8ec1fa0bfdafbc62776e7fbddaac246c1`
Contract baseline: `52b1feb683b366725ae9299bc6c99dee1639ebff`
Contract version: `sensory-cortex.v1`
Seed schema version: `1`
Draft PR: https://github.com/sidhulyalkar/sids-neural-net/pull/244
Production: not merged, not deployed.

Branch new work from the tip of `sensory-cortex/luma-foundation`, which is this pin commit or a later integrator ledger update. The contracts were introduced in `52b1feb683b366725ae9299bc6c99dee1639ebff`. Do not branch from master alone.

## Tasks

| ID | Status | Depends on | Writes | PR | Acceptance |
|---|---|---|---|---|---|
| SC-00 | draft, in review | none | contracts, ADR, ownership, ledger | #244 | local suites recorded below; browser NOT RUN; CI audit still red for a pre-existing advisory |
| SC-01 | draft | SC-00 | hub page and hub components | [#247](https://github.com/sidhulyalkar/sids-neural-net/pull/247) | local suites and Chrome captures below; not merged |
| LU-01 | draft | SC-00 | historical room scene | https://github.com/sidhulyalkar/sids-neural-net/pull/248 | local suites and Chromium captures below |
| LU-02 | draft | SC-00 | PC geometry | #250 | local typecheck, lint, and npm test passed; fidelity recapture in artifacts/lu-02 |
| LU-04 | draft | SC-00 | seed content and evidence notes | #246 | local suites and Chromium captures recorded below |
| LU-03 | draft | LU-01, LU-02, LU-04, SC-01 | Luma interaction and `luma/page.tsx` | [#260](https://github.com/sidhulyalkar/sids-neural-net/pull/260) | local suites, Chrome flow, and `npx next build` after the master snapshot and LU-02 Frontier fix |
| LU-05 | blocked | LU-03 | `lib/sensory-cortex/dsp/**` | none | do not start until the LU-03 slice is reviewed |
| LU-06 | blocked | SC-00, LU-01, LU-03 slice | editor | none | do not start until the LU-03 slice is reviewed |
| LU-07 | waiting on owner | Raspberry Pi image | private recovery, not this repo's public tree | none | frontend is not blocked |
| SC-02 | blocked | SC-01, LU-03 | site nav, atlas, sitemap | none | do not start |

## SC-00 acceptance

Met on the SC-00 commit, observed locally:

- `data/sensory-cortex/seed.json` parses through `parseSensorySeed`.
- `projectSeedCatalog` validates against `SensoryCatalogSchema`.
- Galaxy light and light bar are `autonomous-native` and reject simulation and physical command frames.
- Exact SKUs, installed dimensions, transforms, voltages, and GPIO are absent from the projection.
- Case family envelope is tagged `manufacturer-family-reference`, axis order unverified, and does not prove installation.
- ADR-001.md, OWNERSHIP.md, and this ledger are in the branch.

Commands observed:

| Command | Result |
|---|---|
| `npx tsc --noEmit --pretty false` | exit 0 |
| `npm run lint` (`eslint . --max-warnings=0`) | exit 0 |
| `npm test` (`node --import tsx --test tests/*.test.ts`) | exit 0, 673 pass, 0 fail |
| `node --import tsx --test tests/sensory-cortex-contracts.test.ts tests/sensory-cortex-seed.test.ts` | exit 0, 9 pass, 0 fail |

Not run, and not claimed:

- `npm run build`
- `npm run check:bundle`
- Browser screenshots, desktop or mobile. SC-00 does not change rendered UI. Downstream briefs require those captures.
- A green GitHub `production-gate`. On foundation commit `b36774e8ec1fa0bfdafbc62776e7fbddaac246c1`, job `production-gate` (run 47698456423) and job `literal-head-qc` (run 47698456421) failed at `npm audit --omit=dev --audit-level=high` because the existing lockfile reports critical `cross-spawn` and moderate `next` advisories. Vercel Preview Comments succeeded. SC-00 does not change dependencies, so this audit failure remains.

## SC-01 acceptance

Observed on hub commit `b6421af29343e85322b4e5dc42091bd378b2681c`, branched from foundation tip `b9119a49fa02ac4af012166da61dd00f03352cb7`. Contract baseline remains `52b1feb683b366725ae9299bc6c99dee1639ebff`. Draft PR: https://github.com/sidhulyalkar/sids-neural-net/pull/247 targeting `sensory-cortex/luma-foundation`. Not merged. Not deployed.

The hub reads `experiencePolicy`, `parseSensorySeed`, and `projectSeedCatalog` (`sensory-cortex.v1`). Device names and statuses on the page come from that catalog. The UCSD and current-home snapshots stay separate. NeuroSky and the Raspberry Pi are not members of `ucsd-v1`. Geometry, public media, exact SKUs, signal edges, and power edges stay unasserted. The seven-panel count is labeled as a repeated visual observation, not a measured plan.

Commands observed after the final hub edit:

| Command | Result |
|---|---|
| `npx tsc --noEmit --pretty false` | exit 0 |
| `npm run lint` (`eslint . --max-warnings=0`) | exit 0 |
| `npm test` (`node --import tsx --test tests/*.test.ts`) | exit 0, 677 pass, 0 fail |
| `node --import tsx --test tests/sensory-cortex-sc-01.test.ts` | exit 0, 4 pass, 0 fail |

Browser, observed in headless Google Chrome 157.0.8103.50:

- `/sensory-cortex` at 1280×800 and 320×720. `scrollWidth` equaled `clientWidth` at both.
- Tab reached `/photography`, `/rotation`, `/sensory-cortex/luma`, and `/perceptual-cortex` at both widths. Focus outline was 2px solid `rgb(102, 227, 255)`.
- Reduced motion left the hub content in place. The hub has no camera and no animated lighting.
- `/rotation` rendered its heading at both widths.
- `/photography` served the existing page. Its motion header stayed at opacity 0 in this headless session, so the unmodified screenshot is dark. Revealing that opacity showed the archive. Photography source was not edited.

Captures and the opacity note are in `docs/sensory-cortex/artifacts/sc-01/`.

Not run, and not claimed: `npm run build`, `npm run check:bundle`, WebKit, a physical device, production deploy.

## Excluded heads (do not rebase onto these)

Recorded 2026-12-06. Details are in ADR-001.md.

- WildLens #243 `81910bf9f861`, #242 `89abda901df6`
- Travels #213 `f46e17fa1e5e`
- Ski highlights #208 `7364188dcfde`
- Marine #205 `888a25f578d8`, wild animals #210 `b2fd45f6d76f`
- Rotation #3 `3ddbb7d8e0f351a6b5af16c49cfc698708f54c82` (the `/rotation` route on master is already the preserved page)

## Unresolved facts

These stay unknown. Later tasks may not fill them without new evidence that passes the contract.

- Installed case SKU and color; axis order of the 520 × 245 × 520 mm family envelope
- GPU board partner, SKU, dimensions, power connector
- Motherboard GAMING versus GAMING II, revision, BIOS
- Whether the installed CPU string is Ryzen 5 5600XT, and when it was installed
- Memory module count, capacity per module, part numbers, speed, slots, RGB
- SSD and HDD manufacturer, model, interface, mount
- TP-Link model and hardware revision
- Lian Li cable generation, connector, and controller
- PSU and cooler identity
- Lucas figure manufacturer and a rights-cleared asset
- Current versus historical fan configuration
- Monitor models and resolutions
- Room dimensions, desk height, LED pixel count, strip voltage
- Galaxy and light-bar sensing mechanism
- Raspberry Pi image, GPIO map, and original DSP parameters

## Rollback

Revert the SC-00 commits on the draft branch. Keep `b36774e8ec1fa0bfdafbc62776e7fbddaac246c1` if the seed and narrative docs should remain. No production rollback is required.

## LU-04 acceptance

Appended 2026-12-06 by LU-04. Base remains `b9119a49fa02ac4af012166da61dd00f03352cb7`. Contract baseline remains `52b1feb683b366725ae9299bc6c99dee1639ebff`. Evidence commit `fcbc0307380196b7de630067c24fed6541e389fc`.

Observed locally on that commit:

- `parseSensorySeed` accepts the updated seed. `publicDocumentIssues` is empty for the seed and the projected catalog.
- Exact SKUs stay null. Storage, the PSU, and the cooler have no reference URLs. Galaxy light and the light bar stay `autonomous-native`.
- Family manuals and the unresolved queue are in `docs/sensory-cortex/evidence/`. Catalog `linkChecked` stays false; the fetch note is in that folder.

Commands observed:

| Command | Result |
|---|---|
| `npx tsc --noEmit --pretty false` | exit 0 |
| `npm run lint` (`eslint . --max-warnings=0`) | exit 0 |
| `node --import tsx --test tests/sensory-cortex-lu-04.test.ts tests/sensory-cortex-seed.test.ts tests/sensory-cortex-contracts.test.ts` | exit 0, 14 pass, 0 fail |
| `npm test` (`node --import tsx --test tests/*.test.ts`) | exit 0, 678 pass, 0 fail |

Chromium captures, details opened, label bar shows viewport, browser, and `fcbc0307380196b7de630067c24fed6541e389fc`:

- Desktop viewport 1440×900, image 1440×3275, horizontal overflow 0. `docs/sensory-cortex/artifacts/lu-04/luma-desktop-1440x900-chrome157-fcbc0307.png`
- 320×900 viewport, image 320×7314, horizontal overflow 0. `docs/sensory-cortex/artifacts/lu-04/luma-mobile-320x900-chrome157-fcbc0307.png`
- Browser string from `google-chrome --version`: Google Chrome 157.0.8103.50. DevTools `Browser`: Chrome/157.0.8103.50.

Not run, and not claimed:

- `npm run build`
- `npm run check:bundle`
- Merge or production deploy

`next dev` printed a Next.js security advisory and an upgrade command. Dependencies were not changed.

LU-04 rollback: revert the LU-04 commits on this draft branch. The foundation tip and the SC-00 contracts stay. No production rollback is required.

## LU-01 acceptance

Updated: 2026-12-06. Scene commit `806ade279e7f4cf349f408a5b342d1ef6332d8bf` on `cursor/lu-01-historical-room-9646`, branched from foundation tip `b9119a49fa02ac4af012166da61dd00f03352cb7`. Draft PR: https://github.com/sidhulyalkar/sids-neural-net/pull/248 against `sensory-cortex/luma-foundation`. Contract baseline remains `52b1feb683b366725ae9299bc6c99dee1639ebff`. Not merged. Not deployed.

The dev route `/sensory-cortex/luma/dev/room` mounts one lazy canvas. Estimated poses are tagged `estimated` and `approximation: true`. The historical fixture is not mutated. Pixel count stays null. The galaxy sample function takes no command frame.

Commands observed on this commit:

| Command | Result |
|---|---|
| `npx tsc --noEmit --pretty false` | exit 0 |
| `npm run lint` (`eslint . --max-warnings=0`) | exit 0 |
| `npm test` (`node --import tsx --test tests/*.test.ts`) | exit 0, 677 pass, 0 fail |
| `node --import tsx --test tests/sensory-cortex-lu-01.test.ts tests/sensory-cortex-contracts.test.ts` | exit 0, 11 pass, 0 fail |

Chromium screenshots, HeadlessChrome, SwiftShader, labeled in the page with viewport, browser, mode, and `806ade279e7f4cf349f408a5b342d1ef6332d8bf`, are in `docs/sensory-cortex/artifacts/lu-01/`. `documentElement.scrollWidth` matched the viewport at 1440 and at 320.

Frame timing on this VM's software WebGL, not a desktop GPU: the 320×780 daylight view completed one 30-frame window at about 102 ms average with 77 draw calls. A 1440×900 window did not finish 30 frames within 8 seconds, so no desktop frame time is claimed. Reduced motion uses a demand loop, so it does not produce a running average. `npm run build` and `npm run check:bundle` were not run.

### Fidelity pass

Scene commit `d3cae0914022bf8a5fb6280fbd63fd2460a58dc8`, capture commit follows on the same branch. The galaxy is an additive star field with a soft falloff instead of a hard disc. The perimeter strip is a slim channel plus instanced light pools. Night is a dim room lit by the panels, strip, displays, fans, and galaxy. Two realtime lights remain. Bloom stays on the high tier at night. Low tier still drops bloom, shadows, and contact shadows.

Commands re-run after the fidelity edits, before the capture commit:

| Command | Result |
|---|---|
| `npx tsc --noEmit --pretty false` | exit 0 |
| `npm run lint` | exit 0 |
| `npm test` | exit 0, 677 pass, 0 fail |

New captures are labeled `9c68d5882514cefd1682df887fdd523dd27edd09`. The previous night frame is `desktop-night-before-1440x900-chromium-806ade27.png`. On SwiftShader, 12-frame windows measured about 506 ms desktop daylight, 415 ms desktop night, 214 ms at 320 daylight, and 184 ms at 320 night. The earlier 320 daylight window was about 102 ms. Draw-call samples in this pass stayed at 1 and are not a scene total; the prior trusted count was 77 on 320 daylight. The dev route hides the Next indicator. No dependency upgrade.

## LU-02 acceptance

Draft on the worker branch, not merged, not deployed. The modular PC exhibit is procedural geometry keyed by catalog id. Exact SKUs stay null. The case family envelope is presentation scale only and is not copied into `installedDimensionsMm`. Exploded offsets are not written to `localTransform`.

Chromium screenshots and SwiftShader frame samples are in `docs/sensory-cortex/artifacts/lu-02/`. Those frame times are software WebGL, not a discrete GPU measurement. The fidelity recapture labels each view with viewport, browser, and commit `ad61c91983c7a90a0e1cab5a0397260a0a1fdb80`.

## LU-03 acceptance

Draft on `cursor/lu-03-luma-integration-b324`, PR [#260](https://github.com/sidhulyalkar/sids-neural-net/pull/260). Not merged. Not deployed.

Pinned inputs:

- Foundation tip `b9119a49fa02ac4af012166da61dd00f03352cb7` (`sensory-cortex/luma-foundation`, PR #244)
- LU-01 `4ad844f4da9e74497b1bae2648d7316676264066` (PR #248)
- LU-02 `a8ef5b2713ca8735a46ef69727cb22175f5853a4` (PR #250), including the owner Frontier prerender fix
- LU-04 `916cfc4b1dc4b838c2ad8d1550b603d9c2dca4a4` (PR #246)
- SC-01 `e29a6d6b6b46bf9180a662a30029b77a782b4e4e` (PR #247)
- Contract version remains `sensory-cortex.v1`. Contracts and seed schema were not redesigned.

The public page `/sensory-cortex/luma` keeps a server-rendered introduction and inventory, then mounts one lazy experience. Room and PC canvases are not mounted together. URL state includes `view=pc`, `part=gpu`, and `pcView=rear`. Escape walks part, then PC, then room selection. Exact SKUs stay null. The Lian Li cables stay labeled `Lian Li Strimer family (generation unverified)`. The 24-pin is a 24-strand ribbon about 40 mm wide, and the GPU cable is a 10-strand ribbon. Both keep the wide face toward the glass and use a flowing emissive gradient that freezes when RGB is off or reduced motion is set. The rear view is marked `Illustrative routing, pending owner photos`, and the routing lives in `components/sensory-cortex/luma/pc/rear-routing.json`.

This branch merged `origin/master` at `f2a76879a9927ded233c206f3859c62a6a55d514` for the 2026-12-28 Frontier snapshot, and merged LU-02 `a8ef5b27` so the owner Frontier change stays as written. Frontier code was not edited on this branch beyond that merge. Dependencies were not upgraded.

Commands observed after the Strimer and rear-tray fidelity pass:

| Command | Result |
|---|---|
| `npx tsc --noEmit --pretty false` | exit 0 |
| `npx eslint . --max-warnings=0` | exit 0 |
| `npm test` | exit 0, 707 pass, 0 fail |
| `npx next build` | exit 0. Compile, TypeScript, and static generation of 110 pages succeeded, including `/frontier`. The first invocation stopped after the successful export with Next.js `SecurityFatalError` asking to retry; the retry exited 0. Next.js also rewrote `tsconfig.json` during the build; that rewrite was discarded. |

Build artifacts observed after the successful retry:

- `.next/server/app/frontier.html` exists
- `.next/server/app/sensory-cortex.html` exists
- `.next/server/app/sensory-cortex/luma/dev/room.html` exists
- `.next/server/app/sensory-cortex/luma/page.js` exists, and `luma.html` was not present. The public Luma page reads `searchParams`
- `.next/server/app/sensory-cortex/luma/dev/pc/page.js` exists, and `pc.html` was not present. That harness also reads `searchParams`
- `.next/server/app/photography.html`, `rotation.html`, and `perceptual-cortex.html` exist

Browser: Chrome 157 headless, SwiftShader. The fidelity recapture ran against `next start` with `capture=1`. Captures and the flow notes are in `docs/sensory-cortex/artifacts/lu-03/`, labeled `fb9f799a`. Desktop 1440×900 frame time was NOT MEASURED. Rear tray fill is in `CAPTURES.md`.

Not run, and not claimed: `npm run check:bundle`, WebKit, a physical GPU, merge to the foundation branch, or a production deploy.

LU-03 rollback: revert the LU-03 commits on this draft branch. The merged LU-01, LU-02, LU-04, and SC-01 commits can stay or be reverted with the branch. The foundation tip is unchanged. No production rollback is required.


