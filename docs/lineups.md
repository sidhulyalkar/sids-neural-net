# Lineups (/lineups)

One festival flyer per year of listening, 2014–2026. Click a flyer to open it; click any name for why
they are on the bill, the shows that year (linked to /concerts), Spotify and SoundCloud links, and a
Spotify player for their song that year. `/lineups#y2019` opens a year directly. Arrow keys move
between years, Esc closes.

## Data

- `src/data/spotify.ts` (generated, do not hand-edit). Read on 2026-12-03 from the Spotify web player
  in Sid's signed-in Chrome, read only:
  - `wrapped`: the nine "Your Top Songs" playlists (2017–2025), boiled down to the 26 artists with the
    most weight per year (a song counts more the higher it ranks; featured artists 0.6).
  - `libraryYears`: Liked Songs plus all 37 of his playlists, 14,452 songs, each dated by when he first
    added it, counted per artist (featured 0.5). `isNew` = first year the artist entered the library.
  - `allTimeArtists`, `playlists`: totals and per-playlist summaries.
- `src/data/lineups.ts`: billing and themes. Where a Wrapped exists it carries 65% of the weight and
  songs added that year 35%; 2014–2016 and 2026 bill from the library alone. Tiers are 3 / 6 / 10 / 14.
  `THEMES` holds each year's name, tagline, palette, font and art. `PREP` joins show-prep playlists to
  their shows.

## Refreshing

Spotify's Web API can't list Sid's playlist tracks for this app, and its public embeds stopped working
for 2021+ Wrapped playlists. The data was read in the browser: open each playlist in
open.spotify.com, scroll the virtualised tracklist, and collect `[data-testid="tracklist-row"]` rows
(title, `/track/` id, `/artist/` links, date added). The year's Wrapped playlist id comes from the
Spotify connector's search ("Your Top Songs 2026"). Regenerate `spotify.ts` with the same shapes and
run `node --import tsx --test tests/lineups.test.ts`.

## Names

Every year is an edition of the **Hulyalkarnival**, with a festival name that puns on Sid, Siddhartha or
Hulyalkar (`THEMES[year].name`). `vibe` keeps the plain word for the year and `nod` explains the pun.

| Year | Festival | Vibe |
|---|---|---|
| 2014 | Sid·e A | Mixtape |
| 2015 | Sidecar | Driving |
| 2016 | Sidsummer | Summer16 |
| 2017 | Sidchella | Main stage |
| 2018 | Siddhartha Awake | Awake |
| 2019 | Electric Sid Carnival | Ascend |
| 2020 | Sid-In | Livestream |
| 2021 | Return of the Sid | Return |
| 2022 | Hulyabaloo | Stereo Live |
| 2023 | Siddim | Riddim |
| 2024 | Sid Wonka | Wonk |
| 2025 | Wobble Side Story | Wobbleland |
| 2026 | Sid·e B | Now |

## Privacy

Sid OK'd showing both SoundCloud and Spotify playlist names (2026-12-03), except the `8==D` SoundCloud
playlist. Each flyer lists the playlists he started that year and names the prep playlist for a show.
SoundCloud profiles are linked only when verified, as on /concerts.
