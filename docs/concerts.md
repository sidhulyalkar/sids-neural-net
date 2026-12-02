# Concerts

`/concerts` lists every show Sid has been to, with an index of every artist. It starts from Sid's own list, with the artists and grouping exactly as he wrote them (names normalised to the artists' own spelling).

## Data

`src/data/concerts.ts`. Each show has its sets (`b2b` sets count for both artists, and a named duo such as Bloodsport lists its members), venue, city, and a link to the trip or day trip it was part of.

## How dates were pinned

A date appears only when two independent things agree:

1. A published date for that lineup (venue listing, festival lineup, tour dates). The URL is in `sources`.
2. Videos in Sid's photo library that night. The count is in `videos`, taken from the per-day library export (`klipLib`), counting the night into the early morning after.

- `confirmed` means both agree.
- `published` means there is a source, but the library has few or no videos that night.
- `approx` means not pinned yet. `when` gives the era, taken from where the show sits in Sid's list between dated shows (his list runs in time order). The page never shows a day for these.

## Shows matched to trips

- Ultra 2019: Florida, 29–31 Mar 2019.
- EDC 2019: Las Vegas, 17–19 May.
- Said the Sky's Sentiment Tour: LA, 12 Mar 2022.
- Freaky Deaky: the Baytown day, 30 Oct 2022.
- Countdown NYE: 30–31 Dec 2022.
- Excision at the Brooklyn Mirage: 11 Jun 2023.
- SLANDER's A Better World: LA, 26 Aug 2023.
- Electric Zoo: 2–3 Sep 2023.
- Give Thanks: Cow Palace, 22 Nov 2023.

## Still to pin

- About 30 club nights: Stereo Live and 9PM Music Venue in Houston, Nova, Bloom, Bassmnt, Omnia and Soma in San Diego.
- The way to date them is to open each Houston video-heavy night in `video_days.txt`, read the DJ name off the screen or the flyer, and match it.
- The Illenium Awake show (2018) has no venue yet.
