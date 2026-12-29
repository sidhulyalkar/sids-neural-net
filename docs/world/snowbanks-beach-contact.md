# Snow jumps, beach contact and halfpipe access

Five mountain face kickers (`ski-kicker`, `bowl-small`, `bowl-medium`, `bowl-large`, `tree-kicker`) now use rounded snowbank surfaces instead of wooden planks and stringers. Each mound blends to terrain at its approach, landing and lateral edges. The existing directional takeoff triggers remain; the scored Ski Jump still requires menu authorization. Rendering and support share the mound function. Other wooden sports features remain unchanged.

Halfpipe access is 3.6 units wide and six units long, with matching deck opening, physical rider clearance, guards and Shasta waypoint. The longer approach reduces grade. Tests traverse both directions off-center at 20/60/120 Hz and reject lateral snaps or blocked progress.

Beach support now interpolates the exact warped shoreline triangles, including their 0.027-unit visible sand offset. Grounded skateboards use a single surface-normal/tangent frame and four-wheel clearance on the beach. The nearby timber spine also bases its transitions on this visible sand surface, so contact does not regress at the sand/spine seam. Existing authored feature support takes precedence over bare sand.

Validation: 1,269 tests passed, zero failed, three existing skips. Additional checks cover snowbank terrain joins, visible sand vertices/diagonals, board normal alignment and wheel clearance. TypeScript, lint and production build are required before preview publication. Visual acceptance and real-device frame timings remain open; this does not establish production readiness.
