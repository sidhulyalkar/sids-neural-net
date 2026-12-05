# Pika reference and camera hardening

The pika keeps the existing stable IDs (`alpine-pika-1` through `-3`, world ID `american-pika`). No new archive identities or animal placements are inferred.

## Geometry and animation interface
`createPikaGeometry()` returns caller-owned geometry. +Z is the nose, +Y is up, and paw soles rest at Y=0. The geometry uses vertex colors and two relative position morphs: index 0 breathing [0,1], index 1 head movement [-1,1]. Normals remain the neutral approximation for these small deformations. Conservative bounds include signed head movement. Callers initialize every instanced morph row before rendering, flag the morph texture after updates, and dispose their InstancedMesh (including its morph texture), geometry and material exactly once.

The alpine owner shares the existing material, adds no draw calls, animates nearby visible pikas at at most 24Hz with per-instance phase offsets, and freezes distant or hidden animals. Reduced motion resets to neutral. The three-instance texture is 3×3 floats. Soles remain fixed through the supported pose range. Talus around the perch is lower so it does not obscure the whole face. No hopping is implemented on the narrow perch.

Reference cost: 2,180 triangles / 6,540 nonindexed vertices, two morph attributes. Existing alpine cohort remains two animal draws plus one rock draw. No new texture artwork or per-frame capture processing. This is a stylized reference, not photorealistic fur or an accepted foundation for unrelated mammal anatomy.

Morphology references: https://www.nps.gov/vall/learn/nature/american-pika.htm and https://wdfw.wa.gov/species-habitats/species/ochotona-princeps — compact grey/brown body, round ears, no visible tail. Island scale is deliberately enlarged for readability. Real rendered comparisons use `scripts/render-wildlife-review.mjs`; its source hashes distinguish the exact geometry from later edits.

## Camera fixes
The surface swimming lens stays above the waterline; diving remains underwater without altering swim state. Exit restores camera and explorer visibility before drawing, including the paused journal transition. Keyboard and joystick holds clear at lens boundaries. Invalidation notifies the modal. Touch controls live inside the modal. Hidden material groups do not occlude or award discoveries.

## Qualification and continuation
17 current capture/geometry/rig tests pass, including >2,050 scene meshes/>80 targets, compound parts, hidden material groups, fixed soles, bounded pose cadence, reduced motion and texture disposal. Typecheck and focused lint are recorded separately by the current verification run. Earlier actual-island capture credited `american-pika` through ordinary controls; full newest-head browser and evidence preservation must be recorded before claiming final acceptance.

Eagle/avian, newt, marine and rainforest registration remain subsequent milestones. Existing marine sea lions can be registered by instance without creating duplicate assets. Rainforest animals share meshes with trees and require explicit subgeometry identity first. Do not upgrade uncertain taxonomic identities.
