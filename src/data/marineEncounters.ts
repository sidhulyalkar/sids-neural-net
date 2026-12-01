import marineMedia from './marineMedia.json';
import marineTrips from './marineTrips.json';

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
  /** What the owner ticked in review: what is really in the clip (fish_school, companion...). */
  ticks?: string[];
  /** A vision model's description of the clip that the owner checked and marked right. */
  seen?: SeenNote;
  /** The owner's own note on the clip, only if he chose to publish it. */
  note?: string;
};

export type Behaviour =
  | 'cruising'
  | 'feeding'
  | 'resting_on_bottom'
  | 'at_cleaning_station'
  | 'in_a_group_or_school'
  | 'approaching_the_camera'
  | 'following_or_circling'
  | 'moving_away'
  | 'hunting'
  | 'surfacing_to_breathe';

export type SeenNote = {
  behaviour?: Behaviour | 'unclear';
  behaviourNote?: string;
  count?: number;
  lifeStage?: 'juvenile' | 'subadult' | 'adult' | 'unclear';
  description?: string;
  model: string;
  checkedBy: 'owner';
};

export type Trip = { id: string; place: string; short: string; from: string; to: string };

/** One clip on the page, with the species it belongs to: the unit the reel and theatre play. */
export type MarineReelItem = MarineMedia & { speciesId: string; speciesName: string; family: string; moment: Moment };

/** What one clip shows: where and when, the checked behaviour and what it means. */
export type Moment = {
  trip?: Trip;
  behaviour?: string;
  meaning?: string;
  count?: number;
  stage?: string;
  alsoThere: string[];
};

