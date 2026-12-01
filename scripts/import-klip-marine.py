#!/usr/bin/env python3
"""Bring the best snorkeling clips of each animal from an Adventure-Klip showcase into the
marine encounters page. By default imports all supplied eligible clips.

Klip's `showcase --sport snorkeling --by-animal` writes highlights.json and media/ (web
H.264 at most 1080p, camera metadata already removed). This copies the selected clips of each
animal into public/marine/ and records them in src/data/marineMedia.json. Hand-made entries
(the blue whale) are left alone; entries this script made before are replaced.

    python3 scripts/import-klip-marine.py \\
      --showcase ~/AdventureAI-clean.QJnopt/reports/highlight-library-v1/showcase --per-species 3

Nothing is uploaded: commit the files (or host them elsewhere) when you are happy with them.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import re
from urllib.parse import urlsplit
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
MEDIA_JSON = ROOT / "src" / "data" / "marineMedia.json"
PUBLIC = ROOT / "public" / "marine"
SPECIES_NAMES = {"manta_ray": "manta ray", "eagle_ray": "eagle ray", "stingray": "stingray",
                 "shark": "blacktip reef shark", "hawksbill_turtle": "hawksbill turtle",
                 "sea_turtle": "sea turtle", "fish": "reef fish", "dolphin": "dolphin",
                 "octopus": "octopus", "eel": "eel", "needlefish": "needlefish",
                 "other_animal": "unidentified marine animal"}
TRIPS_JSON = ROOT / "src" / "data" / "marineTrips.json"
# Only a model description the owner marked right, and only these fields of it, go public.
SEEN_FIELDS = ("behaviour", "behaviourNote", "count", "lifeStage", "description", "model", "checkedBy")
# Klip animal id -> species id on the page (the page has text for these).
SPECIES = {"manta_ray": "manta_ray", "eagle_ray": "eagle_ray", "stingray": "stingray",
           "shark": "shark", "sea_turtle": "sea_turtle", "fish": "fish",
           "dolphin": "dolphin", "octopus": "octopus", "eel": "eel",
           "needlefish": "needlefish", "other_animal": "other_animal"}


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


def tags_of(path: Path) -> dict:
    job = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags:stream_tags", "-of", "json",
                          str(path)], capture_output=True, text=True, check=True)
    doc = json.loads(job.stdout)
    tags = dict(doc.get("format", {}).get("tags", {}))
    for stream in doc.get("streams", []):
        tags.update(stream.get("tags", {}))
    return tags


def validate_video(path: Path) -> None:
    if any("location" in k.lower() or "gps" in k.lower() or "iso6709" in k.lower()
           for k in tags_of(path)):
        raise ValueError(f"refusing location metadata in {path.name}")


def safe_id(value: str) -> str:
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,160}", value):
        raise ValueError("invalid media id")
    return value


def media_file(folder: Path, name: str) -> Path:
    root = (folder / "media").resolve()
    path = root / name
    if path.resolve().parent != root or not path.is_file() or path.is_symlink():
        raise ValueError(f"missing or unsafe media: {name}")
    return path


def stills(video: Path, dest_stem: Path, count: int) -> list[dict]:
    """Evenly spaced frames from a clip, as JPEGs, for the photo strip."""
    job = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=width,height",
                          "-select_streams", "v:0", "-of", "json", str(video)], capture_output=True, text=True)
    doc = json.loads(job.stdout or "{}")
    seconds = float(doc.get("format", {}).get("duration") or 0)
    w, h = (doc.get("streams") or [{}])[0].get("width", 16), (doc.get("streams") or [{}])[0].get("height", 9)
    out = []
    for k in range(count):
        at = seconds * (k + 1) / (count + 1)
        dest = dest_stem.with_name(f"{dest_stem.name}-{k + 1}.jpg")
        subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{at:.2f}", "-i", str(video), "-frames:v", "1",
                        "-map_metadata", "-1", "-q:v", "3", "-y", str(dest)], check=True)
        out.append({"src": f"/marine/{dest.name}", "width": w, "height": h})
    return out


def copy(src: Path, dest: Path) -> None:
    if not (dest.is_file() and sha(dest) == sha(src)):
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dest)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--showcase", type=Path, required=True, help="Klip showcase folder")
    ap.add_argument("--per-species", type=int, default=0, help="0 means every supplied encounter")
    ap.add_argument("--media-out", type=Path, help="external media staging folder")
    ap.add_argument("--media-base", default="/marine", help="stable HTTPS playback base")
    ap.add_argument("--keep-notes", action="store_true")
    ap.add_argument("--stills", type=int, default=3, help="photos per species from its best clip")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args(argv)
    if args.per_species < 0 or args.stills < 0:
        ap.error("limits must be nonnegative")
    base = args.media_base.rstrip("/")
    dest = args.media_out.expanduser() if args.media_out else PUBLIC
    if base != "/marine":
        parsed = urlsplit(base)
        if (parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password
                or parsed.query or parsed.fragment or parsed.hostname.endswith(("googleusercontent.com", "photos.google.com", "photos.app.goo.gl"))
                or not args.media_out):
            ap.error("use a stable HTTPS media base with --media-out; Google Photos links are not playback URLs")
    elif args.media_out:
        ap.error("--media-out requires an external --media-base")

    folder = args.showcase.expanduser()
    doc = json.loads((folder / "highlights.json").read_text(encoding="utf-8"))
    if doc.get("version") != "klip-highlight-showcase-v1":
        raise ValueError("not a Klip showcase v1")
    trips = json.loads(TRIPS_JSON.read_text(encoding="utf-8"))["trips"]
    picked: dict[str, list[dict]] = {}
    skipped = {}
    for h in doc.get("highlights", []):
        species = species_for(h.get("animal"), h.get("date"), trips)
        if not species:
            skipped[h.get("animal") or "no animal"] = skipped.get(h.get("animal") or "no animal", 0) + 1
            continue
        rows = picked.setdefault(species, [])
        if (args.per_species and len(rows) >= args.per_species) or any(r["id"] == h["id"] for r in rows):
            continue
        mid = safe_id(h["id"])
        video, poster = media_file(folder, f"{mid}.mp4"), media_file(folder, f"{mid}.jpg")
        validate_video(video)
        seq_src = None
        if h.get("sequence"):
            seq_name = Path(h["sequence"]["video"]).name
            if not re.fullmatch(r"[A-Za-z0-9_-]+\.mp4", seq_name):
                raise ValueError("invalid sequence filename")
            seq_src = media_file(folder, seq_name)
            validate_video(seq_src)
        rows.append({**h, "_video": video, "_poster": poster, "_sequence": seq_src})

    if not any(picked.values()) or skipped:
        raise ValueError(f"empty or unmapped encounters: {skipped}; site data unchanged")
    media = json.loads(MEDIA_JSON.read_text(encoding="utf-8"))
    out = {k: [m for m in v if m.get("source") != "klip"] for k, v in media["species"].items()}
    for species, rows in picked.items():
        for rank, h in enumerate(rows, 1):
            name = f"klip-{species}-{safe_id(h['id'])}-{sha(h['_video'])[:12]}"
            seq = None
            if h.get("sequence"):
                seq_src = h["_sequence"]
                if seq_src:
                    seq = {"video": f"{base}/{name}-sequence-{sha(seq_src)[:12]}.mp4",
                           "durationSeconds": h["sequence"].get("durationS") or 0,
                           "parts": h["sequence"].get("parts") or 2}
            if not args.dry_run:
                copy(h["_video"], dest / f"{name}.mp4")
                copy(h["_poster"], dest / f"{name}.jpg")
                if seq:
                    copy(seq_src, dest / seq["video"].rsplit("/", 1)[-1])
            w, ht = h.get("width") or 16, h.get("height") or 9
            seen = public_seen(h)
            out.setdefault(species, []).append({
                "video": f"{base}/{name}.mp4", "poster": f"{base}/{name}.jpg",
                "durationSeconds": h.get("durationS") or 0, "aspectRatio": f"{w} / {ht}",
                **({"date": h["date"]} if h.get("date") else {}),
                # Klip's showcase spells the owner's ticks with spaces ("fish school")
                **({"ticks": [t.replace(" ", "_") for t in h["tags"]]} if h.get("tags") else {}),
                **({"seen": seen} if seen else {}),
                # present only if the owner ran Klip showcase with --include-notes
                **({"note": h["note"]} if args.keep_notes and h.get("note") else {}),
                **({"sequence": seq} if seq else {}),
                "rank": rank, "source": "klip", "klipId": h["id"],
                # the owner's rating: starred best, or 1-5 stars
                "stars": h.get("stars"), "best": h.get("tier") == "best"})
    media["species"] = out
    photos = {k: [p for p in v if p.get("source") != "klip"] for k, v in (media.get("photos") or {}).items()}
    for species, rows in picked.items():
        if args.dry_run or not args.stills or not rows or photos.get(species):
            continue                      # hand-made photos (with pins) win
        name = SPECIES_NAMES.get(species, species.replace("_", " "))
        for k, still in enumerate(stills(rows[0]["_video"], PUBLIC / f"{species.replace('_', '-')}-photo",
                                         args.stills), 1):
            photos.setdefault(species, []).append({
                **still, "alt": f"A frame from my footage of a {name}",
                "caption": f"{name.capitalize()}, frame {k}", "source": "klip"})
    media["photos"] = photos
    summary = {s: len(r) for s, r in picked.items()}
    if not args.dry_run:
        tmp = MEDIA_JSON.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(media, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        tmp.replace(MEDIA_JSON)
    print(json.dumps({"imported": summary, "skippedAnimals": skipped, "dryRun": args.dry_run,
                      "next": "npm run dev, open /photography/marine, then commit public/marine "
                              "and src/data/marineMedia.json"}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
