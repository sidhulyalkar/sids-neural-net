#!/usr/bin/env python3
"""Bring Sid's ski collection from Adventure-Klip into the site.

Klip's `collection --sport ski` writes collection.json and media/ (web H.264 at most 1080p,
camera metadata already removed). This copies the media to public/ski/ (or to a folder you
upload to your own media host) and writes src/data/skiCollection.json with the URLs the
pages use. The categories, ratings and crash flags are Klip's, i.e. Sid's own review; this
script never changes them.

    python3 scripts/import-klip-ski.py \\
      --collection ~/AdventureAI-clean.QJnopt/reports/highlight-library-v1/site/ski

    # smaller files for the repo: re-encode to 720p
    python3 scripts/import-klip-ski.py --collection ... --height 720

    # media on another host (e.g. a storage bucket): copy there, point URLs at it
    python3 scripts/import-klip-ski.py --collection ... \\
      --media-out ~/ski-media --media-base https://media.example.com/ski

It refuses any clip that still carries location metadata. Files in public/ski/ that the new
collection no longer uses are listed; --prune removes them (public/ski/ holds only files this
script made). Nothing is uploaded or committed.
"""
from __future__ import annotations

import argparse
import datetime
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data" / "skiCollection.json"
PUBLIC = ROOT / "public" / "ski"
CACHE = ROOT / ".cache" / "import-klip-ski.json"   # which source each placed file came from
VERSION = "klip-site-collection-v1"
SAFE_NAME = re.compile(r"^[\w-]+\.(mp4|jpg)$")
PRIVATE_LABELS = {"friend"}  # someone Sid knows is in it: never on the site
REPO_BUDGET_MB = 250


def sha(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def tags_of(path: Path) -> dict:
    job = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags:stream_tags",
                          "-of", "json", str(path)], capture_output=True, text=True, check=False)
    try:
        doc = json.loads(job.stdout or "{}")
    except ValueError:
        return {}
    tags = dict(doc.get("format", {}).get("tags", {}))
    for s in doc.get("streams", []):
        tags.update(s.get("tags", {}))
    return tags


def has_location(path: Path) -> bool:
    return any(k.lower() in ("location", "location-eng", "com.apple.quicktime.location.iso6709")
               or "gps" in k.lower() for k in tags_of(path))


def reencode(src: Path, dest: Path, height: int) -> None:
    tmp = dest.with_suffix(".partial.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(src), "-map", "0:v:0",
                    "-map", "0:a:0?", "-map_metadata", "-1", "-map_chapters", "-1",
                    "-vf", f"scale=-2:'min({height},ih)'", "-c:v", "libx264", "-preset", "slow",
                    "-crf", "24", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
                    "-movflags", "+faststart", "-y", str(tmp)], check=True)
    tmp.replace(dest)


def strip(src: Path, dest: Path) -> None:
    """Copy without re-encoding, but with no metadata and no chapters (their titles are
    Sid's album names)."""
    tmp = dest.with_suffix(".partial.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(src), "-map", "0",
                    "-map_metadata", "-1", "-map_chapters", "-1", "-c", "copy",
                    "-movflags", "+faststart", "-y", str(tmp)], check=True)
    tmp.replace(dest)


PRIVATE_TEXT = ("title", "trip")  # Sid's own album names: they can name a friend


def public_chapter(title: str, outings: list[dict]) -> str:
    """A reel chapter named by place and date only ("Sierra at Tahoe · Feb 21")."""
    m = re.search(r"\d{4}-\d{2}-\d{2}", title or "")
    if not m:
        return "Ski day"
    place = next((o.get("place") for o in outings if o.get("date") == m.group(0) and o.get("place")), None)
    day = datetime.date.fromisoformat(m.group(0)).strftime("%b %-d")
    return f"{place or 'Ski day'} · {day}"


