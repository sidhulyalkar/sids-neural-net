# Beach timber halfpipe

Adds a separate U-shaped halfpipe in the west island corner beyond the skate plaza. Center (-36, 48); 3.35 m / approximately 11 ft vertical rise above a level floor. It preserves the log, spine and existing park. The widened 16.8-unit coping axis sits on a supported shoreline deck. A four-unit landward ramp enters the east deck through a guard opening; the two former end aprons are removed. The former (2, 68.4) placement has no remaining halfpipe collision. Placement tests also protect the skimboarding reservation, disc-golf routes, existing plaza, log and spine.

Two circular transitions steepen continuously from a flat tangent to 80 degrees at coping. This is a steep mini-ramp profile, not an over-vertical vert extension. Shared geometry constants control the floor, transitions, coping, level decks and riding height. Timber fascia, support framing and back/side deck railings give the structure visible depth. Deck guards and elevated end fascia constrain the rider envelope; the riding surface and coping are physical.

Rendering uses four static draw calls with pooled framing and coping; resources are disposed with the world. The mesh has explicit breakpoints at both floor tangents and coping lines. The landward entrance joins natural ground without reshaping the island. Scenery clearance protects the complete footprint.

Grounded skate/bike travel is measured along the steep surface rather than horizontal distance, avoiding abrupt step rejection. Coasting skateboard riders reverse down the transition when uphill speed falls below 0.6; active steering remains player-controlled. Existing jump/trick controls and grind acquisition apply. No new automatic jump or activity mode is added.

Validation: profile symmetry, height, supported waterfront footprint and dry land access, mesh/collision agreement, disposal, scenery reservation, steep-wall travel and 20/30/60/120 Hz ascent. Full regression suite, typecheck, lint and build run before preview publication. Numeric tests do not replace browser visual acceptance or device frame timing.

## Surface contact and stance

Grounded halfpipe skating uses a single orthonormal surface frame: board forward is tangent to the ramp and board up follows its normal. Four wheel samples correct clearance along the normal. This replaces separate pitch/bank fitting on this feature. Grounded ramp samples are no longer filtered as overhead obstacles; valid halfpipe contact is exempt from generic high-prop stuck recovery. Facing persists through coasting rollback so the rider returns fakie without an instantaneous 180-degree turn.

Articulated knees compress during descent and progressively extend during ascent, with time-based smoothing and fixed foot targets. The stance is cosmetic, not a calibrated human dynamics model or an energy-pumping mechanic. Research basis: [Mechanical Optimization of Skateboard Pumping](https://arxiv.org/html/2312.17671v2) and [Exploratorium: Pumping](https://annex.exploratorium.edu/skateboarding/trick04.html). Airborne tricks retain their existing animation path.

Regression checks cover both walls, diagonal headings, four wheel clearances, bounded contact correction, and 20–120 Hz stance updates. Browser visual acceptance and real-device performance remain outstanding.

## Coping interaction and physical boundaries

The rider envelope is constrained by deck back/side guards and elevated end fascia, while the landward access gate remains open. Riders above the guard height retain free flight. Grounded simulation now uses the same halfpipe support as rendering; it must not discard ramp height as an overhead obstacle.

An outward, mostly perpendicular grounded coping crossing settles into a tail stall. Space / Trick pops inward from the stall into fakie travel. An along-coping approach at deck height can engage the existing grind action; low approaches cannot magnetize onto a high rail. Coping grinds dismount inward before the open end, and manual grind pops also point into the pipe. Tail-stall labels use the existing trick feedback. No new points are awarded merely for waiting in a stall.

Automated regression covers both wall directions, guard clearance, open entrances, free flight above guards, stall entry direction and inward release. Visual acceptance of stalls, contacts, repeated runs and touch controls is still required before production promotion.

## Waterfront expansion

Coping length increased from 5.6 to 16.8 units. The expanded structure moves outward to (-36, 48), preserving skimboarding and disc-golf approach reservations. Its full riding surface takes precedence over seabed support; land-mode water transitions recognize the structure. Foundation posts reach the seabed, with intermediate deck supports. End guards protect the formerly open floor ends. The east deck has a center opening aligned to the landward access ramp. Grind end clearance remains 0.78 units, not a percentage of the longer rail.

Three shallow mantas patrol the northeast coast; two additional mantas swim beside the skate coast. These five use a separate scene root visible during land exploration and swimming, without enabling the entire underwater reef. Routes and tangent headings are deterministic, remain beneath the water surface and above the seabed, and freeze for reduced-motion preferences. Water rendering remains unchanged; final visibility and appearance still need visual acceptance.
