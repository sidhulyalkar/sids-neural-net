# iLand ride release checks

Compare against draft 7ef20b1 with the same navigation, input duration, resolution and hardware. The production scene job saves screenshots, render submissions and focus after transitions. Run the complete activity and scooter browser jobs too. A passing headless run qualifies the listed interactions only.

## Input and simulation

| Route | Observed on baseline | Acceptance on candidate |
| --- | --- | --- |
| Home → Enter Sid’s iLand → Explore world | Scene probes previously opened /world directly | Shortcut at least 44 CSS pixels high, keyboard activation navigates to /world, scooter accelerates with W, Run removes its HUD, Skate reuses the world |
| Scooter | Fixed tick wheel contacts, kick cadence, Shift pump release, S brake, A/D lean. Equal drag in turns and straight lines | From 7 on flat ground, one second of full steering costs 0.15–0.37 more speed than coasting, identical left/right and at 20/30/60/120 Hz. Reset clears lean and motion. Preserve hop, grind, collisions and ride handoff |
| Skateboard | Blending straight back into the current heading continued to push forward. Airborne pushes changed speed | From 7, one second of opposite input leaves 2, then a stop precedes reverse departure. Airborne input cannot add push speed. Preserve grade, rolling coast, halfpipe rollback, wheel support, boost expiry and rail transitions |
| North Shore skim | A/D immediately reversed yaw. Dry sand and wash had identical drag. Steering cost speed in flight | At 20/30/60/120 Hz a half-second hard carve turns about 0.73 radians. Edge pressure rolls through neutral. Arm counterbalance follows the edge with feet in the existing water-contact frame. Dry sand costs more than wash, airborne pumping and steering do not change speed. Verify run-up, Space launch, Q/E/F tricks, landing, recovery and exit |

See tests/world-ride-response.test.ts and existing scooter, halfpipe, skim shorebreak, recovery and collision suites. The complete browser sweep includes trail, bike, ski, boulder, skate, surfing, snorkeling, dive and return. Also check disc golf, gallery, bunker camera lockout, shortcuts, mobile touch controls, guide, wildlife occlusion and journal reload in their dedicated workflows. Preserve the opt-out for scooter and the existing keyboard and pad mappings.

## Visual and performance gates

- Inspect homepage, scooter and skate-grove PNGs alongside surf, basin, ridge, dive and return. Reject blank canvases, missing riders, covered controls, detached equipment, water or camera clipping through the rider and stale activity overlays. Require live WebGL and canvas focus after all 14 measured transitions.
- Keep submission counts below 140 on ordinary land, 210 in the mountains, 100 on the dive, 200 on Grove return and 100 after disc golf. Baseline dive, return and disc golf were 68, 166 and 99. The baseline dive has a foreground boulder near the center. Check a moving camera before changing rock placement.
- Before release, compare 60-second runs after warmup on desktop and touch hardware. Target p95 frame time under 20 ms desktop and 34 ms mobile. Record device, refresh rate, resolution and frame stalls. Software WebGL is useful for visual regression and never certifies these targets.
- Manually verify tap and hold, input cancellation on pause or blur, reduced motion, visible focus, readable narrow layouts, stopping distance on slopes and board contact through a wave. Require no persistent held input or duplicate HUD after restart. Review control feel with the owner before changing tuning further.

## Touch and overlay regression

At 390 × 844 the previous ready state removed both joysticks even though it required speed to drop. At full forward deflection the movement stick now sprints during the run-up. While holding Move, tap Drop board with a second thumb, then use the same stick to carve or pump. Exit should return both axes to zero. The touch script exercises these transitions without keys, confirms the pickup and region clear the camera tools and sports dock, and checks camera focus restoration. It also checks depth control separation at 1040 × 760. The viewfinder hides underlying controls while leaving its own movement actions available.

Inspect the captured scooter turn and stop manually on hardware. The chase target is lower and the speed badge is off the centerline. Check both directions, canopy occlusion and the board near the companion on arrival in the skatepark. Gallery first-frame synchronization and small phone landing labels still need separate review.
