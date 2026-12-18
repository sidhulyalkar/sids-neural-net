# Travel

`/travel` is a globe of every place in the photo library, with a page per overnight trip and per
chapter (a place Sid lived). Day trips are pins of their own style that open the chapter page at
their entry.

## Data

`src/data/travel.ts` holds three lists:

- `chapters`: where Sid lived, with dates, a city- or campus-level pin and an optional first-person
  journal (`journal.status: 'draft'` until Sid edits it).
- `trips`: overnight trips with stops, activities, a timeline and highlight photos.
- `dayTrips`: day outs, each tied to a chapter.

## How trips were found

From the Google Photos library itself (12,562 items, 2009–2026):

1. A per-day histogram of the whole timeline, to find bursts of photos away from routine days.
2. Each place in the Places index, swept for the days it covers.
3. For bursts with no place, one photo per day opened in the info panel to read its location.

Dates are first and last photo days, so a trip may have started a day earlier than shown.

## Rules

- Never pin home. Chapter pins are a city or campus; trip pins are public places.
- Photos with people are marked `people: 'sid' | 'group'` so Sid can review each one. Photos of
  friends without Sid are left out.
- No health details anywhere. The San Diego journal has one line acknowledging that not every
  stretch was easy; `tests/travel.test.ts` checks it names no condition.
- Every entry is `status: 'draft'` until Sid reviews it; the page shows a draft note.
- Photos are WebP without EXIF or XMP (tested), under `public/travel/<page>/` with `thumbs/`.

## The globe

`components/travel/TravelGlobe.tsx` (react-three-fiber). Land is 11,067 points from the Natural
Earth 50m land mask, generated once by `scripts/build-globe-dots.mjs` into
`public/globe/land-dots.json`. Pins: cyan dot with a pulse for trips, white ring for day trips,
amber diamond for homes.

## Open questions for Sid

- Chapter dates: when the San Diego years ended (photos continue into late 2021), when NEATLabs
  ended, and the Houston start date.
- Places with photos but no trip yet: Los Angeles (Sep 2021, May 2024), Pune (Sep 2017),
  Singapore, Mumbai, Austin, Palm Springs, Barnstable, Yosemite, Mammoth, Tahoe 2025, Twin Lakes.
- Whether to add highlight photos for each trip (only San Diego has them so far).
