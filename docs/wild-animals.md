# Wild animals and the tide pools section

Two showcases built from Sid's own still photos of wild animals:

- **`/photography/wild`**: every animal photographed in the wild, grouped as mammals, birds, reptiles, amphibians, invertebrates, and ocean and shore. Every photo opens a full-screen viewer (arrows, swipe, Esc).
- **Tide pools & shore** on `/photography/marine` (`#tide-pools`): picks, supporting shots and honourable mentions, each with a short natural-history note. It sits below the filmed encounters.

One data file drives both: `src/data/wildAnimals.ts`. Images live in `public/wild/`, with a full size of about 570–1000 px and a thumbnail in `public/wild/thumbs/`.

## Rules

- **Wild only:** no pets, zoos or aquariums.
- **No location data.** The images are WebP with no EXIF or XMP chunks, and a test checks this. `place` is set only where the trip is certain (Los Cabos, French Polynesia) and is never more precise than a region.
- **Identification confidence** appears on the page:
  - `sure`: the species is clear from the photo.
  - `likely`: the best match from the photo, worth confirming.
  - `group`: only the genus or family is certain. `scientificName` holds that group, and the page shows "species unconfirmed".

## Where the photos came from

**Search.** In November 2026, Claude searched Sid's Google Photos library for wildlife and animal groups, plus about 40 single-species terms.

**Review.** Every result, about 1,900 photos, was reviewed by eye. Most of the generic "animal" matches were Sid's dog. Every "coyote" match was the gray fox or the husky, so coyote is not listed.

**Selection.** The clearest photo of each animal was captured from the library at screen resolution. For full-resolution copies, export the originals and replace the files in place; the names and dimensions in `wildAnimals.ts` need updating to match.

Video items, such as the blue whale, are still frames. The footage itself is on the marine page.

## Worth Sid's check

Places are left blank except the trips noted above: the Dec 2023 rainforest trip, Hawai'i (Dec 2018) and the California tide pools are not named.

Confirm or correct the identifications marked `likely`:

- Green iguana (Los Cabos, Dec 2025): was it wild?
- Gray fox and mule deer
- Sea lemon
- Octopus (*O. rubescens*)
- Opalescent nudibranch
- Pink whipray
- Starburst anemone
- Killdeer
- Black phoebe

**Blue whale:** listed as a blue whale, which matches Sid's notes for Los Cabos, Dec 2025. Earlier chat drafts called the Dec 21 clip a humpback.

**Corrections made during review:**

- The "tiny sea star" is a brittle star.
- The float is a by-the-wind sailor (*Velella velella*), as Sid confirmed.

## Changing it

1. Edit the entry in `src/data/wildAnimals.ts`. Any species can move between groups. Set `shore` to show an animal on the marine page.
2. Add images to `public/wild/` and `public/wild/thumbs/` as WebP with no metadata.
3. Run `node --import tsx --test tests/wild-animals.test.ts`.
