import marineMedia from './marineMedia.json';

/**
 * Marine encounters: animals met first-hand, with the footage that shows them.
 *
 * Species text lives here and is written by hand. Footage lives in marineMedia.json, which
 * scripts/import-klip-marine.py fills from an Adventure-Klip showcase export (the owner's
 * best-rated, trimmed clip of each animal). A species is shown only once it has footage.
 * Natural-history notes describe the species in general; anything about a specific clip is
 * in `seen`, which describes only what the footage shows.
 */

export type MarineMedia = {
  video: string;
  poster: string;
  durationSeconds: number;
  aspectRatio: `${number} / ${number}`;
  date?: string;
  caption?: string;
  /** Order within the species: 1 is the owner's best. */
  rank?: number;
  /** The owner's rating, 1-5, and whether he starred it as the best. */
  stars?: number | null;
  best?: boolean;
  /** Linked moments (a run-up, what came after) joined into one file. */
  sequence?: { video: string; durationSeconds: number; parts: number };
};

/** One clip on the page, with the species it belongs to: the unit the reel and theatre play. */
export type MarineReelItem = MarineMedia & { speciesId: string; speciesName: string; family: string };

export type MarineSpecies = {
  id: string;
  commonName: string;
  /** Genus or family unless the species in the footage is certain. */
  scientificName: string;
  family: string;
  encounter: { how: 'from a boat' | 'snorkeling'; place?: string; when?: string };
  /** What the footage shows. Plain observation, no claims the clip cannot support. */
  seen?: string;
  recognize: string;
  lifeStage: string;
  behaviour: string;
  remarkable: string[];
  status?: string;
  fieldCard?: FieldCard;
  /** Pinned notes: the details worth remembering, in a few words each. */
  stickies?: Sticky[];
  /** Typical adult size, for the scale drawing. General, not this individual. */
  size?: { metres: number; measure: 'long' | 'across' | 'shell'; label: string };
};

export type MarinePhoto = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  /** Labels pinned to a point in the photo, as fractions of its width and height. */
  pins?: { x: number; y: number; label: string }[];
};

/** Quick reference about the species (not the individual filmed). */
export type FieldCard = { eats?: string; lives?: string; growsUp?: string; status?: string };

export type StickyTone = 'size' | 'look' | 'diet' | 'fact' | 'status';

/** A short note pinned to a species: one detail at a glance. Keep it under ~50 characters. */
export type Sticky = { tone: StickyTone; text: string };

/** The reference on the scale drawing. */
export const SNORKELER_METRES = 1.8;

