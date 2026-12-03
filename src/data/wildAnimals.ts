/**
 * Animals Sid has photographed in the wild, found by sweeping his Google Photos library.
 *
 * Generated from Claude's reviewed listing (see docs/wild-animals.md); edit here, not in the pages.
 * Only wild animals: no pets, zoos or aquariums. Photos carry no location metadata; `place` is set
 * only where the trip is certain and is never more precise than a region.
 *
 * confidence: 'sure'   the species is clear from the photo
 *             'likely' best match from the photo, worth Sid's confirmation
 *             'group'  only the genus or family is certain (scientificName is that group)
 */

export type WildGroup = 'mammals' | 'birds' | 'reptiles' | 'amphibians' | 'invertebrates' | 'ocean';
export type ShoreRole = 'pick' | 'support' | 'mention';
export type WildPhoto = { src: string; thumb: string; alt: string; width: number; height: number; date: string };
export type WildAnimal = {
  id: string;
  commonName: string;
  scientificName: string;
  group: WildGroup;
  confidence: 'sure' | 'likely' | 'group';
  photos: WildPhoto[];
  place?: string;
  /** Shown on the marine page's tide pools and shore section, by tier. */
  shore?: ShoreRole;
  /** Also filmed: the marine encounters species id whose section has the footage. */
  filmedAs?: string;
  note?: string;
};

export const wildGroups: { id: WildGroup; label: string; blurb: string }[] = [
  { id: 'mammals', label: 'Mammals', blurb: 'Bears, elk, foxes and the small mammals of the high country.' },
  { id: 'birds', label: 'Birds', blurb: 'Raptors, waders, shorebirds and backyard regulars.' },
  { id: 'reptiles', label: 'Reptiles', blurb: 'Crocodilians, iguanas, a gecko, a snake and a turtle.' },
  { id: 'amphibians', label: 'Amphibians', blurb: 'Rainforest frogs and the newts of wet Pacific woods.' },
  { id: 'invertebrates', label: 'Insects & other invertebrates', blurb: 'Butterflies, a tarantula and the forest floor.' },
  { id: 'ocean', label: 'Ocean & shore', blurb: 'Tide pools at low tide, the reef and the open water.' },
];

