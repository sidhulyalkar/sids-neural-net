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
    `python3 scripts/import-klip-marine.py --showcase <klip showcase folder> --per-species 3`.
    It refuses any clip that still carries location metadata, and replaces only the entries
    it made before.
* Clips are poster-first and play muted and looping only while on screen; with reduced motion
  they wait for a press.
