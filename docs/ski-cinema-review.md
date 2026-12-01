# Ski chronicles cinema review

Stacked on the R2 publisher branch, which is stacked on ski showcase #208. No real media is included. The current collection is intentionally empty.

## Design

Keep the existing dark Visual Cortex shell and restrained cyan accents. A native-ratio feature film is the focal point; cards are poster-only until a visitor explicitly opens the theatre. Preserve the owner-ranked picks, category tiles and ski-day strips. The all-clips archive adds search across title, place, trip, date and category, a category filter, newest/longest/owner ordering and twelve-item pagination.

## Media behavior

No autoplay in the feature film or gallery cards. Native video controls support scrubbing, audio and fullscreen where the browser supports them. Chapter buttons can initiate playback and seek after metadata arrives. Opening the theatre pauses the hero. Theatre playback is single-source MP4, with rate selection, native controls, explicit mobile next/previous controls, retry, and keyboard navigation. Dimensions are displayed only when provided; no inferred 4K or FPS badge. The source export is not re-encoded.

## Required release checks

- Typecheck, lint and existing tests; fix inherited Next.js security gate before production.
- Use an owner-approved or synthetic collection on a local preview, never commit private footage or fabricate production data.
- At desktop, tablet and phone widths verify native portrait/landscape framing, chapter seeking before and after metadata, browser fullscreen, filters/sort/pagination, no-match state, deep links, keyboard focus and Esc, mobile controls, speed changes, retries and sequence toggling.
- Network inspector: gallery cards must issue zero MP4 requests; opening a clip should play just the selected source and pause the feature. Inspect Range responses, CORS and buffering with R2. Test reduced motion and low-bandwidth conditions.
- Check no empty category links, no private crash uploads, and no stale metadata.
- Capture actual browser screenshots before aesthetic sign-off. The current empty production collection cannot demonstrate populated pages.

HLS, adaptive resolution, source-aware 4K, iLand integration and real-footage qualification are intentionally not part of this draft.
