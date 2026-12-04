#!/usr/bin/env python3
"""Export explicitly selected manual Adventure-Klip events to a PRIVATE local bundle.
Read-only native SQLite adapter. Does not publish, infer action, or copy raw media.
"""
import argparse
import hashlib
import json
import math
import sqlite3
from pathlib import Path


def opaque(prefix, value):
    return prefix + "-" + hashlib.sha256(value.encode("utf-8")).hexdigest()[:40]


def export_selected(db, event_ids):
    if not 1 <= len(event_ids) <= 1000 or len(set(event_ids)) != len(event_ids):
        raise ValueError("Select 1–1000 unique event IDs")
    observations = []
    for event_id in event_ids:
        row = db.execute(
            """SELECT e.id, e.asset_id, e.start_ms, e.end_ms, e.origin,
                      a.duration, a.activity
               FROM events e JOIN assets a ON e.asset_id = a.id WHERE e.id = ?""",
            (event_id,),
        ).fetchone()
        if row is None or row[4] != "manual":
            raise ValueError("Missing or non-manual event: " + event_id)
        eid, asset, start, end, _, seconds, activity = row
        if not isinstance(seconds, (int, float)) or not math.isfinite(seconds):
            raise ValueError("Missing source duration")
        duration = int(seconds * 1000)
        if not isinstance(start, int) or not isinstance(end, int) or not 0 <= start < end <= duration:
            raise ValueError("Invalid event interval")
        activity = {"ski": "ski", "bike": "bike", "snorkeling": "snorkel",
                    "walk": "walk", "unknown": "unknown"}.get(activity, "other")
        asset_key = opaque("asset", asset)
        observations.append(dict(schemaVersion=1, id=opaque("event", eid),
                                 sessionId=asset_key, artifactId=asset_key, revision=1,
                                 visibility="private-local", source="adventure-klip",
                                 kind="reviewed-clip", evidence="reviewed-observation",
                                 startMs=start, endMs=end, assetDurationMs=duration,
                                 activity=activity))
    return {"schemaVersion": 1, "observations": observations}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db", type=Path, required=True, help="Adventure-Klip catalog SQLite file")
    parser.add_argument("--event", action="append", required=True, help="Manual event ID; repeat")
    parser.add_argument("--output", type=Path, required=True, help="New JSON file outside public repo")
    args = parser.parse_args()
    if not args.db.is_file():
        parser.error("Catalog not found")
    repository = Path(__file__).resolve().parents[2]
    output = args.output.resolve()
    if output.is_relative_to(repository):
        parser.error("Output must be outside the website repository")
    with sqlite3.connect(args.db.resolve().as_uri() + "?mode=ro", uri=True) as db:
        db.execute("BEGIN")
        payload = export_selected(db, args.event)
    with output.open("x", encoding="utf-8") as handle:
        json.dump(payload, handle, indent=2)
    print("Exported", len(payload["observations"]), "private observations")


if __name__ == "__main__":
    main()
