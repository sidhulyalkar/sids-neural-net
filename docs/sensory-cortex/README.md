# Sensory Cortex / Luma — agent development pack
Status: SC-00 contracts are on this branch. Integration base pinned to master `57f19216b9f0687f6b67d37e8dcae31578ebf812` (re-checked 2026-12-06; master had not moved). Contract version `sensory-cortex.v1`. Read ADR-001.md, OWNERSHIP.md, and LEDGER.md before editing.

## Product
Sensory Cortex expands Visual Cortex into a personal sensory archive: visual (photography, motion, wildlife), auditory (Rotation, listening, DSP), and multisensory (Luma, Perceptual Cortex). These are portfolio metaphors, not claims about Sid's measured neural anatomy. Luma tells a personal engineering story: from NeuroSky attention/meditation eSense mapping to DancyPi, modified visualizations, shared audio routing, spatially distributed autonomous lighting, and future validated noninvasive sensing.

## Read in order
1. FRONTEND_SPEC.md — visitor journey, page architecture and design.
2. CONTRACTS.md — shared interfaces and evidence rules.
3. PC_EXHIBIT.md — detailed nested PC model and authoritative reference index.
4. ROOM_AND_SIGNALS.md — reconstruction, lighting, recovery, public/private boundaries.
5. DELIVERY.md — tasks, dependencies, owners, integration and test gates.
6. ADR-001.md — pinned baseline, routes, canvas lifecycle, evidence rules.
7. OWNERSHIP.md — file ownership, pinned-base rules, and worker briefs.
8. LEDGER.md — task status, SHAs, PRs, and acceptance results.
9. GROKBOT.md — initial controller prompt and handoff protocol.
10. ../../data/sensory-cortex/seed.json — initial machine-readable evidence/device catalog.
11. ../../lib/sensory-cortex/contracts — versioned Zod contracts. Import from `@/lib/sensory-cortex/contracts`.
12. ../../app/sensory-cortex/page.tsx and ../../app/sensory-cortex/luma/page.tsx — initial server-rendered hub and exhibit. They are not a finished 3D room.

## Non-negotiables
Preserve /photography, /rotation, /perceptual-cortex and all existing archives and open work. The existing Visual Cortex route is /photography, not /visual-cortex. Use a new /sensory-cortex hub, with /sensory-cortex/luma for the environment. A single integration owner later updates visible navigation, search, atlas labels and sitemap together, preserving aliases and discoverability. Do not rename internal modules or routes en masse. No production merge or physical device control without review. Do not commit raw private video, credentials, device serials, exact private room geometry, MAC addresses or raw biosignals. Original video audio rights must be checked before public playback.

Owner-reported parts are not proof of current installation, compatibility, or historical presence. The video is the historical reference, not proof of the current home layout. Maintain snapshots, unknowns and a verification queue.
