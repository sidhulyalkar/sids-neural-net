# WildLens continuation: Grok Bot engineering handoff
Snapshot: 2026-12-06. This is a development specification, not an assertion of completed wildlife or release readiness.

## Mission
Turn Sid's iLand into an immersive, performant wildlife photography world grounded in Sid's real photographic archive. Visitors explore natural habitats, photograph convincingly modeled animals, compare their encounters with authentic owner photographs, and collect discoveries. Preserve every existing island activity and private-data boundary.

## Start here
1. [Verified checkpoint and backlog](01_CHECKPOINT.md)
2. [Architecture and ownership](02_ARCHITECTURE.md)
3. [Wildlife implementation packets](03_WILDLIFE_PACKETS.md)
4. [Acceptance and release gates](04_QUALIFICATION.md)
5. [Agent orchestration and task cards](05_AGENT_TASKS.md)
6. [Master Grok Bot prompt](06_GROK_PROMPT.md)

Existing authoritative code: `lib/world/wildlens/contracts.ts`, `components/world/wildlensVisibility.ts`, `components/world/wildlensCapture.ts`. Older CONTRACTS.md is a v1 candidate and predates moving-camera acknowledgement; read executable definitions first. Existing design/readiness inputs: ../encounter-plan.json, ../INDEPENDENT_QUALIFICATION.md, ../VISUAL_REVIEW_TOOL.md, ../RENDERER_FOUNDATION_HANDOFF.md, ../PIKA_REFERENCE.md, ../VISITOR_EXPERIENCE.md. Do not replace those artifacts or fork conflicting interfaces.

## Non-negotiable
Pin exact commits. New draft branches only; no master merge, public deployment promotion, destructive reset, budget relaxation, fabricated photo matches, or private media ingestion. Existing authorized preview deployments may be checked, but do not change access settings. Prefer a recoverable small milestone over an unpushed large rewrite. Agent access/capabilities must be checked; if no parallel runner, execute task cards serially and say so.
