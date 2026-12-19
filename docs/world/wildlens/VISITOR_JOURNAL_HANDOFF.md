# Visitor field journal integration handoff

Status: isolated implementation, **not yet integrated into WildLens camera or WorldHome**.
Base: `32d5003d5c8a72a5d2fd637fb315b2316b51deb2` (unified scooter/wildlife release candidate).
The canonical `docs/world/wildlens/CONTRACTS.md` was not available at implementation time; this document is a provisional adapter handoff, not a replacement contract.

## Integration boundary

- `lib/world/wildlens/visitorJournal.ts` exports `VisitorJournal`, `JournalCapture`, `JournalAnimal`, `JournalRegion`, and pure progress/filter/usage/export functions.
- Map the canonical capture result to `{ id, capturedAt, regionId, animalIds, image }` only at the capture adapter. Time is epoch milliseconds; image is an existing JPEG, PNG or WebP Blob. Do not generate a species ID or infer a region. A repeat photo needs its own capture ID; duplicate capture IDs are rejected.
- Call `await journal.save(mappedCapture)` after successful capture; handle typed `JournalError` and native browser storage errors in the shutter UI. Only report saved after transaction completion.
- Mount `WildLensVisitorJournal` with `open`, `onClose`, approved animal and region catalog arrays, the shared `journal` instance and a `revision` counter incremented on successful saves. Provide the camera/journal button and world input suspension through the agreed UI controller. Native modal focus and Escape behavior are present, but world-level input capture must be checked in the integrated build.
- Global progress counts unique known IDs. Regional progress counts a species only when the photo was captured in its cataloged region. Unknown IDs remain available in saved photos but do not count as catalog discoveries. Deleting the last qualifying photo removes its progress. These semantics need confirmation against the canonical contract.

## Storage and privacy

IndexedDB `wildlens-visitor-journal`, schema 2, store `captures`; v1 records are retained while v2 adds date, region and multi-entry animal indexes. Saves check limits and insert in one read-write transaction. Limits: 200 records, 32 MiB image payload total, 2 MiB per image. Metadata is also bounded by ID length and number of animal IDs; browser overhead and browser-level eviction are not controlled by these limits. No automatic deletion, analytics, external requests or server sync. Deletion is explicit. Export downloads a versioned JSON file with original image bytes encoded as base64; no import UI is supplied. Export is not a substitute for clearing capacity. Browser data clearing/private mode can remove journal data.

The panel follows existing world dark teal / cream / gold styles, uses native dialog, accessible labels, status/error states, confirmation before deletion, responsive tiles, paging (12 photos) and revocable Blob URLs.

## Qualification

- `npm test` includes `tests/wildlens-visitor-journal.test.ts` (five pure model fixtures).
- Real-browser fixture: `tests/fixtures/wildlens-journal.browser.ts` exports `runJournalBrowserFixtures()`. Compile with the storage module using TypeScript (DOM + ESNext libraries) and serve as ES modules on a test origin; invoke the exported async function in the browser. If serving compiled modules directly without a bundler, add .js to the emitted relative module specifier. The fixture uses an isolated randomly named database and deletes it afterwards.
- Verified locally: strict TypeScript compilation for the storage module, model tests and browser fixture; 5/5 Node tests passed on byte-identical Git blobs.
- Browser execution attempted but Chromium navigation to the local fixture origin was blocked by administrator policy; migration, persistence and concurrency behavior remain unverified at runtime. Full repository typecheck, lint, production build, mobile visual checks and end-to-end input/focus tests were not run.
- Before integration: reconcile the shared contract and catalog, wire capture/open callbacks, run browser fixture and UI interaction tests on mobile and desktop, and qualify with full site CI. No renderer, physics, geometry or existing world files were changed.
