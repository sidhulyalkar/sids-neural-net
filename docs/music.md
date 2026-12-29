# Music: the poster, the drift, liner notes and crates

The top of `/concerts` shows what Sid listens to between shows, joined to every show he has been to.

## Layers

1. **Lineup poster** (`components/music/LineupFlyer.tsx`). Every artist from `src/data/concerts.ts`, billed by times seen (ties broken by how many of Sid's likes they have). Picking a name shows the nights, a track from his likes with SoundCloud's own player, and links out. The art under the lineup (`FlyerArt.tsx`) is drawn from his data: one line per year of likes, a smooth sine for that year's melodic share and a gated square "wobble" for its dubstep share, height by number of likes, a peak at every show. The picked artist's nights glow amber. It animates slowly, pauses offscreen, and draws once for reduced motion.
2. **The drift** (`TasteDrift.tsx`). Likes per year split into dubstep-tagged, melodic and other, with shows per year and the three chapters.
3. **Liner notes** (`Insights.tsx`). Computed where possible: club-to-festival artists (`smallRoomToBigStage`, unconfirmed shows excluded), most-liked artists not yet seen, Lost Lands sets liked vs attended, recordings of nights he was at, crate totals.
4. **Crates** (`Crates.tsx`). His SoundCloud playlists with track counts, top uploaders, three picks each and a draft note.

## Data

`src/data/music.ts`, read from soundcloud.com/sidharth-hulyalkar on 2026-12-02 through the logged-in browser (656 of 666 likes still available; the playlists). Sid OK'd showing likes and playlist names; one playlist is left out.

- A SoundCloud profile link is used only when one of his likes was uploaded by the artist's own account. Otherwise the poster links to a SoundCloud search and a Spotify search, never a guessed account. No Spotify IDs are stored.
- Taste by year uses the post date of each liked track, which tracks when he liked it (his likes run in that order). "Melodic" is a keyword match on title and artist; "dubstep" is the uploader's genre tag.
- Crate notes are drafts written from each crate's contents for Sid to edit.

## Refreshing

Re-read the likes page and playlists and update `artistLinks`, `tasteByYear`, `mostLiked` and `crates`. The tests in `tests/music.test.ts` check paths, fallbacks, tiers and that every insight resolves to a real show.
