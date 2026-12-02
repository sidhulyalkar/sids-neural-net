# Integrated release candidate — 2026-12-02

This draft combines exact scooter V1.6 e33885e7e33a65f1736b11232380a11483fbbad8, sports-motion polish 88682dd99ae3777c6cf7fce51347eb5ec0efec2a from PR #204, and production master 99a50f1694e7952029d31d11f4c00413343cadf7. All 22 upstream worldRenderer patch hunks applied uniquely against scooter head. The remaining nine changed sports files were copied as exact upstream blobs. Master-side changes after the shared ancestor were the two FRONTIER snapshot/ledger files; preserve both exact blobs, including the Dec 2 12:30 UTC snapshot (136 entries). Do not substitute the older Nov 16 snapshot.

## Gates
- No production deployment or merge from this draft until actual current-head qualification is green and a human reviews the complete master diff.
- Preserve the existing <100 world draw-call budget; prior measured 136 before V1.6 batching.
- Prior V1.5 official 26/26 scooter tests, native hop/touchdown/repeated mount, focused FRONTIER reader, gallery, snorkeling, classic ski and disc golf passed. V1.6 checks are still running; no result transfer between candidates.
- The full-site production audit must pass. The base's sports refinements, native scooter opt-in, and current snapshot must coexist. Test halfpipe stall/exit, dog ramp slide, ski aerial controls, and current FRONTIER content.
- Hardware performance and native island rail capture remain outstanding. Scooter remains experimental opt-in.

This branch is separate from PR #215, so its in-flight qualification is not cancelled. It is a combined full-site review candidate, not authorization to merge all accumulated changes into production.
