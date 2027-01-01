# Field placement and route checks

The roster describes game habitats. Site centres control clocks. Use `fieldPoint` for the actual position of resting visitors. The default deck uses seed 0x51d. Lighting and seasonal terrain appearance do not change this deck. No calendar, real-world abundance or body measurements are implied.

## Fern Falls

The existing horizontal pool has radius 3.7 at (-20, -27) and surface height about 4.086. The slider, bullfrog and newt rest at (-18.5, -23.5), radius 3.81, on the exposed lip. The newt is about 0.073 units tall in the original model. Putting it in the pool itself could hide it entirely. Other Falls visitors retain the original anchor (-16, -20).

For independent route QA, walk into the Falls clearing from the south side of the pool (increasing Z side). Approach (-18.5, -22) facing decreasing Z. Keep the camera closed until the relevant slot. At 4×, aim down toward the near rim. The controlled test uses this eye position. Check the unmodified island for scenery occlusion and lighting, take a photograph facing away first, then photograph the visitor. Check review and journal after reload.

| Visitor | Eligible local seconds | Rest follows |
| --- | --- | --- |
| American bullfrog | 180 to under 205 | 5 s |
| Pacific newt (group) | 270 to under 295 | 5 s |

The deck repeats after 300 eligible seconds. Departures and excluded activities pause the clock. Composing with a visible visitor holds the slot. World frame delta is capped at 0.05 seconds, so reaching slot ten needs at least 5,400 eligible frames. Wall time can be considerably longer.

## Other checks

- The crocodilian anchor is now (57.5, 31), inside the rainforest on the land side of the east shore. The coast drops steeply to the lagoon. These are resting poses on land.
- Bottom visitors sample the seabed. The sailor straddles sea level, and the ray and green sea turtle use clearance above the reef. The channel whales use a surface-relative depth. Check visibility from diving mode.
- Ground and bottom poses tilt to a locally sampled slope. This approximates contact and cannot resolve individual feet on curved terrain or differences between the analytical height and rendered triangles.
- Run `node --import tsx --test tests/world-field-ecology.test.ts tests/world-field-encounters.test.ts`. These tests exercise encounter updates and controlled sight lines. Verify movement, shadows, small insects, birds through foliage, mobile cost and persisted journal entries separately in the full island.
