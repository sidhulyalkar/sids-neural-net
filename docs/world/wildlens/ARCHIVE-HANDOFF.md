# WildLens archive mapping (provisional)
Source: travel lineage commit 258ab757622869c5da6991f6782315e93c793922; wildAnimals.ts blob 642efd96ccb23c9b0ca88aa1d02e045138d3c9aa.
The requested docs/world/wildlens/CONTRACTS.md was absent when this mapping was prepared. Do not treat the schema or habitat labels as agreed interfaces. No renderer changes.

- JSON is the complete photographic archive snapshot, sorted by existing animal ID. Photo IDs are public asset basenames; a shared photo can belong to multiple animals. Confidence is copied verbatim; no species-level escalation for group records.
- Habitat candidates are conservative broad categories inferred from archive descriptions/group, not verified occurrence or island placements. Null means not supported confidently enough; reconcile with the canonical contract and species registry later.
- Only explicit filmedAs links are considered; the target must appear in the public marine journal. An unavailable target is retained with null href. No fuzzy species joins or raw video references.
- Travel links require a manually checked published region match plus an overlapping source photo date; only trip pages are eligible. Draft status is preserved. These are contextual links, not capture coordinates. No residence or day-trip links, no private originals, dates, places, GPS, notes or photo alt text are copied into JSON.
- Missing renderer species coverage cannot be established until the canonical world roster is available. The lookup reports missing archive IDs without guessing aliases.
- Regenerate the snapshot when source records change; the tests detect coverage, identity, photo and link drift. Do not publish this branch until contract/privacy review and repository tests pass.
