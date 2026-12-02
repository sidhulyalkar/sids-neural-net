# Marine encounters (`/photography/marine`)

A field-notes page for the marine animals Sid has met first-hand, linked from the motion
studies section of the Visual Cortex (`/photography`). It follows the rest of the site: mono
eyebrows, light headings, hairline borders, the cyan accent, nothing decorative.

## Layout

1. **Opening reel:** Sid's best clip of each animal, story-style (tap the edges to skip,
   "watch" for full screen).
2. **Intro and counts:** animals filmed, clips, places.
3. **Index:** every filmed animal with its clip count.
4. **One plate per animal:** the best clip playing, beside the name, place and month, one
   observation, three facts, and a collapsed "field notes" block (recognising it, behaviour,
   life stage, diet, range, more facts, facts about where it was met). Below it, **every other
   kept clip** of that animal in an even grid, best first, each opening the viewer.
5. Animals met but not yet on film, in one line; then how the clips were found.

Every clip opens in one full-screen viewer (← → / swipe / Esc) with Sid's rating, date and
place, the behaviour he confirmed, and "full sequence" where Klip linked moments.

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

* `src/data/marineTrips.json` says where each trip was, by date (December 2024: Bora Bora and
  Mo'orea; December 2025: Los Cabos). A clip's place comes from its date.
* A trip can re-file an animal when the exact species is known: turtles filmed in French
  Polynesia go to the hawksbill; a turtle filmed in Los Cabos stays "sea turtle, species unsure".
* A behaviour (and what it means for that animal) appears only when Klip exported a description
  Sid marked **right** (`seen`, `checkedBy: owner`), labelled as a vision model's, checked by him.
  His own review note appears only if he ran Klip `showcase --include-notes`.
