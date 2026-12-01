#!/usr/bin/env python3
"""Local-only, content-addressed R2 publisher for Klip ski collection v1.

Plan is offline. Apply requires the exact reviewed plan digest and verifies the
public bytes and Range support before emitting a website manifest. No deletes.
"""
import argparse
import copy
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler

BUDGET = 8_000_000_000
MAX_OBJECT = 512_000_000  # conservative CDN cache limit; split long reels later
BASE = "https://media.sidhulyalkar.com"
BUCKET = "adventure-media"
CACHE = "public, max-age=31536000, immutable"
TYPES = {".mp4": "video/mp4", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}
SAFE = re.compile(r"media/[A-Za-z0-9_-]+\.(mp4|jpg|jpeg|webp)\Z")
SHA = re.compile(r"[0-9a-f]{64}\Z")


def canonical(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()


def digest(value):
    return hashlib.sha256(canonical(value)).hexdigest()


def hash_stream(stream):
    h = hashlib.sha256()
    size = 0
    for data in iter(lambda: stream.read(1024 * 1024), b""):
        h.update(data)
        size += len(data)
    return h.hexdigest(), size


def hash_file(path):
    with path.open("rb") as f:
        return hash_stream(f)


def media_path(root, rel):
    if not isinstance(rel, str) or not SAFE.fullmatch(rel):
        raise ValueError("invalid collection media path")
    path = root / rel
    if path.is_symlink() or path.resolve().parent != (root / "media").resolve() or not path.is_file():
        raise ValueError("missing or unsafe media: " + rel)
    if (root / "media").is_symlink():
        raise ValueError("media directory must not be a symlink")
    return path


def probe(path):
    info = json.loads(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)]))
    blocks = [info.get("format", {}), *info.get("streams", [])]
    for block in blocks:
        for key in block.get("tags", {}):
            if any(x in key.lower() for x in ("location", "gps", "iso6709", "latitude", "longitude")):
                raise ValueError("location metadata in " + path.name)
    videos = [s for s in info.get("streams", []) if s.get("codec_type") == "video"]
    if not videos:
        raise ValueError("no video/image stream: " + path.name)
    v = videos[0]
    if path.suffix == ".mp4":
        if v.get("codec_name") != "h264" or v.get("pix_fmt") != "yuv420p":
            raise ValueError("expected browser-compatible H.264 yuv420p: " + path.name)
        if any(s.get("codec_type") not in ("audio", "video") for s in info["streams"]):
            raise ValueError("unexpected track: " + path.name)
    return {k: v.get(k) for k in ("codec_name", "width", "height", "avg_frame_rate", "pix_fmt", "color_space", "color_transfer")}


def build_plan(root, include_reel=False, include_sequences=False, inspect=probe):
    root = Path(root)
    doc = json.loads((root / "collection.json").read_text())
    if doc.get("version") != "klip-site-collection-v1" or doc.get("sport") != "ski":
        raise ValueError("expected ski collection v1")
    if not SHA.fullmatch(doc.get("labelSnapshot") or ""):
        raise ValueError("missing owner label snapshot")
    assets = {}
    seen = set()

    def register(rel, video):
        path = media_path(root, rel)
        if (path.suffix == ".mp4") != video:
            raise ValueError("unexpected media type")
        sha, size = hash_file(path)
        if not 0 < size <= MAX_OBJECT:
            raise ValueError("empty or oversized CDN asset: " + rel)
        key = "v1/" + sha + path.suffix
        if key not in assets:
            assets[key] = {"key": key, "source": rel, "sha256": sha, "bytes": size,
                           "contentType": TYPES[path.suffix], "probe": inspect(path)}
        return BASE + "/" + key

    clips = []
    for original in doc["clips"]:
        if original.get("labelSource") != "owner" or type(original.get("failure")) is not bool:
            raise ValueError("invalid owner label")
        clip_id = original["id"]
        if not re.fullmatch(r"[\w-]+", clip_id) or clip_id in seen:
            raise ValueError("invalid or duplicate clip id")
        seen.add(clip_id)
        if original["failure"] or original.get("purpose") not in ("highlight", "keep"):
            continue
        clip = {k: copy.deepcopy(original[k]) for k in (
            "id", "rank", "sport", "outing", "date", "title", "place", "trip", "stars", "best",
            "purpose", "labels", "failure", "labelSource", "durationS", "width", "height") if k in original}
        if clip.get("sport") != "ski":
            raise ValueError("cross-sport clip")
        if original.get("seen", {}).get("checkedBy") == "owner":
            clip["seen"] = {k: original["seen"][k] for k in ("description", "model", "checkedBy")
                            if k in original["seen"]}
        clip["video"] = register(original["video"], True)
        clip["poster"] = register(original["poster"], False)
        if include_sequences and original.get("sequence"):
            seq = original["sequence"]
            clip["sequence"] = {k: seq[k] for k in ("id", "parts", "index", "durationS") if k in seq}
            clip["sequence"]["video"] = register(seq["video"], True)
        clips.append(clip)
    if not clips:
        raise ValueError("no eligible public clips")
    outings = {c.get("outing") for c in clips}
    manifest = {"version": doc["version"], "sport": "ski", "labelSnapshot": doc["labelSnapshot"],
                "taxonomy": {k: doc["taxonomy"][k] for k in ("version", "categories", "failure")},
                "outings": [{k: o[k] for k in ("id", "title", "place", "trip", "date", "clips") if k in o}
                            for o in doc["outings"] if o["id"] in outings], "clips": clips}
    for outing in manifest["outings"]:
        outing["clips"] = sum(c.get("outing") == outing["id"] for c in clips)
    if include_reel:
        reel = doc["reel"]
        manifest["reel"] = {k: reel[k] for k in ("durationS", "width", "height", "chapters") if k in reel}
        manifest["reel"]["video"] = register(reel["video"], True)
        manifest["reel"]["poster"] = register(reel["poster"], False)
    total = sum(a["bytes"] for a in assets.values())
    if total > BUDGET:
        raise ValueError("candidate alone exceeds 8 GB budget")
    return {"version": "adventure-r2-plan-v1", "bucket": BUCKET, "base": BASE,
            "budgetBytes": BUDGET, "includeReel": include_reel, "includeSequences": include_sequences,
            "assets": sorted(assets.values(), key=lambda a: a["key"]), "candidateBytes": total,
            "manifest": manifest}


