#!/usr/bin/env python3
"""Offline single-subject video -> Living Twin pose replay.
Requires user-installed PyAV and MediaPipe and a locally supplied pose task model.
No automatic model download, identity tracking, cloud upload, or global trajectory.
"""
import argparse
from fractions import Fraction
import hashlib
import importlib.util
import json
import math
from pathlib import Path

spec = importlib.util.spec_from_file_location("landmark_converter", Path(__file__).with_name("export-pose-landmarks.py"))
converter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(converter)


def sha256_file(path):
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def select_frames(frames, start_ms, duration_ms, rate):
    """Yield (video-relative ms, frame) from strictly ordered decoded PTS.
    First decoded frame defines video zero, not container creation time.
    Select first available frame at/after each requested sample boundary.
    """
    if type(start_ms) is not int or type(duration_ms) is not int or not 0 <= start_ms <= 86400000 or not 1 <= duration_ms <= 300000:
        raise ValueError("Invalid clip bounds; max duration 300 s")
    if type(rate) is not int or not 1 <= rate <= 20:
        raise ValueError("Sample rate must be an integer in 1..20 Hz")
    first = previous = None
    next_target = Fraction(start_ms)
    step = Fraction(1000, rate)
    for frame in frames:
        if frame.pts is None or frame.time_base is None:
            raise ValueError("Decoded frame has no presentation timestamp")
        stamp = Fraction(frame.pts) * Fraction(frame.time_base) * 1000
        if previous is not None and stamp <= previous:
            raise ValueError("Non-increasing decoded presentation timestamp")
        previous = stamp
        if first is None:
            first = stamp
        relative = stamp - first
        if relative >= start_ms + duration_ms:
            break
        if relative < next_target:
            continue
        yield round(relative), frame
        while next_target <= relative:
            next_target += step


def processing_identity(model_hash, mediapipe_version, pyav_version, rate, min_visibility, code_hashes):
    settings = dict(modelSha256=model_hash, mediapipeVersion=mediapipe_version,
                    pyavVersion=pyav_version, sampleRateHz=rate,
                    minVisibility=min_visibility, codeHashes=code_hashes)
    return hashlib.sha256(json.dumps(settings, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def extract(video, model, session_id, start_ms, duration_ms, rate, min_visibility):
    import av
    import mediapipe as mp
    from mediapipe.tasks import python
    from mediapipe.tasks.python import vision

    model_hash = sha256_file(model)
    source_hash = sha256_file(video)
    processing = processing_identity(model_hash, mp.__version__, av.__version__, rate,
                                     min_visibility, [sha256_file(Path(__file__)),
                                                      sha256_file(Path(converter.__file__))])
    # Different windows produce distinct artifacts but retain the same source identity.
    identity = hashlib.sha256(f"{source_hash}:{processing}:{start_ms}:{duration_ms}".encode()).hexdigest()
    options = vision.PoseLandmarkerOptions(
        base_options=python.BaseOptions(model_asset_path=str(model)),
        running_mode=vision.RunningMode.VIDEO,
        num_poses=2,
    )
    frames = []
    origin = None
    ambiguous = 0
    missed = 0
    with av.open(str(video), mode="r") as container, vision.PoseLandmarker.create_from_options(options) as detector:
        if len(container.streams.video) != 1:
            raise ValueError("Exactly one video stream required")
        stream = container.streams.video[0]
        for stamp, frame in select_frames(container.decode(stream), start_ms, duration_ms, rate):
            if origin is None:
                origin = stamp
            offset = stamp - origin
            if frames and offset <= frames[-1]["offsetMs"]:
                raise ValueError("Presentation timestamps collapse at millisecond precision")
            if frame.width * frame.height > 4096 * 2160:
                raise ValueError("Frame exceeds supported decode resolution; use a local proxy")
            image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame.to_ndarray(format="rgb24"))
            poses = detector.detect_for_video(image, offset).pose_world_landmarks
            if len(poses) == 1 and len(poses[0]) == 33:
                landmarks = [dict(x=p.x, y=p.y, z=p.z, visibility=p.visibility) for p in poses[0]]
            else:
                landmarks = None
                if len(poses) > 1:
                    ambiguous += 1
                else:
                    missed += 1
            frames.append(dict(offsetMs=offset, landmarks=landmarks))
    if not frames:
        raise ValueError("No decoded samples in requested interval")
    sequence = converter.convert(
        {"coordinateFrame": "mediapipe-world-m", "frames": frames},
        session_id, "video-" + identity[:40], "mp-" + processing[:40], min_visibility)
    sequence["sourceSha256"] = source_hash
    report = dict(schemaVersion=1, sourceSha256=source_hash, modelSha256=model_hash,
                  processingSha256=processing,
                  mediapipeVersion=mp.__version__, pyavVersion=av.__version__,
                  videoZero="first-decoded-frame-pts", videoTimeAtPoseZeroMs=origin,
                  requestedStartMs=start_ms, requestedDurationMs=duration_ms,
                  sampleRateHz=rate, minVisibility=min_visibility,
                  sampledFrames=len(frames), ambiguousFrames=ambiguous, missingDetections=missed,
                  usableFrames=sum(any(p is not None for p in f["joints"].values()) for f in sequence["frames"]),
                  identityVerified=False, synchronizationVerified=False)
    return sequence, report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--video", type=Path, required=True)
    parser.add_argument("--model", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True, help="New pose JSON outside repository")
    parser.add_argument("--session-id", required=True)
    parser.add_argument("--start-ms", type=int, default=0)
    parser.add_argument("--duration-ms", type=int, default=10000)
    parser.add_argument("--rate", type=int, default=10)
    parser.add_argument("--min-visibility", type=float, default=.6)
    args = parser.parse_args()
    output = args.output.resolve()
    report_path = output.with_name(output.name + ".qc.json")
    repo = Path(__file__).resolve().parents[2]
    if output.is_relative_to(repo) or report_path.is_relative_to(repo) or output.exists() or report_path.exists():
        parser.error("Choose new output files outside the website repository")
    if not args.video.is_file() or not args.model.is_file():
        parser.error("Supply an existing local video and model")
    if not math.isfinite(args.min_visibility) or not 0 <= args.min_visibility <= 1:
        parser.error("Invalid visibility threshold")
    sequence, report = extract(args.video, args.model, args.session_id, args.start_ms,
                               args.duration_ms, args.rate, args.min_visibility)
    with output.open("x", encoding="utf-8") as handle:
        json.dump(sequence, handle, allow_nan=False, separators=(",", ":"))
    with report_path.open("x", encoding="utf-8") as handle:
        json.dump(report, handle, allow_nan=False, indent=2)
    print("Usable frames:", report["usableFrames"], "/", report["sampledFrames"])
    print("Suggested video offset (verify manually):", report["videoTimeAtPoseZeroMs"], "ms")


if __name__ == "__main__":
    main()
