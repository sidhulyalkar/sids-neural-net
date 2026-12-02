# Integrated release candidate — 2026-12-02

This draft combines exact scooter V1.6 e33885e7e33a65f1736b11232380a11483fbbad8, sports-motion polish 88682dd99ae3777c6cf7fce51347eb5ec0efec2a from PR #204, and production master 99a50f1694e7952029d31d11f4c00413343cadf7. All 22 upstream worldRenderer patch hunks applied uniquely against scooter head. The remaining nine changed sports files were copied as exact upstream blobs. Master-side changes after the shared ancestor were the two FRONTIER snapshot/ledger files; preserve both exact blobs, including the Dec 2 12:30 UTC snapshot (136 entries). Do not substitute the older Nov 16 snapshot.

## Gates
- No production deployment or merge from this draft until actual current-head qualification is green and a human reviews the complete master diff.
- Preserve the existing <100 world draw-call budget; prior measured 136 before V1.6 batching.
- Prior V1.5 official 26/26 scooter tests, native hop/touchdown/repeated mount, focused FRONTIER reader, gallery, snorkeling, classic ski and disc golf passed. V1.6 checks are still running; no result transfer between candidates.
- The full-site production audit must pass. The base's sports refinements, native scooter opt-in, and current snapshot must coexist. Test halfpipe stall/exit, dog ramp slide, ski aerial controls, and current FRONTIER content.
- Hardware performance and native island rail capture remain outstanding. Scooter remains experimental opt-in.

This branch is separate from PR #215, so its in-flight qualification is not cancelled. It is a combined full-site review candidate, not authorization to merge all accumulated changes into production.

## V1.8 aerial regression remediation
Integrated 7494746 passed 20/21 reported checks including production gate (1291 passed/0 failed/3 skipped), scooter 27/27, full-world actual 97 draw calls (<100), current FRONTIER and all other sports suites. Aerial failure artifact showed zero rotation/serial: ordinary impulse 5 under gravity 14 never reaches .85 clearance, and the button dropped intent on takeoff. Preserve low-hop gate; explicit Shift+Space or trick button uses authored 9.2 impulse, and queue intent before clearance while integrator still gates actual rotation. Added actual ballistic integration tests at 20/30/60/120 Hz and browser low-hop check; held-input test releases earlier to account for damping. This is a deliberate stylized freestyle hop, not a calibrated biological jump. Exact-head CI still required; no production promotion.

Follow-up: the supplemental 20/30/60/120 Hz integration check exposed an ordinary-hop apex of .872 at 120 Hz with the original impulse 5. Use ski-only ordinary impulse 4.7 (analytic flat-ground apex .789) and preserve .85 clearance. Other sports retain existing impulses. Native slope drops may still legitimately permit rotation when actual clearance is sufficient. CI on the final SHA is required.
