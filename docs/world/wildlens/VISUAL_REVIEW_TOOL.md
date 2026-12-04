# Offline WildLens visual review tool

This tool assembles supplied **real rendered PNG screenshots**, not generated or simulated wildlife. It makes a portable offline HTML sheet with each required view and labels missing views. No external network requests or uploads. The file may contain visitor images, so keep it local unless the owner approves sharing.

1. Copy `review-manifest.example.json` to a local file, replace the placeholder SHA with the actual 40-character candidate SHA and specify the registered world ID.
2. Add relative PNG paths for the views `front`, `side`, `rear`, `three-quarter`, `gameplay`, `max-zoom` and `motion`. Use actual renders at the pinned candidate. A motion still is only a review aid; retain separate video evidence for animation.
3. Run `node --import tsx scripts/build-wildlens-review-sheet.ts manifest.json screenshots/ review.html`.
4. Review locally in a browser. Record actual pass/fail and artifact references in the independent qualification evidence record, never automatically infer a pass from a full sheet.

The CLI bounds image files to 4 MiB, dimensions to 4096 px per edge and both unique source bytes and embedded screenshot bytes (including repeated references) to 64 MiB per sheet, with a 512 KiB manifest limit. Use smaller batches for large inventories. It checks PNG headers, not full pixel decode or authenticity. Absolute paths, directory traversal, symlink escapes, repeated views in one animal and external image URLs are rejected. The output is self-contained and cannot overwrite an existing file. No renderer, archive, UI, storage, dependencies or workflows changed.

Five isolated pure-function checks passed (valid manifest, unsafe path, reused screenshot, escaping/missing view, invalid URI). The Node CLI and full CI are pending; no actual animal screenshots were available here. A generated sheet is not visual acceptance.
