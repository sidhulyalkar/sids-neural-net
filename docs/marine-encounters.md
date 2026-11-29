# Marine encounters (`/photography/marine`)

A field-notes page for the marine animals Sid has met first-hand, linked from the motion
studies section of the Visual Cortex (`/photography`).

* **Species text:** `src/data/marineEncounters.ts`, written by hand. General natural history
  only; `seen` describes only what that species' footage shows. Scientific names stay at
  genus or family level unless the species in the footage is certain.
* **Footage:** `src/data/marineMedia.json` and `public/marine/`. A species appears on the page
  only once it has footage.
  * Blue whale: cut with Adventure-Klip's `scripts/klip_feature_clip.py` and the recipes in
    its `docs/feature-recipes/` (cropped clear of other people, HDR tone-mapped, half speed,
    no audio or metadata).
  * Snorkeling: Klip's best-rated, trimmed clip of each animal. In Klip:
    `export --sport snorkeling --purpose highlight keep` then
    `showcase --sport snorkeling --by-animal`. Here:
    `python3 scripts/import-klip-marine.py --showcase <klip showcase folder> --per-species 4`.
    Run Klip's showcase with `--sequences` and `--per-animal 4` so linked moments and more
    rated clips come across.
    It refuses any clip that still carries location metadata, and replaces only the entries
    it made before.
* **Photos:** `photos` in `marineMedia.json`: numbered stills with labels pinned to what to
  look at (x, y as fractions). The whale's four were picked by hand from the footage (blow,
  roll, dorsal fin, dive). For snorkeling species, `import-klip-marine.py --stills 3` takes
  evenly spaced frames from each species' best clip unless hand-made photos exist.
* **Field card:** eats / lives / grows up / status per species. Status lines name the exact
  species and the IUCN listing (green turtle: Least Concern since October 2025).
* **Ratings decide what is shown.** Within a species, clips are ordered by Sid's starred best,
  then his 1-5 rating, then Klip's order. The opening reel plays each animal's top clip in turn
  (story-style progress, tap the edges to skip); the plate leads with it; the rest are
  thumbnails with their stars. Linked moments exported by Klip as a sequence play as
  "full sequence" in the viewer.
* **Viewer:** every clip opens in a full-screen viewer (← → / swipe / Esc) with the species'
  field card beside it.
* Clips are poster-first and play muted and looping only while on screen; with reduced motion
  they wait for a press.
