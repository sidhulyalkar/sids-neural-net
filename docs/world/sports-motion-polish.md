# Ski, skate and Shasta motion refinement

This remains a preview candidate. Automated geometry and state checks do not establish visual acceptance or hardware performance.

## Skiing

Classic ski steering is limited to 1.8 radians/second with exponential approach to the desired direction. Run and skate steering retain their own rules. Held aerial spin and flip speed is reduced from 720 to 420 degrees/second, with analytically integrated 100 ms acceleration/deceleration. Input cannot begin rotation below 0.85 world units of ground clearance. Once begun, a 0.45-unit lower threshold avoids input chatter near the boundary; angular velocity decays below that height. Landing clears angular velocity and preserves existing clean/short/missed scoring.

Queued spins also respect the clearance gate. A small hop does not automatically perform a queued spin; request rotation when sufficiently airborne. The mountain Ski Jump remains menu-authorized. This is still the classic movement system, not the retired V3 simulation. Clearance gating improves control; no measured performance gain is claimed.

## Skatepark

The tree bowl uses the same surface-normal/tangent frame and four-wheel clearance solver as the timber halfpipe, including grounded support and articulated knees. Normal correction is bounded and exits early after convergence.

Stalls anchor the selected board end on the coping. Torso counter-rotation and bent knees keep the rider above the board; pose changes blend instead of instantly snapping. The stall toolbar supports pointer/touch input. N switches tail/nose, B starts a boardslide, G starts a fifty-fifty grind. Space/Trick or Drop in returns to the ramp: tail returns fakie, nose returns forward. Toolbar actions are inactive while paused and hidden on mode changes.

## Shasta

Dog support now includes the halfpipe and bowl. Shasta approaches a halfpipe target through an open flat entrance rather than through its tall side fascia. On a steep transition, he lowers his belly, tucks his paws and slides downhill, then resumes walking near the flat. Slide displacement takes priority over uphill pursuit. Normal fetch behavior remains separate from this playful animation.

## Remaining acceptance

- Desktop and touch: complete several linked ski turns and low/high jumps, then switch modes while airborne.
- Both coping ends: tail/nose pose, board-end contact, slide/grind transfer and return to ramp.
- Bowl: diagonal riding, rim crossing and four-wheel contact without body clipping.
- Shasta: enter both aprons, climb and slide on both walls, leave normally, then fetch a disc.
- Measure frame timing on real desktop/mobile hardware. Do not call this production-ready until those checks and existing candidate gates pass.
