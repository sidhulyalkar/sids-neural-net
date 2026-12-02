# Beach timber halfpipe

Adds a separate U-shaped halfpipe in the open beach clearing south of the hollow log. Center (2, 68.4); 3.35 m / approximately 11 ft vertical rise above a level floor. It preserves the log, spine and existing park. The footprint, including both flat-bottom entry aprons, is checked against the actual island water mask.

Two circular transitions steepen continuously from a flat tangent to 80 degrees at coping. This is a steep mini-ramp profile, not an over-vertical vert extension. Shared geometry constants control the floor, transitions, coping, level decks and riding height. Timber fascia, support framing and back/side deck railings give the structure visible depth. Decorative framing/guardrails are not collision barriers; the riding surface and coping are physical.

Rendering uses four static draw calls with pooled framing and coping; resources are disposed with the world. The mesh has explicit breakpoints at both floor tangents and coping lines. Two open entrances join the flat floor to the natural beach without modifying the surrounding terrain. Scenery clearance protects the complete footprint.

Grounded skate/bike travel is measured along the steep surface rather than horizontal distance, avoiding abrupt step rejection. Coasting skateboard riders reverse down the transition when uphill speed falls below 0.6; active steering remains player-controlled. Existing jump/trick controls and grind acquisition apply. No new automatic jump or activity mode is added.

Validation: profile symmetry, height, dry-land footprint, mesh/collision agreement, disposal, scenery reservation, steep-wall travel and 20/30/60/120 Hz ascent. Full regression suite, typecheck, lint and build run before preview publication. Numeric tests do not replace browser visual acceptance or device frame timing.