export const marineSpecies: MarineSpecies[] = [
  {
    id: 'blue_whale',
    commonName: 'Blue whale',
    scientificName: 'Balaenoptera musculus',
    family: 'Rorqual · baleen whale',
    encounter: { how: 'from a boat', place: 'Los Cabos, Baja California Sur', when: 'December 2025' },
    seen:
      'A blue whale surfacing off the Los Cabos coast: a tall blow, then a long, slow roll of mottled blue-grey back before the small dorsal fin appears and it slips under.',
    recognize:
      'Mottled blue-grey skin, a broad flat head, and a tiny dorsal fin set far back that shows only at the end of each roll. Its blow is a tall, straight column.',
    lifeStage:
      'Calves are born around seven metres long and gain weight fast on their mother’s milk. Adults usually reach 20 to 30 metres; from a boat, only a fraction of that ever breaks the surface.',
    behaviour:
      'Blue whales take a series of breaths at the surface between deeper feeding dives. The back rolls forward, the dorsal fin shows last, and the whale goes down for minutes at a time.',
    remarkable: [
      'The largest animal known to have ever lived, larger than any dinosaur.',
      'It feeds almost entirely on krill, gulping huge volumes of water and straining it through baleen plates; a single whale can eat several tonnes in a day.',
      'Its low-frequency calls are among the loudest sounds made by any animal and can travel hundreds of kilometres underwater.',
      'The mottling on each whale’s back is unique, so researchers can recognise individuals from photographs.',
    ],
    status: 'Endangered (IUCN)',
    size: { metres: 25, measure: 'long', label: 'about 25 m long; the largest reach 30 m' },
    stickies: [
      { tone: 'size', text: 'About 25 m: two city buses, nose to tail' },
      { tone: 'look', text: 'The tiny dorsal fin shows last, just before the dive' },
      { tone: 'diet', text: 'Krill, by the tonne' },
      { tone: 'fact', text: 'Its calls carry hundreds of kilometres' },
      { tone: 'status', text: 'Endangered' },
    ],
    fieldCard: {
      eats: 'Krill: tiny shrimp-like crustaceans, by the tonne',
      lives: 'Oceans worldwide, travelling between feeding and breeding waters',
      growsUp: 'Calves are about 7 m at birth; blue whales are thought to live 80 to 90 years',
      status: 'Endangered (IUCN)',
    },
  },
  {
    id: 'manta_ray',
    commonName: 'Manta ray',
    scientificName: 'Mobula',
    family: 'Devil rays · Mobulidae',
    encounter: { how: 'snorkeling' },
    recognize:
      'A huge, diamond-shaped ray with two head fins (cephalic lobes) either side of a wide, forward-facing mouth, and no stinging barb. Reef mantas stay near coasts and reefs; oceanic mantas are larger and roam offshore.',
    lifeStage:
      'Pups are born already well over a metre across and grow slowly for years before maturing. Without a person nearby for scale, age is hard to judge.',
    behaviour:
      'Unrolled head fins and an open mouth mean filter-feeding on plankton; hovering over one patch of reef usually means a cleaning station, where small wrasse pick off parasites.',
    remarkable: [
      'The spot pattern on its belly is unique to each manta and works like a fingerprint for identifying individuals.',
      'Mantas have one of the largest brains relative to body size of any fish.',
      'They reproduce slowly, usually one pup every few years.',
    ],
    size: { metres: 4.5, measure: 'across', label: 'up to about 5 m across' },
    stickies: [
      { tone: 'size', text: 'Up to about 5 m across' },
      { tone: 'look', text: 'Two head fins beside a wide mouth' },
      { tone: 'diet', text: 'Plankton, filtered from the water' },
      { tone: 'fact', text: 'Belly spots work like a fingerprint' },
      { tone: 'status', text: 'Reef mantas: Vulnerable' },
    ],
    fieldCard: {
      eats: 'Zooplankton, filtered from the water',
      lives: 'Warm seas; reef mantas stay close to reefs and islands, oceanic mantas roam offshore',
      growsUp: 'Reef mantas mature at 8 to 17 years and may breed only every four years or so',
      status: 'Reef manta: Vulnerable · oceanic manta: Endangered (IUCN)',
    },
  },
  {
    id: 'eagle_ray',
    commonName: 'Spotted eagle ray',
    scientificName: 'Aetobatus',
    family: 'Eagle rays · Aetobatidae',
    encounter: { how: 'snorkeling' },
    recognize:
      'A dark back scattered with white spots and rings, a pointed, duck-bill snout and a very long, thin tail.',
    lifeStage: 'Adults can reach about three metres across; smaller ones in shallow water are often young.',
    behaviour:
      'Eagle rays often fly through open water in pairs or small groups, and dig in the sand with their snout when feeding.',
    remarkable: [
      'They crush clams, snails and crabs with flat, plate-like teeth.',
      'Eagle rays sometimes leap clear of the water.',
      'Each spotted back is different, so individuals can be told apart.',
    ],
    size: { metres: 3, measure: 'across', label: 'up to about 3 m across' },
    stickies: [
      { tone: 'size', text: 'Up to about 3 m across' },
      { tone: 'look', text: 'White spots and a duck-bill snout' },
      { tone: 'diet', text: 'Clams and crabs, crushed with plate teeth' },
      { tone: 'fact', text: 'Sometimes leaps clear of the water' },
      { tone: 'status', text: 'Ocellated eagle rays: Endangered' },
    ],
    fieldCard: {
      eats: 'Clams, snails, crabs and shrimp dug from the sand',
      lives: 'Warm coastal seas, over reefs, sand and lagoons',
      growsUp: 'Pregnancy lasts over a year and produces only a few pups',
      status: 'Ocellated eagle ray: Endangered (IUCN, 2023)',
    },
  },
  {
    id: 'stingray',
    commonName: 'Stingray',
    scientificName: 'Dasyatidae',
    family: 'Whiptail stingrays',
    encounter: { how: 'snorkeling' },
    recognize:
      'A flat, round or diamond body that rests on or glides just over the sand, eyes on top, and a long tail with a defensive barb.',
    lifeStage: 'Size is the main clue; young rays stay in shallow, sheltered water.',
    behaviour:
      'Resting on the sand, often half buried, is normal. Rays that glide straight toward people are usually used to being fed at that spot.',
    remarkable: [
      'They find prey hidden in the sand with electroreceptors that sense the tiny electric fields of living animals.',
      'Openings behind the eyes (spiracles) let them breathe while lying on or under the sand.',
      'The barb is for defence, not attack: rays strike only when stepped on or pinned.',
    ],
    size: { metres: 1.5, measure: 'across', label: 'whiprays up to about 1.5–2 m across' },
    stickies: [
      { tone: 'size', text: 'Whiprays: about 1.5–2 m across' },
      { tone: 'look', text: 'Eyes on top, barb on the tail' },
      { tone: 'diet', text: 'Buried prey, found by its electric sense' },
      { tone: 'fact', text: 'Breathes through spiracles while buried' },
    ],
    fieldCard: {
      eats: 'Worms, crabs, clams and small fish hidden under the sand',
      lives: 'Warm, shallow sandy lagoons and flats',
      growsUp: 'Pups are born live and fully formed, ready to swim',
    },
  },
  {
    id: 'shark',
    commonName: 'Reef shark',
    scientificName: 'Carcharhinidae',
    family: 'Requiem sharks',
    encounter: { how: 'snorkeling' },
    recognize:
      'Check the fin tips: black on a blacktip reef shark, white on a whitetip. Sicklefin lemon sharks are larger and yellowish-brown.',
    lifeStage:
      'Blacktip reef sharks rarely pass about 1.6 metres. Small ones in very shallow water are usually juveniles; lagoons are their nurseries.',
    behaviour:
      'Slow cruising and circling is normal patrolling. Reef sharks are usually wary of swimmers and keep their distance.',
    remarkable: [
      'Sharks sense vibrations with their lateral line and electric fields with pores on the snout.',
      'They replace their teeth continuously, row after row, throughout their lives.',
    ],
    size: { metres: 1.6, measure: 'long', label: 'blacktip reef sharks up to about 1.6 m' },
    stickies: [
      { tone: 'size', text: 'Blacktip reef sharks: up to about 1.6 m' },
      { tone: 'look', text: 'Black or white fin tips name the species' },
      { tone: 'diet', text: 'Small reef fish' },
      { tone: 'fact', text: 'Replaces its teeth for life' },
      { tone: 'status', text: 'Blacktip reef sharks: Vulnerable' },
    ],
    fieldCard: {
      eats: 'Reef fish, plus squid, octopus and crabs',
      lives: 'Shallow coral reefs and lagoons; blacktips across the Indo-Pacific',
      growsUp: 'Usually two to four pups, born in shallow nursery lagoons',
      status: 'Blacktip reef shark: Vulnerable (IUCN)',
    },
  },
  {
    id: 'sea_turtle',
    commonName: 'Sea turtle',
    scientificName: 'Cheloniidae',
    family: 'Hard-shelled sea turtles',
    encounter: { how: 'snorkeling' },
    recognize:
      'Look at the beak: blunt and rounded for a green turtle, which grazes on algae and seagrass; narrow and pointed for a hawksbill, which eats sponges.',
    lifeStage:
      'Hatchlings spend their first years drifting in the open ocean, then settle on coastal feeding grounds as juveniles. Turtles take decades to mature; adults have shells around a metre long.',
    behaviour:
      'Grazing on the bottom, resting under ledges and rising to breathe are all normal; a resting turtle can stay down for a long time.',
    remarkable: [
      'Green turtles are named for the green colour of their fat, from their plant diet, not their shell.',
      'Females return to nest on the beaches where they hatched.',
      'International trade in every sea turtle species is banned.',
    ],
    size: { metres: 1, measure: 'shell', label: 'adult shell about 1 m long' },
    stickies: [
      { tone: 'size', text: 'Adult shell about 1 m' },
      { tone: 'look', text: 'Blunt beak: green · pointed: hawksbill' },
      { tone: 'diet', text: 'Green turtles graze algae and seagrass' },
      { tone: 'fact', text: 'Females nest on the beach where they hatched' },
      { tone: 'status', text: 'Green turtles: off the endangered list in 2025!' },
    ],
    fieldCard: {
      eats: 'Adult green turtles graze seagrass and algae',
      lives: 'Tropical and warm coasts worldwide; females nest on sandy beaches',
      growsUp: 'Decades to mature; hatchlings spend years drifting at sea first',
      status: 'Green turtle: Least Concern since 2025, after four decades as Endangered (IUCN)',
    },
  },
  {
    id: 'fish',
    commonName: 'Reef fish',
    scientificName: 'Actinopterygii',
    family: 'Needlefish, angelfish, schools',
    encounter: { how: 'snorkeling' },
    recognize:
      'Needlefish are long and silvery with beak-like jaws, hunting just under the surface; angelfish are deep-bodied with bright patterns.',
    lifeStage:
      'Some reef fish look nothing like their parents when young: many juvenile angelfish have their own colours and patterns.',
    behaviour:
      'A tight, turning school confuses predators; fish holding one spot on the reef are often guarding territory.',
    remarkable: [
      'Schooling fish keep their spacing with the lateral line, a row of pressure-sensing organs along each side.',
    ],
    stickies: [
      { tone: 'look', text: 'Needle-thin jaws at the surface: needlefish' },
      { tone: 'fact', text: 'Young angelfish wear different colours' },
    ],
  },
];

