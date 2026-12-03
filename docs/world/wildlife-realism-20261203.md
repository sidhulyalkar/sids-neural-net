# Wildlife realism audit and first implementation

Base: `9c8cb16f`, rc/iland-classic-ski-disc-golf-20261122. This preserves the latest mountain/Joshua work on that branch; it does not claim to integrate separate scooter feature branches.

## Implemented

- South Shore garibaldi, sheephead and kelp bass use tapered shared fish bodies, thin fins, small eyes and vertex-colored species markings. Leopard sharks reuse the existing anatomical shark geometry.
- Harbor seals and sea lions use continuous bodies and necks, flat paired flippers, smaller eyes and distinct ear/flipper silhouettes. Seal mottling is vertex color, without separate spot meshes.
- Giant/bull kelp and shared reef kelp use curved 32-triangle blades. The main west kelp forest uses the same shape. No texture downloads or alpha foliage layers.
- Rainforest broad leaves gain curvature; upper canopy masses are flatter; macaw/parrot wings use thin surfaces. Monkey facial features and desert roadrunner eyes/toes are refined.
- Three winter-coated snowshoe hares and three American pikas occupy authored mountain shoulder sites. Pikas have small talus clusters. Placement checks water, biome, slope and sports clearance. Terrain-normal alignment, distance culling and explicit resource disposal are included. These are stationary encounters, not completed locomotion rigs.
- South coast visibility groups are cached; nonmoving plants skip seabed resampling. Nearby animation updates at 30 Hz, distant at 12 Hz. No measured FPS improvement is claimed.

## Budget and validation

- Harbor seal: 624 triangles. Sea lion: 752. Pika: 1,100. Hare: 1,300.
- Existing marine instancing is retained. Alpine additions use two animal draws plus one rock draw.
- 22 focused tests passed (fauna geometry, wildlife realism, habitats, south shore integration).
- TypeScript and targeted ESLint passed. Optimized Next.js production build passed before the final visibility-cache-only refinement; final TypeScript/tests cover that refinement.
- Browser evidence is BLOCKED: local Chromium launcher points to a missing binary, Playwright browser download returns HTTP 403, cloud browser cannot reach localhost. No screenshots or hardware frame timing claimed.

## Remaining full-island work

| Family | Review finding / next change |
| --- | --- |
| Reef fish elsewhere | Anchovy/rockfish already use shared geometry; tropical clownfish/angelfish still need species silhouette and marking review. |
| Pinnipeds and otters | New seal/lion geometry needs swimming articulation and in-water side/front visual inspection; otter remains the old multi-part model. |
| Rays/sharks | Existing tapered sharks and curved ray planforms retained; validate orientation and fin flex in motion. |
| Invertebrates | Octopus arm anatomy, crab/lobster joints and anemone tentacles remain simplified. |
| Rainforest | Sloth, frog, toucan, snake bodies and canopy crown silhouette still need close-up review. Macaw/parrot changes are a first pass, not replacement rigs. |
| Joshua region | Existing snakes/lizards already have tapered segmented forms; jointed feet, roadrunner crest/tail and rabbit gait remain priorities. |
| General land wildlife | Squirrel/mouse/woodrat/lizard/rabbit/quail share instanced body parts. Review ground contact, proportions and gait individually. |
| Shasta / airborne fauna | Preserve existing behavior; separate close-up anatomy/motion review still required. |

## Mountain cast proposal

Prioritize hares and pikas for quiet discovery. Pikas belong around exposed talus, with brief appearances near crevices; do not make them constantly run across open winter snow. NPS describes winter travel through talus tunnels under snow: https://www.nps.gov/thingstodo/pikas.htm

Proposed later encounters, not implemented:
- Mountain goats: one or two on a rocky upper shoulder, small dark horns and heavy white coats.
- Bighorn sheep: a separate exposed rock terrace, visibly different horns and coat from goats.
- Moose: a single lower forest-edge browsing encounter, away from ski runouts; avoid filling the upper summit with large animals.

Before release: inspect all changed assets from front/side/above in daylight and underwater fog; compare matched desktop/mobile frames against the base; measure calls, triangles, memory and frame-time percentiles at identical camera positions. Resolve floating feet, occluded faces, blade backfaces and swimming motion before claiming visual completion.


## Second implementation pass

- Replaced tropical clownfish/angelfish cone fins and overlapping stripe spheres with continuous profiled bodies, thin fins and vertex-colored markings. Deep-bodied angelfish and elongated clownfish now have different silhouettes.
- Added a dedicated otter model with forepaws, broad hind feet, ears, a muzzle and tapered tail. Removed the unreachable seal/lion branches from the former combined model.
- Replaced the octopus stick arms with eight continuous curved, tapered arms near the seabed.
- Replaced leaf-shaped bird wings with folded flank wings whose primary tips descend below the shoulder.
- Pikas now stand on flat-topped modeled rock perches, with support height derived from the perch geometry. Hare placement accounts for the four paw locations after terrain-normal alignment. Raycast contact tests permit no penetration beyond 2 mm and a maximum 4 cm gap at each tested paw.
- Mesh contact-sheet inspection identified hare ear-tip knobs and incomplete limb connections. Tips now use vertex color; forelegs and haunches connect the feet to the torso.

Triangle counts relative to the first implementation commit:

| Model | Before | After |
| --- | ---: | ---: |
| Clownfish | 530 | 480 |
| Angelfish | 306 | 480 |
| Sea otter | 560 | 1,168 |
| Octopus | 430 | 1,384 |

The extra otter/octopus vertices buy anatomical structure; this is not a blanket polygon reduction. Species instancing and draw-call counts are retained. Hardware performance remains unmeasured.

Second-pass optimized Next.js production build passed on the final code. Second-pass checks: 40 tests pass across fauna geometry, wildlife realism, habitats, South Shore integration, marine discoveries, reef canyon and South Channel collision. TypeScript and ESLint pass. Offline mesh silhouettes were inspected using the actual triangle/color arrays; this is not a WebGL, lighting, animation or browser acceptance result.

The full-island review table above records the original remaining work. Tropical fish, otter and octopus geometry are now addressed by this pass; their in-world appearance and articulation remain open. Large alpine mammals remain proposals. Broader rainforest/Joshua wildlife, full species-specific motion, desktop/mobile visual acceptance and frame-time measurements remain required before release.

The user explicitly authorized publishing this branch to sidhulyalkar/sids-neural-net and opening a draft PR. Shell Git lacks credentials, so publication uses the connected GitHub service. No merge or production deployment is part of this candidate.


## Third implementation pass

Frogs, chuckwallas, desert lizards and the roadrunner now use reusable local-space anatomical meshes. Added bent limb joints, spread toes, eye placement, tapered tails and the roadrunner crest, folded wings and long tail feathers. Authored desert scales are now applied. Four support locations fit animals to the terrain tangent at their heading and size.

GeometryBatch can preserve a source mesh's vertex colors when its color argument is null; existing callers supplying a color retain their original behavior. Tests verify source geometry is not mutated and transformed normals remain unit length.

The initial land models exceeded the existing 320,000-vertex habitat budget. Reducing tiny feature tessellation and removing hidden limb root caps brought the entire habitat to 319,964 vertices in the existing 18 batches. The budget was not raised. Actual mesh silhouettes were inspected offline for all four species.

Final third-pass validation: 43 tests pass; TypeScript, targeted ESLint and the optimized production build pass. Browser lighting/motion acceptance and hardware frame-time evidence remain open. The added land/alpine encounters are stationary; this does not claim complete animal locomotion or a photorealistic asset overhaul.
