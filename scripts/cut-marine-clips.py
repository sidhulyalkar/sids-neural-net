#!/usr/bin/env python3
"""Cut short, light clips for the marine encounters page from Sid's original phone videos.

scripts/marine-cuts.json lists each cut: the original file (for example IMG_8996.MOV), where to
start, how long, the species and a caption. This is how the humpbacks were added: common animals
get a few short clips at 720p, so they cost about a megabyte each.

Workflow:
1. Download the originals named in marine-cuts.json from Google Photos into one folder.
2. Dry run:   python3 scripts/cut-marine-clips.py ~/Downloads/whales
3. Cut them:  python3 scripts/cut-marine-clips.py ~/Downloads/whales --write
4. Check:     node --import tsx --test tests/marine-encounters.test.ts

Each clip is re-encoded to fit 1280x720 (H.264, no audio, no metadata, fast start), and a poster
frame is taken from its middle. The entries go into src/data/marineMedia.json as hand-made
entries, which scripts/import-klip-marine.py leaves alone. Re-running replaces a clip of the same
name and nothing else. Needs ffmpeg.
"""

from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CUTS = ROOT / "scripts" / "marine-cuts.json"
MEDIA_JSON = ROOT / "src" / "data" / "marineMedia.json"
PUBLIC = ROOT / "public" / "marine"


def find(folder: Path, name: str) -> Path | None:
    files = [p for p in folder.rglob("*") if p.is_file()]
    for p in files:
        if p.name.lower() == name.lower():
            return p
    stem = Path(name).stem.lower()
    for p in files:
        if p.stem.lower() == stem and p.suffix.lower() in {".mov", ".mp4", ".m4v"}:
            return p
    return None


def probe(path: Path) -> tuple[int, int, float]:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
         "-show_entries", "format=duration", "-of", "json", str(path)],
        capture_output=True, text=True, check=True).stdout
    doc = json.loads(out)
    s = doc["streams"][0]
    return int(s["width"]), int(s["height"]), float(doc["format"]["duration"])


def cut(src: Path, dest: Path, start: float, duration: float, crf: int) -> None:
    fit = "scale=w='min(1280,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-t", str(duration), "-i", str(src),
         "-map_metadata", "-1", "-map_chapters", "-1", "-vf", fit, "-r", "30", "-c:v", "libx264",
         "-preset", "slow", "-crf", str(crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
         str(dest)], check=True)


def poster(video: Path, dest: Path, at: float) -> None:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", str(at), "-i", str(video), "-frames:v", "1",
         "-map_metadata", "-1", "-q:v", "4", str(dest)], check=True)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder", type=Path, help="folder holding the downloaded originals")
    ap.add_argument("--write", action="store_true", help="cut clips and update marineMedia.json")
    ap.add_argument("--crf", type=int, default=30, help="H.264 quality; higher is smaller (default 30)")
    ap.add_argument("--cuts", type=Path, default=CUTS)
    ap.add_argument("--media-json", type=Path, default=MEDIA_JSON)
    ap.add_argument("--media-out", type=Path, default=PUBLIC)
    ap.add_argument("--media-base", default="/marine")
    args = ap.parse_args(argv)

    cuts = json.loads(args.cuts.read_text())["cuts"]
    folder = args.folder.expanduser()
    media = json.loads(args.media_json.read_text())
    base = args.media_base.rstrip("/")
    total, missing = 0, []
    for rank, c in enumerate(cuts, start=1):
        src = find(folder, c["original"])
        if src is None:
            missing.append(f'{c["name"]}: {c["original"]}')
            continue
        if not args.write:
            print(f'would cut {c["name"]}: {src.name} {c["start"]}s +{c["duration"]}s')
            continue
        args.media_out.mkdir(parents=True, exist_ok=True)
        video, still = args.media_out / f'{c["name"]}.mp4', args.media_out / f'{c["name"]}.jpg'
        cut(src, video, c["start"], c["duration"], args.crf)
        width, height, duration = probe(video)
        poster(video, still, duration / 2)
        size = video.stat().st_size
        total += size
        entry = {
            "video": f'{base}/{video.name}',
            "poster": f'{base}/{still.name}',
            "durationSeconds": round(duration, 1),
            "aspectRatio": f"{width} / {height}",
            "date": c.get("date"),
            "caption": c.get("caption"),
            "rank": c.get("rank", rank),
        }
        if c.get("seen"):
            entry["seen"] = {**c["seen"], "model": "hand-cut", "checkedBy": "owner"}
        rows = media["species"].setdefault(c["species"], [])
        rows[:] = [r for r in rows if r.get("video") != entry["video"]] + [{k: v for k, v in entry.items() if v is not None}]
        print(f'cut {c["name"]}: {width}x{height}, {duration:.1f}s, {size / 1e6:.2f} MB')
    if args.write:
        args.media_json.write_text(json.dumps(media, indent=2, ensure_ascii=False) + "\n")
        print(f"total {total / 1e6:.2f} MB")
    if missing:
        print("not found:\n" + "\n".join(f"  {m}" for m in missing))
    return 1 if missing and args.write else 0


if __name__ == "__main__":
    raise SystemExit(main())
