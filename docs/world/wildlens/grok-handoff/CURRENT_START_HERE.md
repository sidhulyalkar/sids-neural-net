# Current WildLens handoff entry point
The seven original handoff documents are restored byte-for-byte from #245 at ce44169f60b6be529ad9661e0957224193ac022a. Their checkpoint numbers and proposed priorities describe the December 6 snapshot, not the current runtime. Do not execute the old master prompt without applying this update.

Read in order:
1. ../INTEGRATION_REGISTER_20261208.md (current release/ownership register).
2. ../DEVELOPMENT_LEDGER.md (active tasks and blockers).
3. ../CAMERA_HUD_AND_RAINFOREST_HANDOFF.md (Sid's December 8 feedback and Astra's new brief).
4. 02_ARCHITECTURE.md and 04_QUALIFICATION.md for general invariants; executable code wins on interface details.
5. 03_WILDLIFE_PACKETS.md and 05_AGENT_TASKS.md for later family work.

Current candidate based on #254 9731700f, all seven triggered workflows passed. PR #255 first commit bfbcfa4bb77e095558db738d0b25893dc9bd3679 introduces installed roster and existing sea lion registrations; fresh qualification required. Do not reimplement shared roster or sea lion geometry. Installed ids are in src/data/wildlensInstalled.ts, consumed by captureRoster.ts. Proposed catalog still includes sloth, scarlet macaw and eagle ray, but they are not installed. Source photo confidence and in-world group/taxon relationship are now independent. Actual underwater positive sea lion capture is outstanding; no claims of completed marine acceptance.

Astra: prioritise the separate sloth and scarlet macaw animal geometry/eye/animation lane. Return additive owner modules and stable capture parts, actual perch contact and seven-view renders. Coordinate worldHabitats.ts ownership, leave worldRenderer.ts and installed roster to the integration coordinator. No duplicate work on HUD, journal, archive mapping or sea lion registration. After integration qualify both actual-island positive captures and negatives, then resume eagle/newt. QA can independently validate underwater captures and hare positive. All production promotion remains explicitly owner-gated.
