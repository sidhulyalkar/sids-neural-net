# Sensory Cortex / Luma progress ledger

Updated: 2026-12-06 by SC-00.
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
| SC-01 | ready | SC-00 | hub page and hub components | none | not started |
| LU-01 | ready | SC-00 | historical room scene | none | not started |
| LU-02 | draft | SC-00 | PC geometry | #250 | local typecheck, lint, and npm test passed; fidelity recapture in artifacts/lu-02 |
| LU-04 | ready | SC-00 | seed content and evidence notes | none | not started |
| LU-03 | blocked | LU-01, LU-02 | Luma interaction and `luma/page.tsx` | none | do not start |
| LU-05 | blocked | LU-03 | `lib/sensory-cortex/dsp/**` | none | do not start |
| LU-06 | blocked | SC-00, LU-01, LU-03 slice | editor | none | do not start |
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

## LU-02 acceptance

Draft on the worker branch, not merged, not deployed. The modular PC exhibit is procedural geometry keyed by catalog id. Exact SKUs stay null. The case family envelope is presentation scale only and is not copied into `installedDimensionsMm`. Exploded offsets are not written to `localTransform`.

Chromium screenshots and SwiftShader frame samples are in `docs/sensory-cortex/artifacts/lu-02/`. Those frame times are software WebGL, not a discrete GPU measurement. The fidelity recapture labels each view with viewport, browser, and commit `ad61c91983c7a90a0e1cab5a0397260a0a1fdb80`.

