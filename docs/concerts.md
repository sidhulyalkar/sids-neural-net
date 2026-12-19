# Concerts

`/concerts` lists every show Sid has been to, with an index of every artist. It starts from Sid's own list, with the artists and grouping exactly as he wrote them (names normalised to the artists' own spelling).

## Data

`src/data/concerts.ts`. Each show has its sets (`b2b` sets count for both artists, and a named duo such as Bloodsport lists its members), venue, city, and a link to the trip or day trip it was part of.

## How dates were pinned

A date comes from one of two places:

1. Sid's ticket confirmations in Gmail (Eventbrite, See Tickets, Tixr, Front Gate, TicketWeb, AXS, DICE, RA, Posh, Live Nation, Ticketmaster). Only the event name, show date and venue are read; nothing else from those emails is used or stored.
2. A published date for that lineup (venue listing, festival lineup, tour dates). The URL is in `sources`.

It is then checked against videos in Sid's photo library that night. The count is in `videos`, from the per-day library export (`klipLib`), counting the night into the early morning after.

- `confirmed`: a ticket or published date, and videos that night.
- `ticket`: the date on Sid's ticket, with few or no videos that night.
- `published`: a published date only.
- `approx`: not pinned yet. `when` gives the era, from where the show sits in Sid's list between dated shows. The page never shows a day for these.

Shows found in the ticket emails that are not on Sid's own list carry `review: true` and a small "from tickets" tag on the page until he confirms them.

## Shows matched to trips

- Ultra 2019: Florida, 29–31 Mar 2019.
- EDC 2019: Las Vegas, 17–19 May.
- MitiS at the Hollywood Palladium: LA, 25 Sep 2021.
- Said the Sky's Sentiment Tour: LA, 12 Mar 2022.
- Freaky Deaky: the Baytown day, 30 Oct 2022.
- Countdown NYE: 30–31 Dec 2022.
- Governors Ball (Saturday) and Excision at the Brooklyn Mirage: New York, 10–11 Jun 2023.
- SLANDER's A Better World: LA, 26 Aug 2023.
- Electric Zoo: 2–3 Sep 2023.
- Give Thanks: Cow Palace, 22 Nov 2023.
- Ray Volpe's VOLPEVERSE: Oʻahu, 16 Nov 2024.

## Still to pin

- Emorfik b2b GorillaT and Deucez (Purple Hippo, since closed), Barely Alive (Stereo Live; the ticket has no date), Snails and Pixel Terror (Bloom, the old Bassmnt room), the LED show, Elephante at Omnia, and Lookas and ARMNHMR at Bassmnt. None has a ticket email.
- Sid remembers Chassi (with Versa and Ruvlo) opening for Bear Grillz, so they sit on that night. He did not go to the two RA tickets at F8 (Nikademis, SPORTMODE), which are left out.
- The way to date them is to open each video-heavy night in `video_days.txt`, read the DJ name off the screen or the flyer, and match it.
- Lineups still to match for Give Thanks 2026 (Wednesday), Cyclops Desert and the rest of Governors Ball Saturday.
- Not added: a 2019 Countdown NYE pass (the same night as OMFG, where the videos are from), two Hard Summer 2019 orders, and the Illenium Trilogy livestream.
