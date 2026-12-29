#!/usr/bin/env python3
"""Bring every kept snorkeling clip of each animal from an Adventure-Klip showcase into the
marine encounters page, best first.

Klip's `showcase --sport snorkeling --by-animal --sequences` writes highlights.json and media/
(web H.264, camera metadata removed). This puts each animal's clips into public/marine/ (or
--media-out) and records them in src/data/marineMedia.json, ranked by Sid's own rating: his
starred best, then stars, then unrated keeps. Memories (rated 1-2) never reach the showcase.
A clip that shows two animals is listed under both but copied once. Hand-made entries (the
blue whale) are left alone; entries this script made before are replaced.

    python3 scripts/import-klip-marine.py --showcase "$R/highlight-library-v1/showcase"
    python3 scripts/import-klip-marine.py --showcase ... --height 720        # lighter files
    python3 scripts/import-klip-marine.py --showcase ... --sequences         # also full sequences
    python3 scripts/import-klip-marine.py --showcase ... --min-stars 4       # only 4-5 stars
    python3 scripts/import-klip-marine.py --showcase ... \\
        --media-out ~/marine-media --media-base https://media.example.com/marine

Nothing is uploaded or committed. Files it no longer uses are listed, and deleted only with
--prune.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
MEDIA_JSON = ROOT / "src" / "data" / "marineMedia.json"
TRIPS_JSON = ROOT / "src" / "data" / "marineTrips.json"
PUBLIC = ROOT / "public" / "marine"
CACHE_NAME = ".klip-import.json"                  # in the media folder, git-ignored
PREFIX = "klip-"                                   # every file this script places starts so
# Only a model description the owner marked right, and only these fields of it, go public.
SEEN_FIELDS = ("behaviour", "behaviourNote", "count", "lifeStage", "description", "model", "checkedBy")
# Klip animal id -> species id on the page (marineEncounters.ts has text for each).
SPECIES = {"manta_ray": "manta_ray", "eagle_ray": "eagle_ray", "stingray": "stingray",
           "shark": "shark", "sea_turtle": "sea_turtle", "fish": "fish",
           "dolphin": "dolphin", "octopus": "octopus", "eel": "eel"}
TIER_ORDER = {"best": 0, "keep": 1, "maybe": 2}


def species_for(animal: str | None, date: str | None, trips: list[dict]) -> str | None:
    """The page's species id for a Klip animal, re-filed by trip where the owner knows the
    exact species (the French Polynesia turtles were hawksbills; the Cabo one is unknown)."""
    species = SPECIES.get(animal or "")
    if not species or not date:
        return species
    for t in trips:
        if t["from"] <= date <= t["to"]:
            return (t.get("species") or {}).get(species, species)
    return species


def rank_key(h: dict) -> tuple:
    """Sid's starred best first, then his stars, then unrated keeps, then Klip's order."""
    return (TIER_ORDER.get(h.get("tier") or "", 3), -(h.get("stars") or 0), h.get("rank") or 0)


def safe_id(value) -> str:
    """Klip moment and sequence ids become file names: letters, digits, - and _ only."""
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,160}", value):
        raise ValueError(f"invalid media id: {value!r}")
    return value


def media_file(folder: Path, stem: str, ext: str) -> Path | None:
    """A regular file directly inside the showcase's media/ folder, or None if missing."""
    root = (folder / "media").resolve()
    path = root / f"{safe_id(stem)}{ext}"
    if path.is_symlink() or path.resolve().parent != root:
        raise ValueError(f"unsafe media path: {path.name}")
    return path if path.is_file() else None


def check_media_base(base: str, media_out) -> None:
    if base == "/marine":
        if media_out:
            raise SystemExit("--media-out needs --media-base, the https URL those files will be served from")
        return
    u = urlsplit(base)
    host = u.hostname or ""
    if (u.scheme != "https" or not host or u.username or u.password or u.query or u.fragment or not media_out
            or host.endswith(("googleusercontent.com", "photos.google.com", "photos.app.goo.gl"))):
        raise SystemExit("--media-base must be a stable https URL used with --media-out "
                         "(Google Photos links are not video hosts)")


def public_seen(h: dict) -> dict | None:
    seen = h.get("seen") or {}
    if seen.get("checkedBy") != "owner":
        return None
    return {k: seen[k] for k in SEEN_FIELDS if k in seen} or None


