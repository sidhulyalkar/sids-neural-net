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

## Poster design

Each flyer follows a real tradition of club and festival posters, set in its own self-hosted typeface
(fontsource, loaded only on /lineups through `components/lineups/poster.css`). `components/lineups/posterStyles.ts`
holds the typeface, lettering effect, lineup layout, print texture and extra inks for each year:

| Year | Lineage | Display face | Layout |
|---|---|---|---|
| 2014 | 90s UK rave flyers, cassette J-card | Permanent Marker + Courier Prime | J-card tracklist, side A / side B |
| 2015 | 80s outrun | Monoton | chrome headliners on a laser grid |
| 2016 | Coachella ombré sunset | Yellowtail + Big Shoulders | graded type |
| 2017 | superclub main stage | Bungee Shade | marquee bulbs |
| 2018 | Art Nouveau, Butik's spiral | Fraunces italic | every name on one spiral |
| 2019 | III Points ring, carnival neon | Tilt Neon | ring: headliners inside, rim names on the circle |
| 2020 | livestream overlay, VHS | VT323 | player + stream chat |
| 2021 | Haçienda / 8vo | Unbounded | hazard-striped numbered grid |
| 2022 | Wes Wilson's Fillmore | Bagel Fat One + SVG melt | justified, melting lines |
| 2023 | Lost Lands two-tier, blackletter | Pirata One | big block / small block |
| 2024 | 70s funk | Caprasimo | rainbow-stacked outlines |
| 2025 | risograph | Gluten | two inks, off-register, wobbly |
| 2026 | Swiss / Dekmantel A–Z | Big Shoulders | alphabetical, headliners in colour |

## Artist links

`src/data/artistLinks.ts` (generated) holds official profiles for 222 of the 261 billed artists:
Wikidata entities that carry the artist's exact Spotify ID (P1902), then MusicBrainz artists whose URL
relations include that Spotify URL (a name check drops mismatches). The artist card marks these as
official (↗). Anything not confirmed is a labelled search (⌕), never a guessed handle: SoundCloud people
search, YouTube live sets, Songkick for upcoming shows. A SoundCloud profile Sid liked a track from wins.
Each card also embeds the year's song and the artist's Spotify top tracks, and links every other year the
artist is billed. Each flyer can play its year's playlist and be shared (`/lineups#y2019`).

## Privacy

Sid OK'd showing both SoundCloud and Spotify playlist names (2026-12-03), except the `8==D` SoundCloud
playlist. Each flyer lists the playlists he started that year and names the prep playlist for a show.
SoundCloud profiles are linked only when verified, as on /concerts.
