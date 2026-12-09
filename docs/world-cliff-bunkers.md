# Cliff bunkers

Hidden rooms in the Big Sur cliffs on the island's west coast, one per interest, so each part of Sid's life
has its own place instead of sharing one crowded cave.

## Where things live on the island

| Place | Interest | How you get in |
|---|---|---|
| Redwood grove | About | Spawn |
| Granite ridge | Projects | Walk |
| Mystic grove | Ideas | Walk |
| Fern falls → Paper archive | Research | Walk behind the waterfall |
| Arcade cavern | Games (and nature photos, Shasta) | Tunnel below the ridge |
| Shrine gallery | Photography | Dive below the kelp shrine |
| **Listening Room** (cliff bunker) | **Music**: the Auditory Cortex flyers | Downclimb at the anchor, z ≈ −64 |
| **Locker Room** (cliff bunker) | **Sports**: teams and the sports Sid plays | Downclimb at the anchor, z ≈ −77 |

The bunkers are not in the menu. They are found by walking the cliff top south of where Fern Falls' creek
meets the sea. A spring-fed fall pours off the cliff into the sea between the two (like McWay Falls), and
a small stone cairn on the lip marks each way down. Standing beside a cairn offers **Downclimb**.

The whole west cliff (z −93 to −28) is faced with broken, stratified rock: weathered bands, wet rock at
the waterline, lichen near the top, scree at the foot. The rock face sits on a smoothed line that is
never landward of the heightfield's seaward column, so it always hides the terrain's one-cell slope, and
a rounded cap carries it back over the lip to the land.

## How a visit works

1. **Downclimb** (`lib/world/cliffBunkers.ts`, `bunkerClimbPose`): walk to the lip, turn to face the rock,
   lower over the edge and free-climb down (no rope; climbing shoes on for the climb) to a round sea-cave
   mouth ~2.7 m above the water, and step in while the view fades. The rock is kept clean along the
   climbing line and around each mouth. The camera hangs off the cliff over the water. About 4.6 s (0.4 s with reduced
   motion).
2. **Inside**: walk the room (bounded by its walls and furniture), look at or stand at an exhibit to get its
   prompt, or click it to walk over. The location label names the room; the activity dock hides.
3. **Out**: walk back through the doorway (prompt **Climb out**), or down the tunnel to the light. The climb
   plays in reverse and leaves you a step inland of the anchor.

Shareable QA link: `/world?bunker=listening-room` or `/world?bunker=locker-room` arrives on the cliff top
beside that anchor. `scripts/playtest-cliff-bunkers.mjs` walks both rooms end to end.

## Geometry

The island terrain is one 142×132 heightfield, so the cliff is a single steep cell between two vertex
columns. The rock face covers that cell along the whole coast; each mouth is an elliptical hole in it
(grid vertices are pulled onto the ellipse so the edge is round), framed by broken rock, with a short dark
rock throat behind it. The tunnel runs from the mouth to a concrete room (8.2 × 7.2 × 3.4 m) carved into the mountain
behind, with at least 1.5 m of rock over every point of the roof (tested). The heightfield slope still
passes through the tunnel a little way in: from outside a dark backing hides it, and the step in is under
the fade. From inside the room the mouth stays the original concrete tunnel. Interiors render only while
you are in or entering them; their lights are off otherwise.

## Rooms

- **Listening Room**: 13 flyers clockwise from the door (2014–2018 left, 2019–2021 back, 2022–2026 right),
  a turntable on a console, two speaker stacks. See `docs/lineups.md` for refreshing the flyers.
- **Locker Room**: Chelsea, Patriots and Warriors banners with their real crests on the back wall; a locker
  per sport (soccer, basketball, ultimate frisbee, skiing, mountain biking, trail running, skateboarding,
  bouldering, snorkeling); a bench. Lockers with somewhere to go open a card with **Play it on the island**
  (switches activity and travels there) and links to site pages (ski highlights, marine encounters).
  Content lives in `lib/world/lockerRoom.ts`.
- **Trophy shelf**: `SPORTS_ACHIEVEMENTS` in `lib/world/lockerRoom.ts` is empty until Sid lists his
  results. Add entries (`{title, year?, detail?, sport?}`) and the shelf and its cups appear on the back wall.

## The arcade cavern now

The arcade is the games room. Each of the three bays shows the game's real title screen, captured from its
bundled runtime (`scripts/render-arcade-game-screens.mjs`) and filling as much of the carved bay as the rock
allows. Four boards beside each bay explain the game, written from its GitHub README
(`lib/world/arcadeGameShowcase.ts`): Stretchicorn's along the left wall, Unicorn Stampede's along the right,
uniRico's either side of the back niche. Reading or clicking a board offers that game's card.

Fan art left the arcade (Dec 2026): the anime, sports-anime, comedy and sitcom murals, the fandom fresco, the
optional AI-generated overlays and the painted ceiling and mountains are removed. Shasta's photo moved to the
left wall near the entrance, and the duplicate nature collage on the back wall is gone. The team crests moved
to the Locker Room and the flyers to the Listening Room.

## Room for more

The cliff between the two bunkers and the paper archive is used up (a room further north would cut into the
archive under Fern Falls). A third bunker fits south of the Locker Room only with a shallower room, since the
cliff drops to ~5 m by z ≈ −86. Add one by appending to `BUNKER_SPECS` and furnishing it in
`components/world/worldCliffBunkers.ts`; the tests check cover, spacing and that it stays clear of the other
caves.