export const wildAnimals: WildAnimal[] = [
  {
    id: 'american-black-bear',
    commonName: "American black bear",
    scientificName: "Ursus americanus",
    group: 'mammals',
    confidence: 'sure',
    place: "Alaska",
    photos: [
      { src: '/wild/american-black-bear-1.webp', thumb: '/wild/thumbs/american-black-bear-1.webp', alt: "An American black bear in the forest", width: 762, height: 1017, date: '2018-06-20' },
      { src: '/wild/american-black-bear-2.webp', thumb: '/wild/thumbs/american-black-bear-2.webp', alt: "A young American black bear from the same encounter", width: 762, height: 1017, date: '2018-06-20' },
    ],
  },
  {
    id: 'grizzly-bear',
    commonName: "Grizzly bear",
    scientificName: "Ursus arctos horribilis",
    group: 'mammals',
    confidence: 'likely',
    photos: [
      { src: '/wild/grizzly-bear-1.webp', thumb: '/wild/thumbs/grizzly-bear-1.webp', alt: "A grizzly bear, photographed from a distance", width: 653, height: 1165, date: '2016-06-17' },
    ],
  },
  {
    id: 'elk',
    commonName: "Elk",
    scientificName: "Cervus canadensis",
    group: 'mammals',
    confidence: 'sure',
    place: "Rocky Mountain NP, Colorado",
    photos: [
      { src: '/wild/elk-1.webp', thumb: '/wild/thumbs/elk-1.webp', alt: "An elk in a mountain meadow", width: 762, height: 1017, date: '2023-07-05' },
      { src: '/wild/elk-2.webp', thumb: '/wild/thumbs/elk-2.webp', alt: "Elk grazing in the open", width: 1017, height: 762, date: '2023-07-05' },
    ],
  },
  {
    id: 'mule-deer',
    commonName: "Mule deer",
    scientificName: "Odocoileus hemionus",
    group: 'mammals',
    confidence: 'sure',
    place: "Glacier NP, Montana",
    photos: [
      { src: '/wild/mule-deer-1.webp', thumb: '/wild/thumbs/mule-deer-1.webp', alt: "A deer standing in the forest, alert", width: 762, height: 1017, date: '2021-06-14' },
    ],
  },
  {
    id: 'mountain-goat',
    commonName: "Mountain goat",
    scientificName: "Oreamnos americanus",
    group: 'mammals',
    confidence: 'sure',
    place: "Montana",
    photos: [
      { src: '/wild/mountain-goat-1.webp', thumb: '/wild/thumbs/mountain-goat-1.webp', alt: "A white mountain goat on a rocky slope", width: 762, height: 1017, date: '2021-06-15' },
    ],
  },
  {
    id: 'red-fox',
    commonName: "Red fox",
    scientificName: "Vulpes vulpes",
    group: 'mammals',
    confidence: 'sure',
    place: "Alberta, Canada",
    photos: [
      { src: '/wild/red-fox-1.webp', thumb: '/wild/thumbs/red-fox-1.webp', alt: "A red fox looking toward the camera", width: 666, height: 890, date: '2016-06-12' },
    ],
  },
  {
    id: 'gray-fox',
    commonName: "Gray fox",
    scientificName: "Urocyon cinereoargenteus",
    group: 'mammals',
    confidence: 'sure',
    place: "Point Reyes, California",
    photos: [
      { src: '/wild/gray-fox-1.webp', thumb: '/wild/thumbs/gray-fox-1.webp', alt: "A gray fox in the brush", width: 666, height: 890, date: '2017-12-29' },
    ],
  },
  {
    id: 'chipmunk',
    commonName: "Chipmunk",
    scientificName: "Neotamias",
    group: 'mammals',
    confidence: 'group',
    place: "Glacier NP, Montana",
    photos: [
      { src: '/wild/chipmunk-1.webp', thumb: '/wild/thumbs/chipmunk-1.webp', alt: "A chipmunk perched on a granite boulder", width: 571, height: 763, date: '2021-06-14' },
    ],
  },
  {
    id: 'american-pika',
    commonName: "American pika",
    scientificName: "Ochotona princeps",
    group: 'mammals',
    confidence: 'sure',
    place: "Colorado",
    photos: [
      { src: '/wild/american-pika-1.webp', thumb: '/wild/thumbs/american-pika-1.webp', alt: "An American pika among the rocks of a talus slope", width: 890, height: 666, date: '2023-07-05' },
    ],
  },
  {
    id: 'sloth',
    commonName: "Three-toed sloth",
    scientificName: "Bradypus variegatus",
    group: 'mammals',
    confidence: 'likely',
    place: "Costa Rica",
    photos: [
      { src: '/wild/sloth-1.webp', thumb: '/wild/thumbs/sloth-1.webp', alt: "A three-toed sloth hanging in a tree", width: 666, height: 890, date: '2023-12-21' },
      { src: '/wild/sloth-2.webp', thumb: '/wild/thumbs/sloth-2.webp', alt: "The sloth again, higher in the branches", width: 571, height: 763, date: '2023-12-21' },
    ],
  },
  {
    id: 'california-sea-lion',
    commonName: "California sea lion",
    scientificName: "Zalophus californianus",
    group: 'ocean',
    confidence: 'sure',
    place: "Los Cabos",
    shore: 'support',
    note: "Unlike true seals it can turn its rear flippers forward and walk on land.",
    photos: [
      { src: '/wild/california-sea-lion-1.webp', thumb: '/wild/thumbs/california-sea-lion-1.webp', alt: "A California sea lion basking on a marina dock with its head raised", width: 571, height: 763, date: '2025-12-21' },
    ],
  },
  {
    id: 'humpback-whale',
    commonName: "Humpback whale",
    scientificName: "Megaptera novaeangliae",
    group: 'ocean',
    confidence: 'sure',
    place: "Los Cabos",
    shore: 'pick',
    filmedAs: 'humpback_whale',
    note: "Each tail fluke has a pattern as individual as a fingerprint. North Pacific humpbacks winter off Baja to breed and calve; we saw many that morning.",
    photos: [
      { src: '/wild/humpback-whale-1.webp', thumb: '/wild/thumbs/humpback-whale-1.webp', alt: "A humpback whale rolling at the surface off Los Cabos, its stubby dorsal fin raised", width: 874, height: 491, date: '2025-12-21' },
      { src: '/wild/humpback-whale-2.webp', thumb: '/wild/thumbs/humpback-whale-2.webp', alt: "Two humpback whales surfacing side by side in front of the coast", width: 490, height: 874, date: '2025-12-21' },
    ],
  },
  {
    id: 'blue-whale',
    commonName: "Blue whale",
    scientificName: "Balaenoptera musculus",
    group: 'ocean',
    confidence: 'sure',
    place: "Los Cabos",
    shore: 'pick',
    filmedAs: 'blue_whale',
    note: "The largest animal known to have lived, and the rare find of that morning among the humpbacks. Its footage is in the encounters above.",
    photos: [
      { src: '/wild/blue-whale-1.webp', thumb: '/wild/thumbs/blue-whale-1.webp', alt: "The long, mottled blue-grey back of a blue whale rolling at the surface off Los Cabos", width: 1200, height: 900, date: '2025-12-21' },
    ],
  },
  {
    id: 'bald-eagle',
    commonName: "Bald eagle",
    scientificName: "Haliaeetus leucocephalus",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/bald-eagle-1.webp', thumb: '/wild/thumbs/bald-eagle-1.webp', alt: "A bald eagle perched high in a tree", width: 571, height: 763, date: '2026-02-18' },
    ],
  },
  {
    id: 'red-tailed-hawk',
    commonName: "Red-tailed hawk",
    scientificName: "Buteo jamaicensis",
    group: 'birds',
    confidence: 'likely',
    place: "California",
    photos: [
      { src: '/wild/red-tailed-hawk-1.webp', thumb: '/wild/thumbs/red-tailed-hawk-1.webp', alt: "A red-tailed hawk perched", width: 571, height: 763, date: '2018-08-03' },
    ],
  },
  {
    id: 'red-shouldered-hawk',
    commonName: "Red-shouldered hawk",
    scientificName: "Buteo lineatus",
    group: 'birds',
    confidence: 'likely',
    place: "California",
    photos: [
      { src: '/wild/red-shouldered-hawk-1.webp', thumb: '/wild/thumbs/red-shouldered-hawk-1.webp', alt: "A red-shouldered hawk on a branch", width: 571, height: 763, date: '2025-09-07' },
    ],
  },
  {
    id: 'wild-turkey',
    commonName: "Wild turkey",
    scientificName: "Meleagris gallopavo",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/wild-turkey-1.webp', thumb: '/wild/thumbs/wild-turkey-1.webp', alt: "A wild turkey walking through grass", width: 571, height: 763, date: '2025-07-15' },
    ],
  },
  {
    id: 'california-scrub-jay',
    commonName: "California scrub-jay",
    scientificName: "Aphelocoma californica",
    group: 'birds',
    confidence: 'likely',
    place: "California",
    photos: [
      { src: '/wild/california-scrub-jay-1.webp', thumb: '/wild/thumbs/california-scrub-jay-1.webp', alt: "A blue California scrub-jay perched", width: 571, height: 763, date: '2026-06-01' },
    ],
  },
  {
    id: 'black-crowned-night-heron',
    commonName: "Black-crowned night heron",
    scientificName: "Nycticorax nycticorax",
    group: 'birds',
    confidence: 'sure',
    place: "Hawai\u02bbi",
    photos: [
      { src: '/wild/black-crowned-night-heron-1.webp', thumb: '/wild/thumbs/black-crowned-night-heron-1.webp', alt: "A black-crowned night heron hunched by the water", width: 571, height: 763, date: '2024-11-22' },
    ],
  },
  {
    id: 'great-egret',
    commonName: "Great egret",
    scientificName: "Ardea alba",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/great-egret-1.webp', thumb: '/wild/thumbs/great-egret-1.webp', alt: "A great egret perched on driftwood at the edge of a still lake", width: 571, height: 763, date: '2024-10-19' },
    ],
  },
  {
    id: 'snowy-egret',
    commonName: "Snowy egret",
    scientificName: "Egretta thula",
    group: 'birds',
    confidence: 'likely',
    place: "Monterey Bay, California",
    photos: [
      { src: '/wild/snowy-egret-1.webp', thumb: '/wild/thumbs/snowy-egret-1.webp', alt: "A snowy egret calling from the rocks at the tide line", width: 571, height: 763, date: '2024-12-15' },
    ],
  },
  {
    id: 'great-blue-heron',
    commonName: "Great blue heron",
    scientificName: "Ardea herodias",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/great-blue-heron-1.webp', thumb: '/wild/thumbs/great-blue-heron-1.webp', alt: "A great blue heron on a lagoon, with a cormorant on a log below", width: 571, height: 763, date: '2025-12-13' },
    ],
  },
  {
    id: 'brown-pelican',
    commonName: "Brown pelican",
    scientificName: "Pelecanus occidentalis",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/brown-pelican-1.webp', thumb: '/wild/thumbs/brown-pelican-1.webp', alt: "A brown pelican at rest", width: 571, height: 763, date: '2024-09-21' },
      { src: '/wild/brown-pelican-2.webp', thumb: '/wild/thumbs/brown-pelican-2.webp', alt: "Brown pelicans gathered on a rock above the sea", width: 763, height: 571, date: '2018-08-12' },
    ],
  },
  {
    id: 'american-white-pelican',
    commonName: "American white pelican",
    scientificName: "Pelecanus erythrorhynchos",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/american-white-pelican-1.webp', thumb: '/wild/thumbs/american-white-pelican-1.webp', alt: "American white pelicans on the water", width: 571, height: 763, date: '2020-09-17' },
    ],
  },
  {
    id: 'western-gull',
    commonName: "Western gull",
    scientificName: "Larus occidentalis",
    group: 'birds',
    confidence: 'likely',
    place: "California",
    photos: [
      { src: '/wild/western-gull-1.webp', thumb: '/wild/thumbs/western-gull-1.webp', alt: "A western gull perched by the shore", width: 571, height: 763, date: '2024-08-03' },
    ],
  },
  {
    id: 'killdeer',
    commonName: "Killdeer",
    scientificName: "Charadrius vociferus",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/killdeer-1.webp', thumb: '/wild/thumbs/killdeer-1.webp', alt: "A banded plover, likely a killdeer, on open gravel", width: 571, height: 763, date: '2026-02-13' },
    ],
  },
  {
    id: 'mallard',
    commonName: "Mallard",
    scientificName: "Anas platyrhynchos",
    group: 'birds',
    confidence: 'sure',
    place: "Missouri",
    photos: [
      { src: '/wild/mallard-1.webp', thumb: '/wild/thumbs/mallard-1.webp', alt: "A mallard on the water", width: 571, height: 763, date: '2025-06-01' },
    ],
  },
  {
    id: 'canada-goose',
    commonName: "Canada goose",
    scientificName: "Branta canadensis",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/canada-goose-1.webp', thumb: '/wild/thumbs/canada-goose-1.webp', alt: "Canada geese on the grass", width: 763, height: 571, date: '2026-05-16' },
    ],
  },
  {
    id: 'northern-cardinal',
    commonName: "Northern cardinal",
    scientificName: "Cardinalis cardinalis",
    group: 'birds',
    confidence: 'sure',
    place: "Missouri",
    photos: [
      { src: '/wild/northern-cardinal-1.webp', thumb: '/wild/thumbs/northern-cardinal-1.webp', alt: "A red northern cardinal perched", width: 571, height: 763, date: '2025-06-01' },
    ],
  },
  {
    id: 'house-finch',
    commonName: "House finch",
    scientificName: "Haemorhous mexicanus",
    group: 'birds',
    confidence: 'likely',
    place: "California",
    photos: [
      { src: '/wild/house-finch-1.webp', thumb: '/wild/thumbs/house-finch-1.webp', alt: "A house finch on a branch", width: 571, height: 763, date: '2026-04-29' },
    ],
  },
  {
    id: 'cormorant',
    commonName: "Cormorant",
    scientificName: "Phalacrocoracidae",
    group: 'birds',
    confidence: 'group',
    place: "California",
    photos: [
      { src: '/wild/cormorant-1.webp', thumb: '/wild/thumbs/cormorant-1.webp', alt: "A cormorant perched near the water", width: 571, height: 763, date: '2026-05-21' },
    ],
  },
  {
    id: 'zebra-dove',
    commonName: "Zebra dove",
    scientificName: "Geopelia striata",
    group: 'birds',
    confidence: 'likely',
    place: "Vietnam",
    photos: [
      { src: '/wild/zebra-dove-1.webp', thumb: '/wild/thumbs/zebra-dove-1.webp', alt: "A small barred zebra dove on the ground", width: 571, height: 763, date: '2026-04-14' },
    ],
  },
  {
    id: 'black-phoebe',
    commonName: "Black phoebe",
    scientificName: "Sayornis nigricans",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/black-phoebe-1.webp', thumb: '/wild/thumbs/black-phoebe-1.webp', alt: "A black phoebe perched, white belly showing", width: 571, height: 763, date: '2026-03-26' },
    ],
  },
  {
    id: 'scarlet-macaw',
    commonName: "Scarlet macaw",
    scientificName: "Ara macao",
    group: 'birds',
    confidence: 'sure',
    place: "Costa Rica",
    photos: [
      { src: '/wild/scarlet-macaw-1.webp', thumb: '/wild/thumbs/scarlet-macaw-1.webp', alt: "A scarlet macaw in red, yellow and blue", width: 666, height: 890, date: '2023-12-27' },
    ],
  },
  {
    id: 'toucan',
    commonName: "Toucan",
    scientificName: "Ramphastos",
    group: 'birds',
    confidence: 'group',
    place: "Costa Rica",
    photos: [
      { src: '/wild/toucan-1.webp', thumb: '/wild/thumbs/toucan-1.webp', alt: "A toucan with its oversized bill, perched in the canopy", width: 666, height: 890, date: '2023-12-26' },
    ],
  },
  {
    id: 'common-raven',
    commonName: "Common raven",
    scientificName: "Corvus corax",
    group: 'birds',
    confidence: 'sure',
    place: "Arches NP, Utah",
    photos: [
      { src: '/wild/common-raven-1.webp', thumb: '/wild/thumbs/common-raven-1.webp', alt: "A common raven on red sandstone in front of Delicate Arch", width: 568, height: 1052, date: '2021-12-24' },
    ],
  },
  {
    id: 'red-masked-parakeet',
    commonName: "Red-masked parakeet",
    scientificName: "Psittacara erythrogenys",
    group: 'birds',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/red-masked-parakeet-1.webp', thumb: '/wild/thumbs/red-masked-parakeet-1.webp', alt: "Two red-headed parakeets peering out of a hollow in a cypress trunk", width: 714, height: 954, date: '2025-05-04' },
    ],
  },
  {
    id: 'great-kiskadee',
    commonName: "Great kiskadee",
    scientificName: "Pitangus sulphuratus",
    group: 'birds',
    confidence: 'sure',
    place: "Costa Rica",
    photos: [
      { src: '/wild/great-kiskadee-1.webp', thumb: '/wild/thumbs/great-kiskadee-1.webp', alt: "A great kiskadee with a yellow belly and a black-and-white masked head, on a stem among banana leaves", width: 714, height: 954, date: '2023-12-21' },
    ],
  },
  {
    id: 'black-oystercatcher',
    commonName: "Black oystercatcher",
    scientificName: "Haematopus bachmani",
    group: 'birds',
    confidence: 'sure',
    place: "Mendocino, California",
    shore: 'mention',
    note: "Pries open mussels and limpets with that blade-like bill; despite the name, it rarely eats oysters.",
    photos: [
      { src: '/wild/black-oystercatcher-1.webp', thumb: '/wild/thumbs/black-oystercatcher-1.webp', alt: "A black oystercatcher with a bright orange bill on dark coastal rock", width: 571, height: 763, date: '2025-06-14' },
    ],
  },
  {
    id: 'american-alligator',
    commonName: "American alligator",
    scientificName: "Alligator mississippiensis",
    group: 'reptiles',
    confidence: 'sure',
    place: "Everglades, Florida",
    photos: [
      { src: '/wild/american-alligator-1.webp', thumb: '/wild/thumbs/american-alligator-1.webp', alt: "An American alligator at the water's edge", width: 571, height: 763, date: '2019-03-28' },
    ],
  },
  {
    id: 'american-crocodile',
    commonName: "American crocodile",
    scientificName: "Crocodylus acutus",
    group: 'reptiles',
    confidence: 'sure',
    place: "Costa Rica",
    photos: [
      { src: '/wild/american-crocodile-1.webp', thumb: '/wild/thumbs/american-crocodile-1.webp', alt: "An American crocodile resting", width: 571, height: 763, date: '2023-12-24' },
    ],
  },
  {
    id: 'black-spiny-tailed-iguana',
    commonName: "Black spiny-tailed iguana",
    scientificName: "Ctenosaura similis",
    group: 'reptiles',
    confidence: 'sure',
    place: "Florida",
    photos: [
      { src: '/wild/spiny-tailed-iguana-1.webp', thumb: '/wild/thumbs/spiny-tailed-iguana-1.webp', alt: "A black spiny-tailed iguana with a banded tail basking on a granite boulder", width: 571, height: 763, date: '2019-04-01' },
    ],
  },
  {
    id: 'cape-spiny-tailed-iguana',
    commonName: "Cape spiny-tailed iguana",
    scientificName: "Ctenosaura hemilopha",
    group: 'reptiles',
    confidence: 'sure',
    place: "Los Cabos",
    photos: [
      { src: '/wild/cape-spiny-tailed-iguana-1.webp', thumb: '/wild/thumbs/cape-spiny-tailed-iguana-1.webp', alt: "A bright green young Cape spiny-tailed iguana beside a garden step", width: 571, height: 763, date: '2025-12-25' },
    ],
  },
  {
    id: 'gold-dust-day-gecko',
    commonName: "Gold dust day gecko",
    scientificName: "Phelsuma laticauda",
    group: 'reptiles',
    confidence: 'likely',
    place: "Hawai\u02bbi",
    photos: [
      { src: '/wild/gold-dust-day-gecko-1.webp', thumb: '/wild/thumbs/gold-dust-day-gecko-1.webp', alt: "A bright green day gecko with gold flecks", width: 763, height: 571, date: '2018-12-30' },
    ],
  },
  {
    id: 'red-eared-slider',
    commonName: "Red-eared slider",
    scientificName: "Trachemys scripta elegans",
    group: 'reptiles',
    confidence: 'likely',
    photos: [
      { src: '/wild/red-eared-slider-1.webp', thumb: '/wild/thumbs/red-eared-slider-1.webp', alt: "A red-eared slider turtle", width: 571, height: 763, date: '2022-12-03' },
    ],
  },
  {
    id: 'gopher-snake',
    commonName: "Gopher snake",
    scientificName: "Pituophis catenifer",
    group: 'reptiles',
    confidence: 'likely',
    place: "California",
    photos: [
      { src: '/wild/gopher-snake-1.webp', thumb: '/wild/thumbs/gopher-snake-1.webp', alt: "A gopher snake on the trail", width: 571, height: 763, date: '2025-06-06' },
    ],
  },
  {
    id: 'green-basilisk',
    commonName: "Green basilisk",
    scientificName: "Basiliscus plumifrons",
    group: 'reptiles',
    confidence: 'sure',
    place: "Costa Rica",
    photos: [
      { src: '/wild/green-basilisk-1.webp', thumb: '/wild/thumbs/green-basilisk-1.webp', alt: "A green basilisk with its head crest raised, half hidden in rainforest leaves", width: 714, height: 957, date: '2023-12-21' },
    ],
  },
  {
    id: 'green-sea-turtle',
    commonName: "Green sea turtle",
    scientificName: "Chelonia mydas",
    group: 'ocean',
    confidence: 'sure',
    place: "Hawai\u02bbi",
    shore: 'support',
    note: "Adults graze seaweed and seagrass, which tints their fat green and gives the species its name.",
    photos: [
      { src: '/wild/green-sea-turtle-1.webp', thumb: '/wild/thumbs/green-sea-turtle-1.webp', alt: "A green sea turtle swimming over dark lava rock in clear shallow water", width: 571, height: 763, date: '2018-12-30' },
    ],
  },
  {
    id: 'strawberry-poison-frog',
    commonName: "Strawberry poison frog",
    scientificName: "Oophaga pumilio",
    group: 'amphibians',
    confidence: 'likely',
    place: "Costa Rica",
    photos: [
      { src: '/wild/poison-dart-frog-1.webp', thumb: '/wild/thumbs/poison-dart-frog-1.webp', alt: "A red poison frog with blue-black legs among roots and leaf litter", width: 571, height: 763, date: '2023-12-21' },
      { src: '/wild/poison-dart-frog-2.webp', thumb: '/wild/thumbs/poison-dart-frog-2.webp', alt: "A second strawberry poison frog on the forest floor", width: 571, height: 763, date: '2023-12-21' },
    ],
  },
  {
    id: 'red-eyed-tree-frog',
    commonName: "Red-eyed tree frog",
    scientificName: "Agalychnis callidryas",
    group: 'amphibians',
    confidence: 'sure',
    place: "Costa Rica",
    photos: [
      { src: '/wild/red-eyed-tree-frog-1.webp', thumb: '/wild/thumbs/red-eyed-tree-frog-1.webp', alt: "A red-eyed tree frog with orange feet and blue flanks perched on a hand", width: 714, height: 957, date: '2023-12-21' },
    ],
  },
  {
    id: 'newt',
    commonName: "Pacific newt",
    scientificName: "Taricha",
    group: 'amphibians',
    confidence: 'group',
    place: "California",
    photos: [
      { src: '/wild/newt-1.webp', thumb: '/wild/thumbs/newt-1.webp', alt: "A Pacific newt on the forest floor", width: 571, height: 763, date: '2025-09-12' },
      { src: '/wild/newt-2.webp', thumb: '/wild/thumbs/newt-2.webp', alt: "A Pacific newt walking across damp ground", width: 571, height: 763, date: '2025-09-12' },
    ],
  },
  {
    id: 'american-bullfrog',
    commonName: "American bullfrog",
    scientificName: "Lithobates catesbeianus",
    group: 'amphibians',
    confidence: 'likely',
    photos: [
      { src: '/wild/american-bullfrog-1.webp', thumb: '/wild/thumbs/american-bullfrog-1.webp', alt: "An American bullfrog at the water's edge", width: 571, height: 763, date: '2022-12-03' },
    ],
  },
  {
    id: 'monarch',
    commonName: "Monarch butterfly",
    scientificName: "Danaus plexippus",
    group: 'invertebrates',
    confidence: 'sure',
    place: "California",
    photos: [
      { src: '/wild/monarch-1.webp', thumb: '/wild/thumbs/monarch-1.webp', alt: "Monarch butterflies clustered at an overwintering site", width: 571, height: 763, date: '2026-01-14' },
    ],
  },
  {
    id: 'tiger-butterfly',
    commonName: "Tiger-patterned butterfly",
    scientificName: "Nymphalidae",
    group: 'invertebrates',
    confidence: 'group',
    place: "Costa Rica",
    photos: [
      { src: '/wild/longwing-1.webp', thumb: '/wild/thumbs/longwing-1.webp', alt: "An orange, black and yellow tiger-patterned butterfly on a pale palm leaf", width: 571, height: 763, date: '2023-12-21' },
    ],
  },
  {
    id: 'tarantula',
    commonName: "Tarantula",
    scientificName: "Aphonopelma",
    group: 'invertebrates',
    confidence: 'group',
    place: "California",
    photos: [
      { src: '/wild/tarantula-1.webp', thumb: '/wild/thumbs/tarantula-1.webp', alt: "A tarantula on the ground", width: 571, height: 763, date: '2024-09-25' },
    ],
  },
  {
    id: 'banana-slug',
    commonName: "Banana slug",
    scientificName: "Ariolimax",
    group: 'invertebrates',
    confidence: 'group',
    place: "California",
    photos: [
      { src: '/wild/banana-slug-1.webp', thumb: '/wild/thumbs/banana-slug-1.webp', alt: "A yellow banana slug on the forest floor", width: 763, height: 571, date: '2018-08-04' },
      { src: '/wild/banana-slug-2.webp', thumb: '/wild/thumbs/banana-slug-2.webp', alt: "A banana slug beside a yellow-spotted millipede", width: 571, height: 763, date: '2025-07-30' },
    ],
  },
  {
    id: 'yellow-spotted-millipede',
    commonName: "Yellow-spotted millipede",
    scientificName: "Harpaphe haydeniana",
    group: 'invertebrates',
    confidence: 'likely',
    place: "California",
    photos: [
      { src: '/wild/banana-slug-2.webp', thumb: '/wild/thumbs/banana-slug-2.webp', alt: "A yellow-spotted millipede beside a banana slug", width: 571, height: 763, date: '2025-07-30' },
    ],
  },
  {
    id: 'woolly-bear',
    commonName: "Woolly bear caterpillar",
    scientificName: "Arctiinae",
    group: 'invertebrates',
    confidence: 'group',
    place: "Colorado",
    photos: [
      { src: '/wild/woolly-bear-1.webp', thumb: '/wild/thumbs/woolly-bear-1.webp', alt: "A fuzzy woolly bear caterpillar", width: 890, height: 666, date: '2023-07-05' },
    ],
  },
  {
    id: 'giant-green-anemone',
    commonName: "Giant green anemone",
    scientificName: "Anthopleura xanthogrammica",
    group: 'ocean',
    confidence: 'likely',
    place: "Monterey Bay, California",
    shore: 'pick',
    note: "Its green comes from algae living inside its tissue; the same species grown in shade turns pale.",
    photos: [
      { src: '/wild/giant-green-anemone-1.webp', thumb: '/wild/thumbs/giant-green-anemone-1.webp', alt: "A giant green anemone fully open, ringed by pink coralline algae", width: 571, height: 763, date: '2025-09-25' },
    ],
  },
  {
    id: 'octopus',
    commonName: "Octopus",
    scientificName: "Octopus rubescens",
    group: 'ocean',
    confidence: 'sure',
    place: "Monterey Bay, California",
    shore: 'pick',
    note: "Changes colour and skin texture in a fraction of a second. An octopus in a tide pool is a rare low-tide find.",
    photos: [
      { src: '/wild/octopus-1.webp', thumb: '/wild/thumbs/octopus-1.webp', alt: "An octopus in the eelgrass, its suckers and white spots visible", width: 571, height: 763, date: '2024-12-15' },
    ],
  },
  {
    id: 'ochre-sea-star',
    commonName: "Ochre sea star",
    scientificName: "Pisaster ochraceus",
    group: 'ocean',
    confidence: 'sure',
    place: "California",
    shore: 'pick',
    note: "The original keystone species: take it off a shore and mussels crowd everything else out. Purple and orange are colour forms of the same animal.",
    photos: [
      { src: '/wild/ochre-sea-star-1.webp', thumb: '/wild/thumbs/ochre-sea-star-1.webp', alt: "A purple and an orange ochre sea star together under a rock ledge", width: 571, height: 763, date: '2026-01-02' },
    ],
  },
  {
    id: 'sea-lemon',
    commonName: "Sea lemon",
    scientificName: "Peltodoris nobilis",
    group: 'ocean',
    confidence: 'sure',
    place: "Monterey Bay, California",
    shore: 'pick',
    note: "Grazes on sponges, and its colour advertises that it tastes bad to would-be predators.",
    photos: [
      { src: '/wild/sea-lemon-1.webp', thumb: '/wild/thumbs/sea-lemon-1.webp', alt: "A bright orange sea lemon nudibranch on red algae", width: 571, height: 763, date: '2024-12-15' },
    ],
  },
  {
    id: 'opalescent-nudibranch',
    commonName: "Opalescent nudibranch",
    scientificName: "Hermissenda opalescens",
    group: 'ocean',
    confidence: 'sure',
    place: "Monterey Bay, California",
    shore: 'pick',
    note: "A classic animal in neuroscience: its small nervous system helped researchers work out how associative learning is wired.",
    photos: [
      { src: '/wild/opalescent-nudibranch-1.webp', thumb: '/wild/thumbs/opalescent-nudibranch-1.webp', alt: "An aeolid nudibranch with white-tipped cerata in a tide pool", width: 571, height: 763, date: '2024-12-15' },
    ],
  },
  {
    id: 'sally-lightfoot-crab',
    commonName: "Sally Lightfoot crab",
    scientificName: "Grapsus grapsus",
    group: 'ocean',
    confidence: 'sure',
    place: "Los Cabos",
    shore: 'pick',
    note: "Quick enough to sprint across wet rock just ahead of the surf. Young crabs are dark and turn red as they mature.",
    photos: [
      { src: '/wild/sally-lightfoot-crab-1.webp', thumb: '/wild/thumbs/sally-lightfoot-crab-1.webp', alt: "A red Sally Lightfoot crab on a rock with the surf behind", width: 571, height: 763, date: '2025-12-25' },
    ],
  },
  {
    id: 'long-spined-urchin',
    commonName: "Long-spined sea urchin",
    scientificName: "Diadema mexicanum",
    group: 'ocean',
    confidence: 'likely',
    place: "Los Cabos",
    shore: 'support',
    note: "Its spines swing toward a passing shadow, pointing at whatever might be a threat.",
    photos: [
      { src: '/wild/long-spined-urchin-1.webp', thumb: '/wild/thumbs/long-spined-urchin-1.webp', alt: "A black long-spined sea urchin on pink coralline rock", width: 571, height: 763, date: '2025-12-20' },
    ],
  },
  {
    id: 'pink-whipray',
    commonName: "Pink whipray",
    scientificName: "Pateobatis fai",
    group: 'ocean',
    confidence: 'sure',
    place: "French Polynesia",
    shore: 'support',
    note: "Rests flat on sand flats and digs for crustaceans buried underneath.",
    photos: [
      { src: '/wild/pink-whipray-1.webp', thumb: '/wild/thumbs/pink-whipray-1.webp', alt: "A stingray resting on rippled white sand under clear water", width: 874, height: 497, date: '2024-12-20' },
    ],
  },
  {
    id: 'starburst-anemone',
    commonName: "Starburst anemone",
    scientificName: "Anthopleura sola",
    group: 'ocean',
    confidence: 'sure',
    place: "Monterey Bay, California",
    shore: 'support',
    note: "A solitary relative of the aggregating anemone, which carpets rocks with clones of itself.",
    photos: [
      { src: '/wild/starburst-anemone-1.webp', thumb: '/wild/thumbs/starburst-anemone-1.webp', alt: "A sea anemone with pink-tipped tentacles beside red algae", width: 571, height: 763, date: '2025-12-06' },
    ],
  },
  {
    id: 'aeolid-nudibranch',
    commonName: "Aeolid nudibranch",
    scientificName: "Aeolidida",
    group: 'ocean',
    confidence: 'group',
    place: "Monterey Bay, California",
    shore: 'support',
    note: "The finger-like cerata on its back are extensions of its gut.",
    photos: [
      { src: '/wild/aeolid-nudibranch-1.webp', thumb: '/wild/thumbs/aeolid-nudibranch-1.webp', alt: "A pale aeolid nudibranch with dark cerata tipped in white and gold, among red algae", width: 571, height: 763, date: '2025-01-12' },
    ],
  },
  {
    id: 'chiton',
    commonName: "Chiton",
    scientificName: "Polyplacophora",
    group: 'ocean',
    confidence: 'group',
    place: "California",
    shore: 'support',
    note: "Eight overlapping plates let it hug rock or roll into a ball. Some chitons have tiny eyes in those plates, with lenses made of mineral.",
    photos: [
      { src: '/wild/chiton-1.webp', thumb: '/wild/thumbs/chiton-1.webp', alt: "A chiton with eight iridescent blue-green shell plates on coarse sand", width: 571, height: 763, date: '2026-01-30' },
    ],
  },
  {
    id: 'by-the-wind-sailor',
    commonName: "By-the-wind sailor",
    scientificName: "Velella velella",
    group: 'ocean',
    confidence: 'sure',
    place: "California",
    shore: 'mention',
    note: "Not one animal but a colony of polyps. Its sail is set at an angle, so the wind sorts left- and right-sailing forms onto different shores.",
    photos: [
      { src: '/wild/by-the-wind-sailor-1.webp', thumb: '/wild/thumbs/by-the-wind-sailor-1.webp', alt: "A blue by-the-wind sailor with its clear sail, washed up on wet rock", width: 571, height: 763, date: '2025-03-31' },
    ],
  },
  {
    id: 'brittle-star',
    commonName: "Brittle star",
    scientificName: "Ophiuroidea",
    group: 'ocean',
    confidence: 'group',
    place: "Monterey Bay, California",
    shore: 'mention',
    note: "Not a true sea star: it rows along with snake-like arms and can shed one to escape.",
    photos: [
      { src: '/wild/brittle-star-1.webp', thumb: '/wild/thumbs/brittle-star-1.webp', alt: "A tiny brittle star with thin banded arms resting on a palm", width: 571, height: 763, date: '2026-01-02' },
    ],
  },
  {
    id: 'california-mussel',
    commonName: "California mussel",
    scientificName: "Mytilus californianus",
    group: 'ocean',
    confidence: 'likely',
    shore: 'mention',
    note: "Mussel beds shelter hundreds of smaller species, and hungry ochre stars set their lower edge.",
    photos: [
      { src: '/wild/california-mussel-1.webp', thumb: '/wild/thumbs/california-mussel-1.webp', alt: "A mussel bed at low tide with purple and orange ochre sea stars", width: 763, height: 571, date: '2023-11-25' },
    ],
  },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Dec 2024" from an ISO date. */
export function monthYear(date: string): string {
  return `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
}

/** The marine page's tide pools and shore stills, by tier, in the order Sid ranked them. */
const SHORE_ORDER = [
  'giant-green-anemone', 'octopus', 'ochre-sea-star', 'sea-lemon', 'opalescent-nudibranch', 'sally-lightfoot-crab', 'humpback-whale', 'blue-whale',
  'long-spined-urchin', 'pink-whipray', 'green-sea-turtle', 'starburst-anemone', 'aeolid-nudibranch', 'chiton', 'california-sea-lion',
  'black-oystercatcher', 'by-the-wind-sailor', 'brittle-star', 'california-mussel',
];

export function shoreStills(role: ShoreRole): WildAnimal[] {
  return wildAnimals
    .filter((a) => a.shore === role)
    .sort((a, b) => SHORE_ORDER.indexOf(a.id) - SHORE_ORDER.indexOf(b.id));
}

export function animalsIn(group: WildGroup): WildAnimal[] {
  return wildAnimals.filter((a) => a.group === group);
}

export function wildPhotoCount(): number {
  return new Set(wildAnimals.flatMap((a) => a.photos.map((p) => p.src))).size;
}
