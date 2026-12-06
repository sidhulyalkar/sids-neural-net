# WildLens visitor experience

Base #242 `89abda901df6d4c7938d1d9c115ac1c4b1d7f1d7`. Independent frontend lane, no renderer, physics, geometry, capture contract, journal storage, archive or media changes.

- Camera saves through the existing transaction before displaying the reusable comparison.
- Local image Blob URL created only for the mounted comparison and revoked on cleanup. Reference panel is dynamically loaded only on explicit comparison. A server-side allowlisted projection contains only evidence for the active registered catalog; raw archive and travel data are not imported by the comparison client. Only existing archive thumbnails, exact explicit evidence links, confidence labels, marine relationship and ready travel associations appear. No external images, raw metadata, private original paths or draft travel links.
- Journal review expands one capture at a time across the full grid width, replacing its thumbnail to avoid duplicate Blob URLs. It preserves deletion/export/filter behavior and reuses the same comparison. Field expeditions derive from registered catalog and committed capture IDs; duplicate IDs, unknown animals and unrelated regional sightings do not inflate progress. Deleting captures reverses credit. No extra persistence.
- Field guide shows only photographable roster, with region hints for undiscovered animals.
- Existing actual-island test now checks positive pika comparison, real archive thumbnail decode, journal review and deletion-driven expedition progress. The original movement/zoom/recognition assertions remain.
- 14 isolated JS fixture checks executed for pure functions. Six repository unit tests and extended real-browser checks added; exact-head CI, responsive visual inspection and Vercel preview verification pending. No production promotion.

Future: compact camera HUD, responsive comparison review, marine instance registration, richer natural-history content and family implementations. Do not change Astra's renderer to ship these UI features.
