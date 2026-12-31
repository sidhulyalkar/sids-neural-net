# Wildlife model review at 8e6835b

Read alongside [the identity and confidence ledger](FIELD_LEDGER.md). I inspected the 72 pairs in the baseline comparison sheet in archive order. Each pair uses the first website thumbnail for that identity. This covers neither every alternate frame among the 79 photos nor every possible view. The sure, likely and group labels remain those of the archive. Small or obscured subjects often support only an outline comparison. Design choices below do not establish new identifications.

## Visual notes by row of three

| Subjects in sheet order | Findings and remaining work |
| --- | --- |
| Black bear, grizzly, elk | Grizzly hump and elk rack read clearly. Bear backs look boxy and both bears stand with aligned paws. |
| Mule deer, mountain goat, red fox | Ears, horns and dark socks help. Goat lacks a shaggy throat. Fox tail bends sharply. |
| Gray fox, chipmunk, pika | Tail stripe and dorsal lines help. Pika has a toy-like face and smooth coat. The chipmunk photo is distant. |
| Sloth, sea lion, humpback | Sloth arms look rigid. Swimming sea lion lacks the upright chest pose in the photo. Whale pectorals are distinctive but flukes looked like two leaves. |
| Blue whale, bald eagle, red-tailed hawk | Blue whale has short fins and a low dorsal. Archive backs barely show the tails. Eagle hood and hawk tail separate otherwise similar perching poses. |
| Red-shouldered hawk, turkey, scrub-jay | Hawk needs clearer barring, turkey fan reads nearly edge-on, jay has a good blue and pale split. |
| Night heron, great egret, snowy egret | Compact heron posture works but cap looks detached. Both egrets had angular necks. Bill and feet carry their color differences. |
| Great blue heron, brown pelican, white pelican | Heron had a triangular crest. Pelican pouches read well but both lack a raised resting neck. |
| Western gull, killdeer, mallard | Gull bill was too small. Breast bands help killdeer. Duck patch was unilateral and white collar absent. |
| Canada goose, cardinal, house finch | Goose cheek stands out but neck kinked. Cardinal needs stronger face contrast and finch a less uniform red head. |
| Cormorant, zebra dove, black phoebe | Cormorant had a tiny hooked bill and stiff neck. Dove bars fade at distance. Phoebe breast remains clear. |
| Scarlet macaw, toucan, raven | Macaw tail looks rod-like. Toucan bill dominates correctly. Raven silhouette resembles a scaled songbird. |
| Red-masked parakeet, great kiskadee, black oystercatcher | Mask, yellow breast and orange bill distinguish the three. Feet share a stiff stance. |
| Alligator, crocodile, black spiny-tailed iguana | Snout width reads best from above. Dorsal ridges and banded tail help iguana. Far limbs overlap backs at this angle. |
| Cape spiny-tailed iguana, gold dust day gecko, red-eared slider | Iguanas differ mostly by palette. Gecko needs flatter toe pads. Slider stripe fades against shell. |
| Gopher snake, basilisk, green sea turtle | Blotches and crest read. Foreshortening hides most of the turtle paddles. |
| Strawberry poison frog, red-eyed tree frog, Pacific newt | Blue limbs and red eyes read. Tree frog lacks strong side markings. Newt has a lizard-like stance. |
| Bullfrog, monarch, tiger-patterned butterfly | Ear disc helps frog. Wing patterns differ but both butterflies share the same open pose. |
| Tarantula, banana slug, yellow-spotted millipede | Spider legs need more joints. Slug has caterpillar-like rings. Millipede side spots work. |
| Woolly bear, giant green anemone, octopus | Sparse hairs, thick tentacles and straight radial arms respectively limit realism. |
| Ochre sea star, sea lemon, opalescent nudibranch | Star needs more surface relief. Sea lemon appears cylindrical. Cerata form a rigid comb. |
| Sally Lightfoot crab, long-spined urchin, pink whipray | Crab claws and urchin spines read. Separated oval ray wings broke the disc silhouette. |
| Starburst anemone, aeolid nudibranch, chiton | Tentacle density and cerata spacing remain generic. Chiton plate boundaries are hard to count. |
| By-the-wind sailor, brittle star, California mussel | Sail looks opaque, star arms angular, mussel cluster sparse versus the bed. |

## Intervention and checks

The revised field geometry uses tapered curved necks for upright waders, goose and cormorant. The great blue heron has trailing plumes, the gull and cormorant longer bills, and the mallard a collar and paired wing patches. Both whales have swept flukes and repositioned eyes. The whipray has one flexible disc with raised eyes and a longer tapering tail. Existing vertex colors, material pipeline, span normalization and pose attributes remain in use. The studio's common matte lighting cannot verify wet skin, underwater contrast or feather sheen.

Run `node scripts/review-field-animals.mjs` with the Playwright module root and browser executable configured. All 72 WebGL meshes rendered again. I inspected the changed subjects separately, including a temporary 320 × 230 perspective pass with authored spans, 50° vertical field of view, camera offset (1.4, 1.3, 5) from mid-height or (5, 5, 18) for whales. Neck shape and whale fin length carry better than fine markings at those distances. Ray disc shape needs a higher viewpoint. Studio poses are static and do not validate world occlusion or camera awards.

Run `node --import tsx --test tests/world-{field-encounters,fauna-geometry,habitat-fauna,pika-rig,wildlens-installed-roster}.test.ts` in Bash. These tests cover archive links, field mesh budgets and both detail levels, controlled framing, and resident regressions. No new in-world JPEG positives are claimed. Check the ray from above and both sides of the mallard during integration.
