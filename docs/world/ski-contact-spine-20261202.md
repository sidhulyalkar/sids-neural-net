# Classic ski contact and timber spine

Grounded classic skiing now uses each ski's fitted sole instead of the generic avatar footprint/height offset. This is independent of the disabled V3 simulation and follow camera. Fit the actual rendered snow triangles, preserve raised supports, and rotate the fit with switch stance. Existing WASD airborne rotations remain authoritative. Contact regression checks include steep traverses, switch, independent ski transforms and an 8 mm render clearance.

Remove sequoia-return-kicker and grove-home-kicker from the common ramp manifest. This removes their planks, stringers, support collisions and auto-launch strips together. Keep all existing rail lines.

Add the timber spine in the clearing southwest of the hollow log, centered at (-10, 63.5), inferred from the screenshot. The feature is 5.2 units wide, 7.2 units across both approaches and 1.65 units high. Two concave quadratic transitions meet at one crest rail. Both entries have zero additional slope at ground level. The mesh and support use groveSpineSurface; foliage clearance reserves both approaches. Add two static draw calls, reuse the pooled rail rendering and disposal path. No changes to the bowl or log geometry.

Validation covers mesh/support agreement, dry land, both transitions, removal of old launch triggers and retained rails. Existing geometry budget rises from 22 to 24 meshes for the spine surface and pooled seams. Browser screenshot acceptance and actual riding feel remain pending; numeric contact checks alone do not establish visual acceptance.
