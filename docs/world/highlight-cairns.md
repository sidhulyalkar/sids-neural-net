# Highlight cairns

## Placements

| Activity | Cairn |
| --- | --- |
| Ski | Mountain story panel |
| Mountain bike | Desert story panel |
| Snorkel | Coast, lagoon and canyon story panels |
| Snorkel | Kelp coral cairn (-55, 12), lagoon coral cairn (76, -13) |

Coral cairns sit on the seabed. Approach within 3 world units while diving, near the top of the cairn, and use the existing interact action. Surface and land discovery are blocked. These are fictional in-world sculptures, not a suggestion to stack or move living coral.

## Media handoff

Add approved clips to `public/highlights/` and explicit records to `SPORT_HIGHLIGHTS` in `lib/world/highlightCairns.ts`. Each record needs a stable ID, factual title, local video path, poster and short description. The current slots intentionally contain no video: available whale-watching footage does not qualify as a snorkeling highlight. No Adventure-Klip source or selection is imported without review.

Suggested initial curation: one continuous ski park run; one continuous mountain-bike trail segment; two snorkeling encounters showing different habitats or animals. Preserve action lead-in and landing/exit rather than splicing away context. Produce browser-compatible H.264 MP4 with faststart and a representative poster outside the application build. Verify media rights, actual location/species labels, audible content and mobile playback before registering it. Use a short descriptive text alternative; add timed captions for speech before publication.

The player is mounted only inside the open cairn dialog, uses native controls and inline playback, and has no autoplay or preload. Closing the dialog unloads playback. Multiple registered clips receive accessible selection buttons and a load failure message. The reef remains visible without embedded video screens or ambient audio.

## Validation

Five focused cairn tests pass, covering existing stories, real assets for registered clips, submerged placement, reachable depth, distance and dive gating. Typecheck, lint and production build are required before pushing. Browser inspection and touch/device playback remain manual acceptance items once footage is assigned.
