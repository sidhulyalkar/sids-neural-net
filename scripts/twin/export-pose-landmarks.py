#!/usr/bin/env python3
"""Convert existing MediaPipe-style world landmarks to a private replay bundle.
Input is a user-supplied JSON export, not a direct MediaPipe SDK file format.
Coordinates: x image-right, y up, z toward camera, hip-relative, meters.
No global trajectory, force, anatomical identity or video synchronization inference.
"""
import argparse
import json
import math
import re
from pathlib import Path

JOINTS = {
    "head": 0, "leftShoulder": 11, "rightShoulder": 12,
    "leftElbow": 13, "rightElbow": 14, "leftWrist": 15, "rightWrist": 16,
    "leftHip": 23, "rightHip": 24, "leftKnee": 25, "rightKnee": 26,
    "leftAnkle": 27, "rightAnkle": 28,
}


def valid_number(v):
    return type(v) in (int, float) and math.isfinite(v)


def convert(payload, session_id, artifact_id, model_version, min_visibility=0.6):
    for value in (session_id, artifact_id, model_version):
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,63}", value):
            raise ValueError("Invalid opaque identifier")
    if not valid_number(min_visibility) or not 0 <= min_visibility <= 1:
        raise ValueError("Invalid visibility threshold")
    if not isinstance(payload, dict) or payload.get("coordinateFrame") != "mediapipe-world-m":
        raise ValueError("Explicit MediaPipe world-meter coordinate frame required")
    frames = payload.get("frames")
    if not isinstance(frames, list) or not 1 <= len(frames) <= 6000:
        raise ValueError("Expected 1–6000 frames")
    result = []
    previous = -1
    for frame in frames:
        t = frame.get("offsetMs")
        if type(t) is not int or t <= previous or t > 1800000:
            raise ValueError("Frame times must be ordered integer milliseconds")
        if previous == -1 and t != 0:
            raise ValueError("First frame must be at zero")
        previous = t
        landmarks = frame.get("landmarks")
        if landmarks is None:
            result.append({"offsetMs": t, "joints": {}})
            continue
        if not isinstance(landmarks, list) or len(landmarks) != 33:
            raise ValueError("Expected 33 world landmarks or null")

        def point(i):
            p = landmarks[i]
            if not isinstance(p, dict):
                return None
            values = [p.get(k) for k in ("x", "y", "z", "visibility")]
            if not all(valid_number(v) for v in values):
                return None
            x, y, z, visibility = values
            if not min_visibility <= visibility <= 1 or max(abs(x), abs(y), abs(z)) > 10:
                return None
            return [x, -y, -z]

        def midpoint(a, b):
            return [(x+y)/2 for x,y in zip(a,b)] if a is not None and b is not None else None

        joints = {name: point(i) for name,i in JOINTS.items()}
        origin = midpoint(joints["leftHip"], joints["rightHip"])
        if origin is None:
            result.append({"offsetMs": t, "joints": {}})
            continue
        joints["pelvis"] = origin
        joints["chest"] = midpoint(joints["leftShoulder"], joints["rightShoulder"])
        result.append({"offsetMs": t, "joints": {
            name: [v-o for v,o in zip(p,origin)] if p is not None else None
            for name,p in joints.items()
        }})
    if not any(any(p is not None for p in f["joints"].values()) for f in result):
        raise ValueError("No usable joint observations")
    return {"schemaVersion": 1, "visibility": "private-local", "sessionId": session_id,
            "artifactId": artifact_id, "evidence": "model-estimate", "coordinateFrame": "hip-relative-m",
            "modelVersion": model_version, "frames": result}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--session-id", required=True)
    parser.add_argument("--artifact-id", required=True)
    parser.add_argument("--model-version", required=True)
    parser.add_argument("--min-visibility", type=float, default=0.6)
    args = parser.parse_args()
    output = args.output.resolve()
    if output.is_relative_to(Path(__file__).resolve().parents[2]):
        parser.error("Output must be outside the website repository")
    if args.input.stat().st_size > 50000000:
        parser.error("Input exceeds 50 MB")
    payload = convert(json.loads(args.input.read_text(encoding="utf-8")), args.session_id,
                      args.artifact_id, args.model_version, args.min_visibility)
    with output.open("x", encoding="utf-8") as f:
        json.dump(payload, f, separators=(",", ":"), allow_nan=False)
    print("Exported", len(payload["frames"]), "private pose frames")


if __name__ == "__main__":
    main()
