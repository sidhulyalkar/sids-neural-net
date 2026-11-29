#!/usr/bin/env python3
"""Bring the best snorkeling clips of each animal from an Adventure-Klip showcase into the
marine encounters page.

Klip's `showcase --sport snorkeling --by-animal` writes highlights.json and media/ (web
H.264 at most 1080p, camera metadata already removed). This copies the top clips of each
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
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
MEDIA_JSON = ROOT / "src" / "data" / "marineMedia.json"
PUBLIC = ROOT / "public" / "marine"
SPECIES_NAMES = {"manta_ray": "manta ray", "eagle_ray": "eagle ray", "stingray": "stingray",
                 "shark": "blacktip reef shark", "hawksbill_turtle": "hawksbill turtle",
                 "sea_turtle": "sea turtle", "fish": "reef fish"}
TRIPS_JSON = ROOT / "src" / "data" / "marineTrips.json"
# Only a model description the owner marked right, and only these fields of it, go public.
SEEN_FIELDS = ("behaviour", "behaviourNote", "count", "lifeStage", "description", "model", "checkedBy")
# Klip animal id -> species id on the page (the page has text for these).
SPECIES = {"manta_ray": "manta_ray", "eagle_ray": "eagle_ray", "stingray": "stingray",
           "shark": "shark", "sea_turtle": "sea_turtle", "fish": "fish"}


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
    job = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags", "-of", "json",
                          str(path)], capture_output=True, text=True, check=False)
    try:
        return json.loads(job.stdout or "{}").get("format", {}).get("tags", {})
    except ValueError:
        return {}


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
    ap.add_argument("--per-species", type=int, default=3)
    ap.add_argument("--stills", type=int, default=3, help="photos per species from its best clip")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args(argv)

    folder = args.showcase.expanduser()
    doc = json.loads((folder / "highlights.json").read_text(encoding="utf-8"))
    trips = json.loads(TRIPS_JSON.read_text(encoding="utf-8"))["trips"]
    picked: dict[str, list[dict]] = {}
    skipped = {}
    for h in doc.get("highlights", []):
        species = species_for(h.get("animal"), h.get("date"), trips)
        if not species:
            skipped[h.get("animal") or "no animal"] = skipped.get(h.get("animal") or "no animal", 0) + 1
            continue
        rows = picked.setdefault(species, [])
        if len(rows) >= args.per_species or any(r["id"] == h["id"] for r in rows):
            continue
        video, poster = folder / "media" / f'{h["id"]}.mp4', folder / "media" / f'{h["id"]}.jpg'
        if not video.is_file() or not poster.is_file():
            print(f"missing media for {h['id']}: run Klip showcase again", file=sys.stderr)
            continue
        if any("location" in k.lower() for k in tags_of(video)):
            print(f"refusing {video.name}: it still carries location metadata", file=sys.stderr)
            return 2
        rows.append({**h, "_video": video, "_poster": poster})

    media = json.loads(MEDIA_JSON.read_text(encoding="utf-8"))
    out = {k: [m for m in v if m.get("source") != "klip"] for k, v in media["species"].items()}
    for species, rows in picked.items():
        for rank, h in enumerate(rows, 1):
            name = f"{species.replace('_', '-')}-{rank}"
            seq = None
            if h.get("sequence"):
                seq_src = folder / "media" / Path(h["sequence"]["video"]).name
                if seq_src.is_file():
                    seq = {"video": f"/marine/{name}-sequence.mp4",
                           "durationSeconds": h["sequence"].get("durationS") or 0,
                           "parts": h["sequence"].get("parts") or 2}
            if not args.dry_run:
                copy(h["_video"], PUBLIC / f"{name}.mp4")
                copy(h["_poster"], PUBLIC / f"{name}.jpg")
                if seq:
                    copy(seq_src, PUBLIC / f"{name}-sequence.mp4")
            w, ht = h.get("width") or 16, h.get("height") or 9
            seen = public_seen(h)
            out.setdefault(species, []).append({
                "video": f"/marine/{name}.mp4", "poster": f"/marine/{name}.jpg",
                "durationSeconds": h.get("durationS") or 0, "aspectRatio": f"{w} / {ht}",
                **({"date": h["date"]} if h.get("date") else {}),
                # Klip's showcase spells the owner's ticks with spaces ("fish school")
                **({"ticks": [t.replace(" ", "_") for t in h["tags"]]} if h.get("tags") else {}),
                **({"seen": seen} if seen else {}),
                # present only if the owner ran Klip showcase with --include-notes
                **({"note": h["note"]} if h.get("note") else {}),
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
        MEDIA_JSON.write_text(json.dumps(media, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({"imported": summary, "skippedAnimals": skipped, "dryRun": args.dry_run,
                      "next": "npm run dev, open /photography/marine, then commit public/marine "
                              "and src/data/marineMedia.json"}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