def sha(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def has_location(path: Path) -> bool:
    """True when the file carries location tags, or when ffprobe cannot read it: a clip
    we cannot inspect is treated as unsafe to publish (fail closed)."""
    try:
        job = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags:stream_tags",
                              "-of", "json", str(path)], capture_output=True, text=True, check=False)
    except FileNotFoundError:
        sys.exit("ffprobe not found: install ffmpeg so clips can be checked for location tags")
    try:
        doc = json.loads(job.stdout) if job.returncode == 0 and job.stdout else None
    except ValueError:
        doc = None
    if not isinstance(doc, dict):
        return True
    tags = [doc.get("format", {}).get("tags", {})] + [s.get("tags", {}) for s in doc.get("streams", [])]
    return any(w in k.lower() for t in tags for k in t for w in ("location", "gps", "iso6709"))


def place(src: Path, dest: Path, height: int | None, cache: dict) -> None:
    """Copy (or, for a video with --height, re-encode) src to dest unless dest already came
    from the same source with the same settings."""
    key = f"{sha(src)}:{f'h{height}-v2' if height else 'copy'}"
    if dest.is_file() and cache.get(dest.name) == key:
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    if height and src.suffix == ".mp4":
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-map_metadata", "-1",
                        "-vf", f"scale=-2:'min({height},ih)'", "-c:v", "libx264", "-preset", "slow",
                        "-crf", "23", "-maxrate", f"{max(1, height // 300)}M", "-bufsize", f"{2 * max(1, height // 300)}M", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
                        str(dest)], check=True)
    else:
        shutil.copyfile(src, dest)
    cache[dest.name] = key


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--showcase", type=Path, required=True, help="Klip showcase folder")
    ap.add_argument("--per-species", type=int, default=0, help="clips per animal (default 0: all)")
    ap.add_argument("--min-stars", type=float, help="drop rated clips below this (a starred best stays)")
    ap.add_argument("--height", type=int, help="re-encode videos to at most this height (720: about 2 Mbit/s)")
    ap.add_argument("--include-friends", action="store_true",
                    help="also clips ticked 'with a friend' (off by default: other people stay off the site)")
    ap.add_argument("--sequences", action="store_true",
                    help="also bring Klip's full sequences (long and heavy; off by default)")
    ap.add_argument("--media-out", type=Path, help="where files go (default: public/marine)")
    ap.add_argument("--media-base", default="/marine", help="URL the page uses for that folder")
    ap.add_argument("--prune", action="store_true", help="delete klip-* files the page no longer uses")
    ap.add_argument("--media-json", type=Path, default=MEDIA_JSON,
                    help="the media list to update (default: src/data/marineMedia.json; tests use a copy)")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args(argv)

    folder = args.showcase.expanduser()
    doc = json.loads((folder / "highlights.json").read_text(encoding="utf-8"))
    if doc.get("version") != "klip-highlight-showcase-v1":
        raise SystemExit(f"{folder} is not a Klip showcase (v1)")
    check_media_base(args.media_base.rstrip("/"), args.media_out)
    trips = json.loads(TRIPS_JSON.read_text(encoding="utf-8"))["trips"]
    out_dir = (args.media_out.expanduser() if args.media_out else PUBLIC)
    base = args.media_base.rstrip("/")

    picked: dict[str, list[dict]] = {}
    skipped: dict[str, int] = {}
    friends = set()
    missing = []
    for h in sorted(doc.get("highlights", []), key=rank_key):
        species = species_for(h.get("animal"), h.get("date"), trips)
        if not species:
            key = h.get("animal") or "no animal"
            skipped[key] = skipped.get(key, 0) + 1
            continue
        if "companion" in (h.get("tags") or []) and not args.include_friends:
            friends.add(h["id"])
            continue
        if args.min_stars and h.get("tier") != "best" and (h.get("stars") or 0) < args.min_stars:
            continue
        rows = picked.setdefault(species, [])
        if any(r["id"] == h["id"] for r in rows) or (args.per_species and len(rows) >= args.per_species):
            continue
        video, poster = media_file(folder, h["id"], ".mp4"), media_file(folder, h["id"], ".jpg")
        if not video or not poster:
            missing.append(h["id"])
            continue
        seq_src = None
        if h.get("sequence") and args.sequences:
            seq_src = media_file(folder, Path(h["sequence"]["video"]).stem, ".mp4")
        rows.append({**h, "_video": video, "_poster": poster, "_seq": seq_src})

    # Check every file before writing anything.
    files: dict[str, Path] = {}
    for rows in picked.values():
        for h in rows:
            files[f'{PREFIX}{h["id"]}.mp4'] = h["_video"]
            files[f'{PREFIX}{h["id"]}.jpg'] = h["_poster"]
            if h["_seq"]:
                files[f'{PREFIX}{h["_seq"].stem}.mp4'] = h["_seq"]
    located = [src.name for name, src in files.items() if name.endswith(".mp4") and has_location(src)]
    if located:
        print(f"refusing: still carry location metadata: {', '.join(sorted(set(located)))}", file=sys.stderr)
        return 2

    CACHE = out_dir / CACHE_NAME                  # source hash per placed file
    cache = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.is_file() else {}
    if not args.dry_run:
        for name, src in files.items():
            place(src, out_dir / name, args.height, cache)
        out_dir.mkdir(parents=True, exist_ok=True)
        CACHE.write_text(json.dumps(cache, indent=1, sort_keys=True) + "\n", encoding="utf-8")

    media_json = args.media_json.expanduser().resolve()
    media = json.loads(media_json.read_text(encoding="utf-8"))
    out = {k: [m for m in v if m.get("source") != "klip"] for k, v in media["species"].items()}
    for species, rows in picked.items():
        for rank, h in enumerate(rows, 1):
            w, ht = h.get("width") or 16, h.get("height") or 9
            seen = public_seen(h)
            seq = h.get("sequence") if h["_seq"] else None
            out.setdefault(species, []).append({
                "video": f'{base}/{PREFIX}{h["id"]}.mp4', "poster": f'{base}/{PREFIX}{h["id"]}.jpg',
                "durationSeconds": h.get("durationS") or 0, "aspectRatio": f"{w} / {ht}",
                **({"date": h["date"]} if h.get("date") else {}),
                # Klip's showcase spells the owner's ticks with spaces ("fish school")
                **({"ticks": [t.replace(" ", "_") for t in h["tags"]]} if h.get("tags") else {}),
                **({"seen": seen} if seen else {}),
                # present only if the owner ran Klip showcase with --include-notes
                **({"note": h["note"]} if h.get("note") else {}),
                **({"sequence": {"video": f'{base}/{PREFIX}{h["_seq"].stem}.mp4',
                                 "durationSeconds": seq.get("durationS") or 0,
                                 "parts": seq.get("parts") or 2}} if seq else {}),
                "rank": rank, "source": "klip", "klipId": h["id"],
                "stars": h.get("stars"), "best": h.get("tier") == "best"})
    media["species"] = {k: v for k, v in out.items() if v}

    used = set(files)
    unused = sorted(p.name for p in out_dir.glob(f"{PREFIX}*") if p.name not in used) if out_dir.is_dir() else []
    if args.prune and not args.dry_run:
        for name in unused:
            (out_dir / name).unlink()
            cache.pop(name, None)
        CACHE.write_text(json.dumps(cache, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    if not args.dry_run:
        tmp = media_json.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(media, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        tmp.replace(media_json)

    sizes = {n: (out_dir / n).stat().st_size for n in used if (out_dir / n).is_file()}
    placed = sum(sizes.values())
    mb = lambda n: round(n / 2 ** 20, 1)  # noqa: E731
    summary = {
        # per animal: clip count and Sid's stars, best first ("-" = unrated)
        "imported": {s: f'{len(r)} clip{"s" if len(r) != 1 else ""}: '
                     + " ".join(f'{x["stars"]:g}' if x.get("stars") else "-" for x in r) for s, r in picked.items()},
        "filesPlaced": len(used), "megabytes": mb(placed),
        "sequenceMegabytes": mb(sum(v for n, v in sizes.items() if n.startswith(f"{PREFIX}seq"))),
        "largestFiles": {n: mb(v) for n, v in sorted(sizes.items(), key=lambda kv: -kv[1])[:5]},
        "skippedAnimals": skipped, "missingMedia": missing, "leftOutWithAFriend": sorted(friends),
        ("pruned" if args.prune else "unusedFiles"): unused, "dryRun": args.dry_run,
        "next": "npm run dev, open /photography/marine, then commit public/marine and src/data/marineMedia.json",
    }
    if missing:
        summary["fix"] = "rerun Klip export, then showcase, for the missing clips"
    if placed > 150 * 2 ** 20 and not args.media_out:
        tips = ([] if args.height else ["--height 720"]) + (["leave out --sequences"] if args.sequences else []) + [
            "--min-stars 4", "--media-out/--media-base to host the files elsewhere"]
        summary["warning"] = f"{placed / 2 ** 20:.0f} MB in public/marine is a lot for git; try " + ", ".join(tips)
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
