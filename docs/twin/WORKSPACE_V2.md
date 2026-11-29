# EEG-independent workspace v2

## Working code paths (qualification pending)
- /twin/registry: strict local observation bundle import/merge, revision conflicts, inspection, export and clear. Browser memory only, no automatic sync, no public publishing. Imported claims are unverified; schema validity is not provenance authentication. The registry is not an authenticated private vault.
- /world menu: explicitly opt into recording disc input commands, stop capture, export, clear. Tab-local, maximum 1000; no default capture or server requests. Records commands requested by the UI, not accepted throws, outcomes, or real athletic skill. Existing gameplay is not modified.
- Adventure-Klip: scripts/twin/export-klip-observations.py reads the native assets/events SQLite tables using a read-only connection and explicit manually labeled event IDs. It does not consume auto detections, copy paths/media, or grant publication approval. Use a fresh import after source corrections/deletions; v1 merge lacks tombstone support and revision 1 cannot represent changed event IDs.
- Woof: reviewed recall schema only; native export requires a real pair-authorized recall source, not Adventure recommendation fit or Bond XP. Unknown response is excluded from known-outcome rate; imported records may be selective and do not establish recall reliability or off-leash safety.
- MotionOS: reviewed balance interval schema only. Repository not located; no native adapter or reconstructed motion yet.
- /twin/gym: self-paced hypothetical delay discounting, 24 reproducible choices, local export, fixed-sensitivity in-sample fit; no validated preference trait or EEG timing.
- /twin/body: 15-joint procedural articulated reference skeleton, optional WebGL, 2D front view, crouch and trunk lean, analytic knee angle, no anatomical claims or personalized geometry.

## Local export example
Run on the machine with the Adventure-Klip catalog:
```
python scripts/twin/export-klip-observations.py --db /path/to/catalog.sqlite --event cur-EXAMPLE --output /private/path/twin-observations.json
python scripts/twin/test_export_klip.py
```
Use actual event IDs. Output must be outside the website repository and cannot overwrite an existing file. Import only into the local observation workspace. Never commit exports, raw data, or real activity schedules.

## Qualification
Run strict lint, typecheck, unit suite, Python exporter tests, build and browser checks. Verify capture defaults off, export/clear, no uploads, malformed import rejection, disc gameplay unchanged, keyboard and mobile access, WebGL fallback. Prior head CI stopped on a purity warning and exact later heads are not yet qualified. Preserve the existing release candidate gates.

## Next
Implement native Woof and MotionOS exporters against verified schemas, capture accepted iLand outcomes and monotonic time separately from commands, source revision/tombstone reconciliation, audited owner-approved public exports, actual source clip replay, motion pose ingest and coordinate calibration, blinded task protocols and prospective multi-session validation. Do not mix synthetic atlas data with actual local observations. EEG remains deferred.