def place(src: Path, dest: Path, height: int | None, cache: dict) -> None:
    """Copy (or re-encode) src to dest unless dest already holds that result."""
    key = f"{sha(src)}:{height or 'copy-v2'}"  # 720p re-encodes already dropped chapters
    if dest.is_file() and cache.get(str(dest)) == key:
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    if height and src.suffix == ".mp4":
        reencode(src, dest, height)
    elif src.suffix == ".mp4":
        strip(src, dest)
    else:
        shutil.copyfile(src, dest)
    cache[str(dest)] = key


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--collection", type=Path, required=True, help="Klip site/ski folder")
    ap.add_argument("--media-out", type=Path, help=f"where media goes (default: {PUBLIC.relative_to(ROOT)})")
    ap.add_argument("--media-base", default="/ski", help="URL the pages use for that folder")
    ap.add_argument("--height", type=int, help="re-encode videos to at most this height, e.g. 720")
    ap.add_argument("--keep-notes", action="store_true", help="keep review notes Klip included")
    ap.add_argument("--prune", action="store_true", help="delete unused files in public/ski")
    ap.add_argument("--data-json", type=Path, default=DATA,
                    help="the collection file to write (default: src/data/skiCollection.json; tests use a copy)")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args(argv)

    folder = args.collection.expanduser()
    doc = json.loads((folder / "collection.json").read_text(encoding="utf-8"))
    if doc.get("version") != VERSION or doc.get("sport") != "ski":
        print(f"not a Klip ski collection ({doc.get('version')}, {doc.get('sport')})", file=sys.stderr)
        return 2
    private = [c["id"] for c in doc["clips"]
               if c.get("failure") or set(c.get("labels") or []) & PRIVATE_LABELS]
    if private:
        print(f"refusing: {len(private)} clips are falls or have a friend in them, which never "
              "go on the site. Re-run Klip `collection` without --include-falls / "
              "--include-friends.", file=sys.stderr)
        return 2
    out_dir = (args.media_out.expanduser() if args.media_out else PUBLIC)
    base = args.media_base.rstrip("/")

    def files_of(item: dict) -> list[str]:
        names = [item["video"], item["poster"]]
        if item.get("sequence"):
            names.append(item["sequence"]["video"])
        return names

    wanted: list[str] = []
    for item in [*doc["clips"], *([doc["reel"]] if doc.get("reel") else [])]:
        for rel in files_of(item):
            name = Path(rel).name
            if not rel.startswith("media/") or not SAFE_NAME.match(name):
                print(f"refusing unexpected media path {rel!r}", file=sys.stderr)
                return 2
            src = folder / "media" / name
            if not src.is_file():
                print(f"missing {src}: run Klip collection again", file=sys.stderr)
                return 2
            if name.endswith(".mp4") and has_location(src):
                print(f"refusing {name}: it still carries location metadata", file=sys.stderr)
                return 2
            if name not in wanted:
                wanted.append(name)

    def url(rel: str) -> str:
        return f"{base}/{Path(rel).name}"

    clips = []
    for c in doc["clips"]:
        c = {k: v for k, v in c.items() if (k != "note" or args.keep_notes) and k not in PRIVATE_TEXT}
        c["video"], c["poster"] = url(c["video"]), url(c["poster"])
        if c.get("sequence"):
            c["sequence"] = {**c["sequence"], "video": url(c["sequence"]["video"])}
        clips.append(c)
    reel = None
    if doc.get("reel"):
        reel = {**doc["reel"], "video": url(doc["reel"]["video"]), "poster": url(doc["reel"]["poster"]),
                "chapters": [{**ch, "title": public_chapter(ch.get("title", ""), doc.get("outings", []))}
                             for ch in doc["reel"].get("chapters", [])]}

    total = sum((folder / "media" / n).stat().st_size for n in wanted)
    unused = sorted(p.name for p in out_dir.glob("*") if p.is_file()
                    and p.name not in wanted) if out_dir.is_dir() else []
    summary = {"clips": len(clips),
               "reel": bool(reel), "files": len(wanted), "sourceMB": round(total / 2**20, 1),
               "mediaFolder": str(out_dir), "unusedFiles": unused, "dryRun": args.dry_run}
    if args.dry_run:
        print(json.dumps(summary, indent=2))
        return 0

    cache_file = CACHE if not args.media_out else args.media_out.expanduser() / ".import-klip-ski.json"
    try:
        cache = json.loads(cache_file.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        cache = {}
    for name in wanted:
        place(folder / "media" / name, out_dir / name, args.height, cache)
    cache_file.parent.mkdir(parents=True, exist_ok=True)
    cache_file.write_text(json.dumps(cache, indent=2, sort_keys=True), encoding="utf-8")
    if args.prune and not args.media_out:
        for name in unused:
            (out_dir / name).unlink()
            cache.pop(str(out_dir / name), None)
        cache_file.write_text(json.dumps(cache, indent=2, sort_keys=True), encoding="utf-8")

    result = {
        "version": VERSION, "sport": "ski", "sportName": doc.get("sportName", "Skiing"),
        "note": "Generated by scripts/import-klip-ski.py from Adventure-Klip's `collection --sport ski`. "
                "Edit category copy in src/data/skiCategories.ts, not here.",
        "taxonomy": doc["taxonomy"], "labelSnapshot": doc.get("labelSnapshot"),
        "outings": [{k: v for k, v in o.items() if k not in PRIVATE_TEXT} for o in doc.get("outings", [])], **({"reel": reel} if reel else {}), "clips": clips}
    args.data_json.expanduser().write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    placed = sum((out_dir / n).stat().st_size for n in wanted)
    summary.update({"mediaMB": round(placed / 2**20, 1), "dryRun": False,
                    "pruned": len(unused) if args.prune and not args.media_out else 0})
    if not args.media_out and placed > REPO_BUDGET_MB * 2**20:
        summary["warning"] = (f"{placed / 2**20:.0f} MB in public/ski is a lot for git: try --height 720, "
                              "or --media-out/--media-base to host the files elsewhere")
    summary["next"] = ("npm run dev, open /photography/ski, then commit src/data/skiCollection.json"
                       + ("" if args.media_out else " and public/ski"))
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