export type MarineSpecies = {
  id: string;
  commonName: string;
  /** Genus or family unless the species in the footage is certain. */
  scientificName: string;
  family: string;
  /** How it was met; the place comes from the clips' dates (see marineTrips.json) unless set. */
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
  /** Facts about the species where it was met, keyed by trip id. */
  local?: Record<string, string[]>;
  /** What a behaviour seen in a clip means for this animal, keyed by the behaviour. */
  moments?: Partial<Record<Behaviour, string>>;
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
    seen: 'A blue whale surfacing off the Los Cabos coast: a tall blow, then a long, slow roll of mottled blue-grey back before the small dorsal fin appears and it slips under.',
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
    moments: {
      surfacing_to_breathe:
        'Between dives a blue whale takes a run of breaths at the surface; each blow can rise nine metres, and the back keeps rolling for seconds before the small dorsal fin finally shows.',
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
    local: {
      'french-polynesia-2024': [
        'Bora Bora’s lagoon mantas are reef mantas, Mobula alfredi: researchers have identified more than 130 individuals there by their belly spots, many returning to the same cleaning stations day after day.',
        'Pregnant reef mantas are seen in the lagoon more often late in pregnancy, which suggests it is an important, sheltered place for them to breed.',
      ],
    },
    moments: {
      at_cleaning_station:
        'At a cleaning station a manta hovers almost still while small wrasse pick parasites and dead skin from its body and gills. It is why a patient snorkeler can watch one animal for minutes.',
      feeding:
        'Feeding mantas unroll their head fins into a funnel and swim with the mouth wide open, straining plankton from the water.',
      cruising: 'Cruising, a manta keeps its head fins rolled into neat spirals and its mouth closed.',
      in_a_group_or_school:
        'Mantas gather at the same cleaning stations, and a line of them nose to tail is often a courtship train: one female followed by several males.',
      approaching_the_camera:
        'Mantas are curious and will turn toward a swimmer who keeps still; the rule is to let the manta choose the distance.',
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
    local: {
      'french-polynesia-2024': [
        'DNA barcoding has shown that French Polynesia’s eagle rays are ocellated eagle rays, Aetobatus ocellatus: until recently they were lumped in with the Atlantic’s spotted eagle ray.',
      ],
    },
    moments: {
      cruising: 'An eagle ray “flies” with slow beats of its wing-like fins, the long thin tail trailing far behind.',
      feeding:
        'Feeding eagle rays dig into the sand with their snout, then crack clams and snails with flat, plate-like teeth.',
      in_a_group_or_school: 'Eagle rays often travel in pairs or small groups, sometimes in neat formation.',
      moving_away: 'A couple of wing-beats and an eagle ray is gone: they are among the fastest rays on the reef.',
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
    local: {
      'french-polynesia-2024': [
        'Mo’orea’s lagoon is known for pink whiprays, Pateobatis fai; “fai” is the word for stingray in Tahitian.',
        'A study on Mo’orea found whiprays at a busy feeding site carried more scars than those at a quieter one: a reminder to watch rather than touch.',
      ],
    },
    moments: {
      resting_on_bottom:
        'Lying on the sand, a stingray breathes through spiracles, two openings behind the eyes, so it can stay half buried for a long time.',
      approaching_the_camera: 'Rays that glide straight at swimmers are usually used to being fed at that spot.',
      feeding:
        'Feeding rays find buried worms and crabs by the tiny electric fields they give off, then dig them out by flapping sand away.',
      cruising: 'Gliding just over the sand, the edges of the disc ripple in waves that push it forward.',
    },
  },
  {
    id: 'shark',
    commonName: 'Blacktip reef shark',
    scientificName: 'Carcharhinus melanopterus',
    family: 'Requiem sharks · Carcharhinidae',
    encounter: { how: 'snorkeling' },
    recognize:
      'Every fin is dipped in black, sharpest on the first dorsal fin, with a pale band just below it, a short rounded snout and a light grey-brown back. It is the shark most often seen cruising the shallows of Indo-Pacific lagoons.',
    lifeStage:
      'Pups are born about half a metre long in shallow nursery waters, and mature at around a metre. Most adults are 1.2 to 1.6 metres; the largest reach about 2 metres.',
    behaviour:
      'Slow patrolling along the reef edge is normal; blacktips are timid with swimmers and usually swing past for a look, then move off. In very shallow water they sometimes hunt together, herding small fish.',
    remarkable: [
      'It can hunt in water barely deep enough to cover its back, with the dorsal fin cutting the surface.',
      'Sharks sense the pressure waves of moving fish with the lateral line along each side, and the faint electric fields of hidden prey through pores on the snout.',
      'Teeth are replaced continuously, row after row, throughout its life.',
      'Females carry their pups for eight to sixteen months, depending on water temperature, and give birth to two to four.',
    ],
    status: 'Vulnerable (IUCN)',
    size: { metres: 1.6, measure: 'long', label: 'most adults 1.2–1.6 m; up to about 2 m' },
    stickies: [
      { tone: 'size', text: 'Most adults 1.2–1.6 m long' },
      { tone: 'look', text: 'Every fin tip dipped in black' },
      { tone: 'diet', text: 'Small reef fish, squid and crabs' },
      { tone: 'fact', text: 'Hunts in water barely covering its back' },
      { tone: 'status', text: 'Vulnerable worldwide' },
    ],
    fieldCard: {
      eats: 'Small reef fish, plus squid, octopus and crabs',
      lives: 'Shallow reefs and lagoons across the tropical Indo-Pacific',
      growsUp: 'Two to four pups, born about 0.5 m long in shallow nurseries',
      status: 'Vulnerable (IUCN)',
    },
    local: {
      'french-polynesia-2024': [
        'French Polynesia made its whole ocean a sanctuary for sharks and rays in 2006, and in 2012 extended the ban on shark fishing to every species: one of the largest shark sanctuaries in the world.',
      ],
    },
    moments: {
      cruising:
        'Cruising slowly along the reef is a blacktip patrolling its home range; many stay around the same stretch of lagoon for years.',
      following_or_circling:
        'A pass or a loose circle is curiosity: blacktips are naturally timid with swimmers, take a look, and drift away.',
      in_a_group_or_school:
        'Blacktips often patrol the shallows in loose groups, especially young ones in nursery lagoons.',
      hunting: 'In the shallows blacktips sometimes work together, herding small fish against the reef or the beach.',
      approaching_the_camera:
        'Coming close is usually a quick inspection: the shark reads you with its lateral line and electric sense, then moves on.',
    },
  },
  {
    id: 'hawksbill_turtle',
    commonName: 'Hawksbill turtle',
    scientificName: 'Eretmochelys imbricata',
    family: 'Sea turtles · Cheloniidae',
    encounter: { how: 'snorkeling' },
    recognize:
      'A narrow, pointed beak like a hawk’s, overlapping shell plates with a jagged back edge, and a shell marbled amber, brown and black. Two claws on each front flipper.',
    lifeStage:
      'Young hawksbills have a heart-shaped shell that lengthens as they grow. Hatchlings spend their first years drifting in the open ocean before settling on a reef; they take decades to mature, and adult shells are rarely more than a metre long.',
    behaviour:
      'Hawksbills work slowly along the reef, poking their beak into cracks for sponges, resting under ledges, and swimming up for a breath every so often.',
    remarkable: [
      'It is the only sea turtle that lives mainly on sponges, which are packed with toxins and tiny glassy spikes. By eating them it stops sponges from smothering coral.',
      'Its shell was the “tortoiseshell” of combs and jewellery; hunting for it nearly drove the species to extinction, and international trade is now banned.',
      'Females swim back to nest on the beaches where they hatched, decades later.',
    ],
    status: 'Critically Endangered (IUCN)',
    size: { metres: 0.9, measure: 'shell', label: 'adult shell up to about 1 m' },
    stickies: [
      { tone: 'size', text: 'Shell up to about 1 m' },
      { tone: 'look', text: 'Pointed beak · jagged shell edge' },
      { tone: 'diet', text: 'Sponges! Spiky, toxic, delicious' },
      { tone: 'fact', text: 'Its shell was “tortoiseshell”' },
      { tone: 'status', text: 'Critically endangered' },
    ],
    fieldCard: {
      eats: 'Mostly sponges, plus soft corals, anemones and jellyfish',
      lives: 'Tropical coral reefs worldwide; nests on quiet sandy beaches',
      growsUp: 'Decades to mature; the shell turns from heart-shaped to long',
      status: 'Critically Endangered (IUCN)',
    },
    moments: {
      feeding:
        'Feeding means reaching into cracks in the reef with that narrow beak, usually for sponges that almost nothing else can eat.',
      resting_on_bottom:
        'A resting turtle wedges under a ledge and slows down; it can stay down for a long time between breaths.',
      surfacing_to_breathe: 'A breath takes only a few seconds at the surface before it heads back down to the reef.',
      cruising: 'Swimming, a turtle does almost all the work with its long front flippers; the back ones steer.',
    },
  },
  {
    id: 'sea_turtle',
    commonName: 'Sea turtle',
    scientificName: 'Cheloniidae',
    family: 'Sea turtles · species unsure',
    encounter: { how: 'snorkeling' },
    recognize:
      'I could not tell which species this one was. The clues are the beak (blunt and rounded on a green turtle, pointed on a hawksbill), the shell plates (overlapping and jagged only on a hawksbill), and the number of scales between the eyes.',
    lifeStage:
      'Sea turtles take decades to mature. Hatchlings drift in the open ocean for years before settling along coasts to feed.',
    behaviour:
      'Grazing, resting on the bottom and rising to breathe are all normal; a resting turtle can stay down for a long time.',
    remarkable: [
      'Females return to nest on the beaches where they hatched.',
      'International trade in every sea turtle species is banned.',
    ],
    size: { metres: 1, measure: 'shell', label: 'adult shell about 1 m' },
    stickies: [
      { tone: 'look', text: 'Beak and shell plates name the species' },
      { tone: 'fact', text: 'Nests on the beach where it hatched' },
    ],
    moments: {
      surfacing_to_breathe: 'A breath takes only a few seconds at the surface before it heads back down.',
      resting_on_bottom: 'Resting turtles slow their hearts and can stay down for a long time between breaths.',
      feeding: 'Each species has its own menu: green turtles graze seagrass and algae, hawksbills eat sponges.',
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
    moments: {
      in_a_group_or_school:
        'A school turns as one because each fish feels its neighbours’ movements through its lateral line; the swirl makes it hard for a predator to pick out a target.',
      feeding: 'Many reef fish graze algae from rock and coral all day, keeping it from smothering the reef.',
    },
  },
  {
    id: 'dolphin',
    commonName: 'Dolphins',
    scientificName: 'Odontoceti',
    family: 'Toothed whales',
    encounter: { how: 'snorkeling' },
    recognize: 'A streamlined body, dorsal fin and surfacing to breathe.',
    lifeStage: 'Exact species and age are not determined from a category label.',
    behaviour: 'Watch surfacing intervals and group movement without inferring intent.',
    remarkable: ['Dolphins use sound for communication and many use echolocation.'],
  },
  {
    id: 'octopus',
    commonName: 'Octopus',
    scientificName: 'Octopoda',
    family: 'Cephalopods',
    encounter: { how: 'snorkeling' },
    recognize: 'Eight arms and a flexible body.',
    lifeStage: 'Age and species require more evidence than a general sighting.',
    behaviour: 'Look for changes in posture, texture and colour.',
    remarkable: ['Many octopuses can rapidly change their appearance.'],
  },
  {
    id: 'eel',
    commonName: 'Eels',
    scientificName: 'Anguilliformes',
    family: 'Eel group',
    encounter: { how: 'snorkeling' },
    recognize: 'An elongated body; look for continuous fin movement.',
    lifeStage: 'Species and age are unconfirmed.',
    behaviour: 'Observe whether the animal is sheltered or swimming freely.',
    remarkable: ['Many eels use narrow crevices as shelter.'],
  },
  {
    id: 'needlefish',
    commonName: 'Needlefish',
    scientificName: 'Belonidae',
    family: 'Needlefish family',
    encounter: { how: 'snorkeling' },
    recognize: 'A long slender body and elongated jaws.',
    lifeStage: 'Species and age are unconfirmed.',
    behaviour: 'Observe movement relative to the water surface.',
    remarkable: ['Many needlefish feed near the surface.'],
  },
  {
    id: 'other_animal',
    commonName: 'Unidentified marine animals',
    scientificName: 'Unresolved',
    family: 'Identification pending',
    encounter: { how: 'snorkeling' },
    recognize: 'Use the footage to inspect distinguishing features.',
    lifeStage: 'No life stage is asserted.',
    behaviour: 'Describe only visible movement and context.',
    remarkable: ['An unresolved identification is worth preserving without inventing a name.'],
  },
];

type MediaFile = { species: Record<string, MarineMedia[]>; photos?: Record<string, MarinePhoto[]> };

export const trips: Trip[] = marineTrips.trips.map(({ id, place, short, from, to }) => ({
  id,
  place,
  short,
  from,
  to,
}));

/** The trip a clip's date falls in, if any. */
export function tripFor(date?: string): Trip | undefined {
  if (!date) return undefined;
  return trips.find((t) => date >= t.from && date <= t.to);
}

/** Where a species was met: its own place if set, otherwise the trips its clips were filmed on. */
export function placesOf(species: MarineSpecies, media: MarineMedia[]): string[] {
  if (species.encounter.place) return [species.encounter.place];
  return [...new Set(media.map((m) => tripFor(m.date)?.place).filter((p): p is string => !!p))];
}

/** Facts about the species where it was met, for the trips its clips come from. */
export function localFacts(species: MarineSpecies, media: MarineMedia[]): { trip: Trip; facts: string[] }[] {
  const seen = new Set(media.map((m) => tripFor(m.date)?.id));
  return trips
    .filter((t) => seen.has(t.id) && species.local?.[t.id]?.length)
    .map((t) => ({ trip: t, facts: species.local![t.id] }));
}

const BEHAVIOUR_WORDS: Record<Behaviour, string> = {
  cruising: 'cruising',
  feeding: 'feeding',
  resting_on_bottom: 'resting on the bottom',
  at_cleaning_station: 'at a cleaning station',
  in_a_group_or_school: 'in a group',
  approaching_the_camera: 'coming toward the camera',
  following_or_circling: 'following or circling',
  moving_away: 'moving away',
  hunting: 'hunting',
  surfacing_to_breathe: 'surfacing to breathe',
};

/** What a clip shows, for its card: the checked behaviour and what it means for this animal. */
export function momentOf(species: MarineSpecies, m: MarineMedia): Moment {
  const b = m.seen?.behaviour && m.seen.behaviour !== 'unclear' ? m.seen.behaviour : undefined;
  return {
    trip: tripFor(m.date),
    behaviour: b ? BEHAVIOUR_WORDS[b] : undefined,
    meaning: b ? species.moments?.[b] : undefined,
    count: m.seen?.count && m.seen.count > 1 ? m.seen.count : undefined,
    stage: m.seen?.lifeStage && m.seen.lifeStage !== 'unclear' ? m.seen.lifeStage : undefined,
    alsoThere: (m.ticks ?? [])
      .filter((t) => t !== (KLIP_ANIMAL[species.id] ?? species.id))
      .map((t) => TICK_WORDS[t])
      .filter((t): t is string => !!t),
  };
}

// The owner's review ticks worth showing on a card (the animal itself is the card's title).
const KLIP_ANIMAL: Record<string, string> = { hawksbill_turtle: 'sea_turtle' };
const TICK_WORDS: Record<string, string> = {
  manta_ray: 'a manta ray',
  eagle_ray: 'an eagle ray',
  stingray: 'a stingray',
  shark: 'a reef shark',
  sea_turtle: 'a turtle',
  fish_school: 'a school of fish',
  companion: 'with a friend',
  reef_or_scenery: 'the reef itself',
  octopus: 'an octopus',
  dolphin: 'dolphins',
  eel: 'an eel',
  needlefish: 'a needlefish',
  other_animal: 'another animal',
};

export function photosFor(id: string): MarinePhoto[] {
  return (marineMedia as MediaFile).photos?.[id] ?? [];
}

export function mediaFor(id: string): MarineMedia[] {
  const all = (marineMedia as MediaFile).species[id] ?? [];
  // The owner's starred best first, then his rating, then Klip's order.
  return [...all].sort((a, b) => Number(!!b.best) - Number(!!a.best)
    || (b.stars ?? 0) - (a.stars ?? 0) || (a.rank ?? 0) - (b.rank ?? 0));
}

/** Species met but not yet filmed well enough to show: field notes only. */
export function notYetShown(): MarineSpecies[] {
  return marineSpecies.filter((species) => !['dolphin', 'octopus', 'eel', 'needlefish', 'other_animal'].includes(species.id)
    && mediaFor(species.id).length === 0);
}

/** Every clip, species by species, best first: what the theatre steps through. */
export function playlist(): MarineReelItem[] {
  return encountered().flatMap((species) =>
    species.media.map((m) => ({
      ...m,
      speciesId: species.id,
      speciesName: species.commonName,
      family: species.family,
      moment: momentOf(species, m),
    })),
  );
}

/** The owner's best clip of each animal (his rating picks it), in the page's species order. */
export function bestOfEach(): MarineReelItem[] {
  return encountered().map((species) => ({
    ...species.media[0],
    speciesId: species.id,
    speciesName: species.commonName,
    family: species.family,
    moment: momentOf(species, species.media[0]),
  }));
}

/** Species with footage, in the order above. */
export function encountered(): (MarineSpecies & { media: MarineMedia[]; photos: MarinePhoto[] })[] {
  return marineSpecies
    .map((species) => ({ ...species, media: mediaFor(species.id), photos: photosFor(species.id) }))
    .filter((species) => species.media.length > 0);
}
