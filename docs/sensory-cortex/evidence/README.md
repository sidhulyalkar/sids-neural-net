# Hardware evidence notes (LU-04)

These notes sit beside `data/sensory-cortex/seed.json`. They do not change the contract. `parseSensorySeed` still accepts only the seed fields SC-00 defined: name, role, status, a nullable exact SKU, https reference URLs, verification strings, and a notes string.

Three kinds of statement are kept apart:

- **Owner statements** repeat what Sid reported. They are not measurements.
- **Historical video notes** describe the limits of the historical exterior footage. The private source filename is not copied into this folder or into the seed.
- **Manufacturer-family references** are pages or PDFs published by the manufacturer. A family page does not prove which variant is installed. `projectSeedCatalog` stores each seed URL with `provesInstallation: false` and `linkChecked: false`.

`linkChecked` stays false. `ReferenceDocumentSchema` allows only `false`, and the catalog projection hardcodes it. A fresh fetch is recorded in [manufacturer-references.md](manufacturer-references.md) instead of flipping that flag.

Exact SKUs stay null. `verified-installation` is not used. `geometryMeasured`, `publicMediaApproved`, and `historicalConfigurationVerified` stay false. Galaxy light and the desktop light bar stay `autonomous-native`.

The owner checklist is [unresolved-sku-queue.md](unresolved-sku-queue.md).

## Schema gaps to return to SC-00

The seed cannot store these without a contract change:

- Publisher, document title, retrieved date, and HTTP status on a reference. Provenance lives only in this folder.
- A checked-link flag. `linkChecked` is the literal `false`.
- An educational description that is not the part's evidence note. `projectSeedCatalog` copies `notes` into an evidence record whose source kind follows the part status, so manufacturer sentences in `notes` would be labeled owner statements, historical video, or none.
- A qualifier that a URL is one candidate generation rather than the part's reference. Every seed URL is projected as a reference for that part.
- A family product id that is explicitly not the installed SKU. Any non-null `exactSku` requires `verified-installation`.
- A URL or retrieved date on `EvidenceRecordSchema`. `timeOffset` is null, so a video timestamp cannot be attached as structured evidence.

No GPIO, voltage, or geometry fields were added.
