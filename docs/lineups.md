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

Every year is an edition of **Auditory Cortex**. Its name crosses how the year sounded with one of Sid's
other interests (`THEMES[year].name`); `vibe` keeps the plain word for the year. The page shows names and the bill only, no explanatory copy.

| Year | Festival | Vibe | Crossed with |
|---|---|---|---|
| 2014 | Stoppage Time Tapes | Mixtape | soccer |
| 2015 | Escape Velocity | Driving | physics (his Physics playlist) |
| 2016 | Photosynthesis | Summer16 | biology, before bioengineering |
| 2017 | Action Potential | Main stage | neuroscience |
| 2018 | Cochlea | Awake | the ear's own spiral |
| 2019 | Synesthesia | Ascend | perception |
| 2020 | Epoch Zero | Livestream | machine learning |
| 2021 | First Chair | Return | skiing |
| 2022 | Fourth Down Meltdown | Stereo Live | football |
| 2023 | Abyssal Zone | Riddim | marine biology |
| 2024 | Proof of Wonk | Wonk | smart contracts |
| 2025 | Whale Song Wobble | Wobbleland | the Cabo blue whales |
| 2026 | Hidden Test Set | Now | ARC / ML evaluation |

## Spotify mixes

`SPOTIFY_MIXES` in `src/data/lineups.ts` holds one playlist per year, made by Spotify's AI playlist
generator (2026-12-07) from that year's name, mood and bill, mixing songs from his listening that year with
deeper cuts. Each flyer can play it or open it on Spotify. They were created in Sid's account and Spotify
makes them private: they need to be made public in Spotify for visitors to play them.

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

## Depth and motion

- `components/lineups/shaders.ts`: one WebGL 1 fragment shader with a scene per year, driven by the flyer's inks:

  | Year | Scene |
  |---|---|
  | 2014 | photocopy halftone |
  | 2015 | outrun grid |
  | 2016 | sunset sea |
  | 2017 | stage beams and lasers |
  | 2018 | cochlea nebula |
  | 2019 | aurora |
  | 2020 | CRT feed |
  | 2021 | door light and dust |
  | 2022 | marbling |
  | 2023 | caustics, marine snow and bioluminescence |
  | 2024 | 70s bands |
  | 2025 | riso halftone |
  | 2026 | kinetic dot grid |

- The open flyer draws its scene live, at reduced resolution. It only draws while on screen and the tab is visible, and the scene follows the pointer.
- In the gallery, one throwaway context renders a still of every year. The card under the pointer goes live.
- Layers move at different rates with the pointer: scene, then SVG art, then type. Cards tilt in 3D with a glare and sheen.
- Under reduced motion everything is still: one frame, no tilt or parallax. Without WebGL, the SVG art is shown at full strength.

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

## In Sid's iLand

The arcade cavern carries the same 13 flyers as a poster run on its left wall, under the mural band,
2014 nearest the entrance. To refresh them:

1. `node scripts/render-cavern-lineup-posters.mjs` screenshots each gallery card on `/lineups` (fixed site
   chrome hidden) into `public/world/arcade-cavern/lineups/<year>.jpg` (600×800) and `<year>-m.jpg`
   (300×400 for phones).
2. `npx tsx scripts/build-cavern-lineup-posters.ts` writes `lib/world/arcadeLineupPosters.ts` from
   `lineupFor()` (name, vibe, colours, headliners, mix).
3. `lib/world/arcadeLineupWall.ts` places the boards along the cave wall by arc length;
   `components/world/worldArcadeLineupWall.ts` builds them (board, shadow, tape, poster texture).

Each poster is a clickable discovery (`lineup-poster:<year>`). Inside the arcade, looking at a poster or
standing in front of it offers "Name · year"; clicking from further away walks the player to it. The
dialog shows the flyer, links to `/lineups#y<year>` and the year's Spotify mix, and steps ← / → through
the years. Re-run steps 1–2 whenever a flyer changes; `tests/arcade-lineup-posters.test.ts` fails if the
stills or data drift from `lineupFor()`. `scripts/playtest-arcade-lineup-posters.mjs` walks in, opens a
poster and pages to the next one.
