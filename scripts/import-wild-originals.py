#!/usr/bin/env python3
"""Replace the wild-animal screen captures with full-resolution originals.

The photos on /photography/wild and the marine page's tide-pools section were first published as
screen captures of about 570-1000 px. scripts/wild-originals.json names the original file behind each
one (for example IMG_6349.HEIC) and its size.

Workflow:
1. In Google Photos, select the originals (or use Google Takeout) and download them into one folder.
   The file names must be the originals' names; subfolders are searched too.
2. Dry run, to see what would change:
     python3 scripts/import-wild-originals.py ~/Downloads/wild-originals
3. Write the images:
     python3 scripts/import-wild-originals.py ~/Downloads/wild-originals --write
4. Check the pages, then run: node --import tsx --test tests/wild-animals.test.ts

Each original is rotated upright, scaled to at most --max-edge px on its long edge (thumbnails at most
--thumb-edge px), and saved as WebP with no EXIF, XMP or GPS data. The new size is written back into
src/data/wildAnimals.ts. Video stills (kind "video-still") are skipped: export a frame by hand.
Nothing is deleted, and a slug whose original is not in the folder keeps its current capture.

Install HEIC support when needed:
  python3 -m pip install pillow pillow-heif
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

from PIL import Image, ImageOps

try:
    from pillow_heif import register_heif_opener

    register_heif_opener()
    HEIF = True
except ImportError:  # pragma: no cover - optional dependency
    HEIF = False

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "scripts" / "wild-originals.json"
DATA = ROOT / "src" / "data" / "wildAnimals.ts"
OUT = ROOT / "public" / "wild"


def find_originals(folder: Path) -> dict[str, Path]:
    """Every file under folder, by lower-cased name. Later duplicates do not replace earlier ones."""
    found: dict[str, Path] = {}
    for path in sorted(folder.rglob("*")):
        if path.is_file():
            found.setdefault(path.name.lower(), path)
    return found


def save_webp(image: Image.Image, path: Path, edge: int, quality: int) -> tuple[int, int]:
    copy = image.copy()
    copy.thumbnail((edge, edge), Image.Resampling.LANCZOS)
    # A fresh image carries no info dict, so no EXIF, XMP or ICC-embedded GPS reaches the file.
    clean = Image.new("RGB", copy.size)
    clean.paste(copy)
    clean.save(path, "WEBP", quality=quality, method=6)
    return clean.size


def update_dimensions(source: str, slug: str, width: int, height: int) -> tuple[str, int]:
    pattern = re.compile(rf"(src: '/wild/{re.escape(slug)}\.webp'[^}}]*?width: )\d+(, height: )\d+")
    return pattern.subn(rf"\g<1>{width}\g<2>{height}", source)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("folder", type=Path, help="folder holding the downloaded originals")
    parser.add_argument("--write", action="store_true", help="write images and sizes (default: dry run)")
    parser.add_argument("--max-edge", type=int, default=2000)
    parser.add_argument("--thumb-edge", type=int, default=640)
    args = parser.parse_args()

    manifest: dict[str, dict] = json.loads(MANIFEST.read_text())
    originals = find_originals(args.folder.expanduser())
    # A HEIC that Google Photos or Takeout exported as JPEG keeps its name but not its extension.
    image_types = {".heic", ".heif", ".jpg", ".jpeg", ".png", ".webp"}
    by_stem: dict[str, Path] = {}
    for path in originals.values():
        if path.suffix.lower() in image_types:
            by_stem.setdefault(path.stem.lower(), path)
    data = DATA.read_text()
    done, missing, skipped = [], [], []

    for slug, entry in manifest.items():
        if entry.get("kind") == "video-still":
            skipped.append(f"{slug} (video still from {entry['original']})")
            continue
        path = originals.get(entry["original"].lower()) or by_stem.get(Path(entry["original"]).stem.lower())
        if path is None:
            missing.append(f"{slug}: {entry['original']}")
            continue
        if path.suffix.lower() == ".heic" and not HEIF:
            missing.append(f"{slug}: {path.name} needs pillow-heif")
            continue
        image = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
        if args.write:
            width, height = save_webp(image, OUT / f"{slug}.webp", args.max_edge, 80)
            save_webp(image, OUT / "thumbs" / f"{slug}.webp", args.thumb_edge, 74)
            data, count = update_dimensions(data, slug, width, height)
            if count == 0:
                missing.append(f"{slug}: not found in wildAnimals.ts")
                continue
        done.append(f"{slug} <- {path.name}")

    if args.write:
        DATA.write_text(data)
    verb = "replaced" if args.write else "would replace"
    print(f"{verb} {len(done)}:")
    print("\n".join(f"  {line}" for line in done))
    if missing:
        print(f"not found ({len(missing)}):")
        print("\n".join(f"  {line}" for line in missing))
    if skipped:
        print(f"skipped ({len(skipped)}):")
        print("\n".join(f"  {line}" for line in skipped))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
