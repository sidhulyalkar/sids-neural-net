# Marine encounters (`/photography/marine`)

A field-notes page for the marine animals Sid has met first-hand, linked from the motion
studies section of the Visual Cortex (`/photography`). It follows the rest of the site: mono
eyebrows, light headings, hairline borders, the cyan accent, nothing decorative.

## The words: `src/data/marineJournal.ts`

Everything written in Sid's voice lives in one file, separate from the code, so he can rewrite it:
`captions` (one per entry, keyed by its anchor, each opening into a `story`), `legNotes` (one
per island or town: how Mo'orea got its shape, Bora Bora and motu and atolls), `adventures`
(what we did besides the reef, per island: breakfast at the Papeete market, the swing and Three
Coconuts Pass, Mount Rotui, black pearls on Tahiti) and `reefMoments` (two-to-four-second cuts of a
fish that could be named, or a kind of reef, per island). Photos live in `public/marine/{food,moorea,pearls}/`:
screen captures of Sid's Google Photos, re-saved as WebP with no camera or location metadata. Reef
cuts live in `public/marine/reef/`, re-encoded from the published clips with metadata stripped.
Every fact links to its source. A test fails if an entry has no caption, a caption points at
nothing, or a moment or photo file is missing.

## Layout: an adventure journal

1. **Opening reel:** the best clip of each animal (by Sid's own rating, which the page never
   shows), whale first. Each card says only the animal, the day and the place.
2. **Contents:** one line of intro, then the trips as chapters, each listing its animals by the
   day they were first filmed.
3. **Chapters** (`journal()` in `marineEncounters.ts`): one per trip in `marineTrips.json`, split
   into its islands or towns by date (`legs`, from Sid's photo locations: Papeete 20 Dec 2024,
   Mo'orea 21–24 Dec, Bora Bora 25–27 Dec, Tahiti 28 Dec). Each opens in Google Earth and has its
   own note; a stop with no clips (Papeete, Tahiti) still shows when it has a note, adventures or
   reef moments. Under each island: its animals, then "reef life", then its adventures.
4. **Entries:** one per animal per island, by date: name first, the day and island as a small
   footnote, then the clip, the caption, and a "story & fun facts" toggle with:
   * the best clip of that trip;
   * `seen` (or `seenIn[trip]`): what the footage itself shows, written from the clips;
   * the facts as questions and answers (`asks` lines up with `remarkable`);
   * how to spot one, facts specific to that place, and a collapsed "more notes";
   * "check the facts": links to FishBase, GBIF, OBIS, NOAA Fisheries or the Manta Trust
     (`sources`; the scientific name links to the first);
   * the rest of that trip's clips as a strip of stills, captioned with the day.
   An animal met again on a later trip (reef fish in Los Cabos) gets that trip's clips, its own
   `seenIn` note and a link back to where it was first met, not the facts again.
5. **Colophon:** how the clips were found (Klip) and where the natural history comes from.

No stars, picks, durations or counts are shown: ratings only order the clips.

## Footage

* **Species text:** `src/data/marineEncounters.ts`, written by hand. General natural history
  only; `seen` describes only what that species' footage shows. Scientific names stay at
  genus or family level unless the species in the footage is certain. Species marked
  `filmedOnly` (octopus, moray eel, dolphin) appear only if Sid's footage has them and are
  never listed as met without a clip.
* **Blue whale:** hand-cut with Adventure-Klip's `scripts/klip_feature_clip.py`.
* **Snorkeling:** every clip Sid kept of each animal, from Klip (memories rated 1–2 stay out):

  ```bash
  # in adventure-klip (branch highlights/library-settle-merge-v1)
  $PY scripts/klip_highlight_library.py export --reports "$R" --trusted-source-root "$SRC" \
      --sport snorkeling --purpose highlight keep --sequences
  $PY scripts/klip_highlight_library.py showcase --reports "$R" --ledgers "$L" \
      --sport snorkeling --by-animal --sequences            # every kept clip per animal

  # here
  python3 scripts/import-klip-marine.py --showcase "$R/highlight-library-v1/showcase" --height 720
  ```

  Options: `--min-stars 4` (only 4–5★, a starred best always stays), `--per-species N`,
  `--height 720` (720p at about 2 Mbit/s), `--sequences` (also Klip's full sequences: long
  and heavy, so off by default), `--media-out DIR --media-base URL` (host the files elsewhere),
  `--include-friends` (clips ticked "with a friend"; off by default, so other people stay
  off the public site), `--prune` (delete `klip-*` files no longer used; without it they are only listed),
  `--dry-run`. Files are named `klip-<moment id>`, so a clip showing two animals is copied once.
  The import refuses any clip still carrying location metadata, checks every file before
  writing, and replaces only entries it made before.
* **Order:** within an animal, Sid's starred best, then his stars, then Klip's order, unrated
  keeps last.

## Places and what each clip shows

* `src/data/marineTrips.json` says where each trip was, by date (December 2024: Papeete, Mo'orea,
  Bora Bora and Tahiti; December 2025: Los Cabos). A clip's place comes from its date, unless
  `clipLegs` places it by Klip id: some clips were processed days after they were filmed, so the
  file date is late (the hawksbill was filmed on Mo'orea but dated 25 Dec, in Bora Bora). A placed
  clip shows its island but no day.
* A trip can re-file an animal when the exact species is known: turtles filmed in French
  Polynesia go to the hawksbill; a turtle filmed in Los Cabos stays "sea turtle, species unsure".
* A behaviour (and what it means for that animal) appears only when Klip exported a description
  Sid marked **right** (`seen`, `checkedBy: owner`), labelled as a vision model's, checked by him.
  His own review note appears only if he ran Klip `showcase --include-notes`.