def bucket_budget(s3, plan):
    existing = {}
    for page in s3.get_paginator("list_objects_v2").paginate(Bucket=BUCKET):
        for obj in page.get("Contents", []):
            existing[obj["Key"]] = obj["Size"]
    extra = 0
    for a in plan["assets"]:
        if a["key"] in existing:
            if existing[a["key"]] != a["bytes"]:
                raise ValueError("existing immutable key size mismatch")
        else:
            extra += a["bytes"]
    projected = sum(existing.values()) + extra
    if projected > BUDGET:
        raise ValueError("projected bucket exceeds 8 GB budget")
    return existing, projected


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def verify_public(asset):
    url = BASE + "/" + asset["key"]
    opener = build_opener(NoRedirect())
    origin = "https://sidhulyalkar.com"
    with opener.open(Request(url, headers={"Origin": origin}), timeout=60) as response:
        if response.status != 200 or response.headers.get_content_type() != asset["contentType"]:
            raise ValueError("incorrect public response")
        if response.headers.get("Access-Control-Allow-Origin") not in (origin, "*"):
            raise ValueError("public CORS is not configured")
        if hash_stream(response) != (asset["sha256"], asset["bytes"]):
            raise ValueError("public asset digest mismatch")
    if asset["contentType"] == "video/mp4":
        with opener.open(Request(url, headers={"Range": "bytes=0-0", "Origin": origin}), timeout=30) as response:
            if (response.status != 206 or response.headers.get("Content-Range") !=
                    "bytes 0-0/" + str(asset["bytes"]) or len(response.read(2)) != 1):
                raise ValueError("video byte range unsupported")


def apply(root, plan, s3, verify=verify_public):
    existing, projected = bucket_budget(s3, plan)
    for a in plan["assets"]:
        path = media_path(root, a["source"])
        # Verify the exact bytes that will be sent, even if local source changes.
        with tempfile.TemporaryFile() as staged, path.open("rb") as source:
            h = hashlib.sha256()
            size = 0
            for data in iter(lambda: source.read(1024 * 1024), b""):
                size += len(data)
                if size > a["bytes"]:
                    raise ValueError("source changed after planning")
                h.update(data)
                staged.write(data)
            if (h.hexdigest(), size) != (a["sha256"], a["bytes"]):
                raise ValueError("source changed after planning")
            staged.seek(0)
            if a["key"] not in existing:
                s3.put_object(Bucket=BUCKET, Key=a["key"], Body=staged, ContentLength=size,
                              ContentType=a["contentType"], CacheControl=CACHE,
                              StorageClass="STANDARD", Metadata={"sha256": a["sha256"]},
                              IfNoneMatch="*")
        verify(a)
    return projected


def write_new(path, value):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as f:
        json.dump(value, f, indent=2, ensure_ascii=False)
        f.write("\n")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("mode", choices=("plan", "apply"))
    p.add_argument("--collection", type=Path, required=True)
    p.add_argument("--plan", type=Path, required=True)
    p.add_argument("--include-reel", action="store_true")
    p.add_argument("--include-sequences", action="store_true")
    p.add_argument("--approve", help="exact reviewed plan SHA-256")
    p.add_argument("--manifest-out", type=Path)
    args = p.parse_args()
    if args.mode == "plan":
        plan = build_plan(args.collection, args.include_reel, args.include_sequences)
        write_new(args.plan, plan)
        print(json.dumps({"approvalSha256": digest(plan), "clips": len(plan["manifest"]["clips"]),
                          "objects": len(plan["assets"]), "candidateBytes": plan["candidateBytes"]}, indent=2))
        return
    if not args.manifest_out or args.manifest_out.exists():
        p.error("apply requires a new --manifest-out file")
    plan = json.loads(args.plan.read_text())
    if not args.approve or digest(plan) != args.approve:
        p.error("review the plan and supply its exact approval digest")
    fresh = build_plan(args.collection, plan["includeReel"], plan["includeSequences"])
    if fresh != plan:
        p.error("collection or assets changed; generate a fresh plan")
    account = os.environ.get("R2_ACCOUNT_ID", "")
    if not re.fullmatch(r"[a-f0-9]{32}", account):
        p.error("set R2_ACCOUNT_ID and local AWS credentials")
    import boto3
    s3 = boto3.client("s3", endpoint_url="https://" + account + ".r2.cloudflarestorage.com",
                      region_name="auto")
    projected = apply(args.collection, plan, s3)
    write_new(args.manifest_out, plan["manifest"])
    print(json.dumps({"verifiedObjects": len(plan["assets"]), "projectedBucketBytes": projected,
                      "manifest": str(args.manifest_out)}, indent=2))


if __name__ == "__main__":
    main()
