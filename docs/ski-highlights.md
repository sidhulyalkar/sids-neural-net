# Ski (`/photography/ski`)

Sid's ski footage, organised the way he organised it in Adventure-Klip. The site only displays
that organisation; it never decides anything about a clip.

## Pages

| Route | What it shows |
| --- | --- |
| `/photography/ski` | The compilation reel (with a jump-to mark per ski day), stats, Sid's picks, a tile per category, and a logbook of ski days |
| `/photography/ski/[category]` | Every clip in one category, best first, with chips to the other categories. A page exists only for categories that have clips; anything else is a 404 |
| `/photography/ski/yard-sale` | The crashes. **Unlisted:** not in the nav or the sitemap, `noindex`, and linked only from the word "somewhere" at the foot of the ski pages |

Every clip opens in a full-screen viewer (← → / swipe / Esc; `s` toggles a linked sequence).
The open clip is in the address as `#clip=<id>`, so a link opens straight to it. Clips are
poster-first and play muted and looping only while on screen; with reduced motion nothing
plays on its own. `/photography` shows a door to the ski pages once there is footage.

## Where the organisation comes from

All of it is Sid's own review in Klip, carried as `labelSource: "owner"`. The schema refuses
anything else.

* **Categories** are the boxes he ticked in Klip's review pages: speed, jump (shown as "Air"),
  park, halfpipe, powder, trees, steep, friend ("With friends"), full run, scenery.
  Display copy and URL slugs live in `src/data/skiCategories.ts`. A tick Klip adds later
  without copy here still gets a plain page.
* **Failures:** a ticked *crash* puts a clip on the yard sale and keeps it out of every other
  list: picks, categories, days and the reel. The exception is a crash inside a linked
  sequence (the line before it), which the reel plays whole, as Sid asked.
* **Picks and order:** a starred best, then his 1–5 rating, then Klip's own ranking.
* **Not shown:** clips he kept only as personal memories (rated 1–2) unless Klip exports them
  with `--purpose highlight keep memory`; clips he both kept and skipped in different reviews
  (settle them in Klip with `conflicts` / `settle`); bad footage.
* **Model descriptions** appear only when Sid marked one right in review, labelled with the
  model that wrote it.

## Updating

In Adventure-Klip (branch `highlights/ski-site-collection-v1` or later):

```bash
R="$WS/reports"; L="$R/owner-ledgers"; SRC=/Volumes/Sid_DJI_SSD
$PY scripts/klip_highlight_library.py build  --reports "$R" --ledgers "$L"
$PY scripts/klip_highlight_library.py export --reports "$R" --trusted-source-root "$SRC" --sport ski --sequences
$PY scripts/klip_highlight_library.py reel   --reports "$R" --ledgers "$L" --sport ski
$PY scripts/klip_highlight_library.py collection --reports "$R" --ledgers "$L" --sport ski --reel <reel folder it printed>
```

Here:

```bash
python3 scripts/import-klip-ski.py --collection "$R/highlight-library-v1/site/ski" --height 720
npm run dev   # open /photography/ski
```

The import replaces `src/data/skiCollection.json` (generated: don't edit by hand) and places
the media in `public/ski/`. It refuses any clip that still carries location metadata, lists
files the new collection no longer uses (`--prune` deletes them), and skips files it has
already placed from the same source.

### Media size

Klip's web files are 1080p at up to 8 Mbit/s, about 1 MB per second of footage. Above 250 MB
the import warns. Options:

* `--height 720` re-encodes to 720p, typically well under half the size;
* `--media-out <folder> --media-base <https url>` copies the files to a folder you upload
  to a media host (a storage bucket, or Mux as tried on `feature/mux-visual-motion`). The
  pages then load from there and nothing big goes into git.

## For models later

Klip's `collection` also freezes the same selection as a private **label snapshot**
(`highlight-library-v1/label-snapshots/ski-<hash>.jsonl` + `.card.json`). Each line holds
the clip's source hash, time window, labels, failure flag, rating and the review evidence
behind them. `collection.json` names the snapshot it came from (`labelSnapshot`).

That snapshot is the training and evaluation set for a model that sorts new footage the way
Sid does. Split it by outing, never by clip. A model's labels, when they come, belong in a
separate field with their own source and confidence. They are shown only after Sid confirms
them in Klip, which turns them into owner labels.
