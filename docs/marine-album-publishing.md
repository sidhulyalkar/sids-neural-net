# Import the full marine showcase

Use Adventure-Klip's owner-only exact-trim showcase with --by-animal --per-animal 0 --require-complete. Inspect the candidate and confirm every clip and poster is suitable for public viewing, including the sound. Do not use expanded sequences without separate review.

First run:

```sh
python3 scripts/import-klip-marine.py --showcase "$R/highlight-library-v1/marine-public-candidate" --dry-run
```

Then repeat without --dry-run for local preview. For a large collection, use --media-out and --media-base to stage the videos and posters outside the repository with a real stable HTTPS media host. Stills remain local in public/marine. The importer writes site JSON but does not upload any bytes, validate hosted availability, or deploy. Verify every referenced asset, playback with HTTP range support and anonymous access, mobile browser playback, and privacy before committing or deploying. Existing hand-made whale media is preserved. Run typecheck, lint, tests and production build; the inherited Next security gate remains a blocker. Google Photos share links are not direct media URLs; use album links separately only after explicit sharing approval.

The importer replaces its previous generated entries; always supply a complete snapshot rather than a partial category update.
