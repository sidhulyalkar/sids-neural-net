# Wild animals and the tide pools section

Two showcases built from Sid's own still photos of wild animals:

- **`/photography/wild`**: every animal photographed in the wild, grouped as mammals, birds, reptiles, amphibians, invertebrates, and ocean and shore. Every photo opens a full-screen viewer (arrows, swipe, Esc).
- **Tide pools & shore** on `/photography/marine` (`#tide-pools`): picks, supporting shots and honourable mentions, each with a short natural-history note. It sits below the filmed encounters.

One data file drives both: `src/data/wildAnimals.ts`. Images live in `public/wild/`, with a full size of about 570–1000 px and a thumbnail in `public/wild/thumbs/`.

## Rules

- **Wild only:** no pets, zoos or aquariums.
- **No location data in the files.** The images are WebP with no EXIF or XMP chunks, and a test checks this.
- **Places are regions only:** a state, a country, a national park or a bay ("Costa Rica", "Glacier NP, Montana", "Monterey Bay, California"). They come from Google Photos' own place for each photo, coarsened by hand. Photos taken around home are labelled just "California". Photos with no location in Google Photos have no place.
- **Identification confidence** appears on the page:
  - `sure`: the species is clear from the photo.
  - `likely`: the best match from the photo, worth confirming.
  - `group`: only the genus or family is certain. `scientificName` holds that group, and the page shows "species unconfirmed".

## Where the photos came from

**Search.** In November 2026, Claude searched Sid's Google Photos library for wildlife and animal groups, plus about 40 single-species terms.

**Review.** Every result, about 1,900 photos, was reviewed by eye. Most of the generic "animal" matches were Sid's dog. Every "coyote" match was the gray fox or the husky, so coyote is not listed.

**Selection.** The clearest photo of each animal was captured from the library at screen resolution. For full-resolution copies, export the originals and replace the files in place; the names and dimensions in `wildAnimals.ts` need updating to match.

Video items, such as the blue whale, are still frames. The footage itself is on the marine page.

**Full-resolution originals.** `scripts/wild-originals.json` names each photo's original file in Google Photos (for example `IMG_6349.HEIC`) and its size. Download those originals into a folder, then run `python3 scripts/import-wild-originals.py <folder>` (dry run) and again with `--write`. It rotates each image upright, scales it to 2000 px (thumbnails 640 px), strips all metadata and updates the sizes in `wildAnimals.ts`. HEIC needs `pip install pillow-heif`.

## Worth Sid's check

Sid confirmed every identification that was listed here for checking (2026-12-01). Those are now marked `sure`. The ones still marked `likely` or `group` on the page are best matches from the photo alone.

**Whales, Los Cabos, 21 Dec 2025:** the boat saw many humpbacks and one blue whale.
- The humpbacks are on the wild page and in the marine page's shore picks. Two stills that were first labelled as the blue whale (IMG_8992 and IMG_8996) are humpbacks: a black back with a stubby fin on a hump.
- The blue whale is IMG_9001 (9:22): a pale, mottled, very long back with a tall straight blow. Its still on the wild page is a frame from that clip.
- Humpback clips for the marine page are listed in `scripts/marine-cuts.json`. Cut them with `python3 scripts/cut-marine-clips.py <folder of originals> --write`: three clips, about 1 MB each at 720p. The blue whale keeps its longer footage.

**Confirmed by Sid:** the red-eyed tree frog, photographed on a hand, was wild. San Francisco's feral red-masked parakeets stay: they have bred wild in the city for decades.

**Corrections made during review** (the second pass used each photo's place in Google Photos):

- The "spiny-tailed iguana" on a boulder was in Miami, and the "green iguana" in Cabo; they are now the black and the Cape spiny-tailed iguana.
- The northern cardinal (St. Louis), American crocodile (Costa Rica) and green sea turtle (Hilo, Hawaiʻi) were raised from likely to sure.

- The "tiny sea star" is a brittle star.
- The float is a by-the-wind sailor (*Velella velella*), as Sid confirmed.

## Changing it

1. Edit the entry in `src/data/wildAnimals.ts`. Any species can move between groups. Set `shore` to show an animal on the marine page.
2. Add images to `public/wild/` and `public/wild/thumbs/` as WebP with no metadata.
3. Run `node --import tsx --test tests/wild-animals.test.ts`.