type MediaFile = { species: Record<string, MarineMedia[]>; photos?: Record<string, MarinePhoto[]> };

export function photosFor(id: string): MarinePhoto[] {
  return (marineMedia as MediaFile).photos?.[id] ?? [];
}

export function mediaFor(id: string): MarineMedia[] {
  const all = (marineMedia as MediaFile).species[id] ?? [];
  // The owner's starred best first, then his rating, then Klip's order.
  const score = (m: MarineMedia) => (m.best ? 100 : 0) + (m.stars ?? 0) * 10 - (m.rank ?? 9);
  return [...all].sort((a, b) => score(b) - score(a));
}

/** Species met but not yet filmed well enough to show: field notes only. */
export function notYetShown(): MarineSpecies[] {
  return marineSpecies.filter((species) => mediaFor(species.id).length === 0);
}

/** Every clip, species by species, best first: what the theatre steps through. */
export function playlist(): MarineReelItem[] {
  return encountered().flatMap((species) =>
    species.media.map((m) => ({ ...m, speciesId: species.id, speciesName: species.commonName, family: species.family })),
  );
}

/** The owner's best clip of each animal (his rating picks it), in the page's species order. */
export function bestOfEach(): MarineReelItem[] {
  return encountered().map((species) => ({
    ...species.media[0],
    speciesId: species.id,
    speciesName: species.commonName,
    family: species.family,
  }));
}

/** Species with footage, in the order above. */
export function encountered(): (MarineSpecies & { media: MarineMedia[]; photos: MarinePhoto[] })[] {
  return marineSpecies
    .map((species) => ({ ...species, media: mediaFor(species.id), photos: photosFor(species.id) }))
    .filter((species) => species.media.length > 0);
}
