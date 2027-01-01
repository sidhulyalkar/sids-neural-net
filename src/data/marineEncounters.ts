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
  /** Klip's id for the moment, when it came from a Klip showcase. */
  klipId?: string;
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

/** One island or town of a trip, by date, with coordinates for its Google Earth link. */
export type Leg = { id: string; name: string; from: string; to: string; lat: number; lon: number };
export type Trip = {
  id: string;
  place: string;
  short: string;
  from: string;
  to: string;
  /** The trip's islands or towns, in order. */
  legs: Leg[];
  /** The chapter's name in the journal. */
  region: string;
  /** Clips whose file date is wrong, placed on their island by Klip id (see marineTrips.json). */
  clipLegs: Record<string, string>;
};

/** One clip on the page, with the species it belongs to: the unit the reel and theatre play. */
export type MarineReelItem = MarineMedia & { speciesId: string; speciesName: string; family: string; moment: Moment };

/** What one clip shows: where and when, the checked behaviour and what it means. */
export type Moment = {
  trip?: Trip;
  /** The island or town it was filmed at. */
  leg?: Leg;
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
  /** Facts about the species where it was met, keyed by trip id. */
  local?: Record<string, string[]>;
  /** What a behaviour seen in a clip means for this animal, keyed by the behaviour. */
  moments?: Partial<Record<Behaviour, string>>;
  /** Shown only once Sid's own footage has it; never listed as met without a clip. */
  filmedOnly?: boolean;
  /** What the footage shows on one trip, keyed by trip id (overrides `seen` there). */
  seenIn?: Record<string, string>;
  /** A question each fact in `remarkable` answers, in the same order: the journal asks, the fact replies. */
  asks?: string[];
  /** Where the facts can be checked: species databases and conservation bodies. */
  sources?: { label: string; href: string }[];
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

export const marineSpecies: MarineSpecies[] = [
  {
    id: 'blue_whale',
    commonName: 'Blue whale',
    scientificName: 'Balaenoptera musculus',
    family: 'Rorqual · baleen whale',
    encounter: { how: 'from a boat', place: 'Los Cabos, Baja California Sur', when: 'December 2025' },
    asks: ['How big?', 'What does something that big eat?', 'Can you hear one?', 'Can you tell one from another?'],
    sources: [
      { label: 'NOAA Fisheries', href: 'https://www.fisheries.noaa.gov/species/blue-whale' },
      { label: 'GBIF', href: 'https://www.gbif.org/species/2440735' },
    ],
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
    id: 'humpback_whale',
    commonName: 'Humpback whale',
    scientificName: 'Megaptera novaeangliae',
    family: 'Rorqual · baleen whale',
    encounter: { how: 'from a boat', place: 'Los Cabos, Baja California Sur', when: 'December 2025' },
    seen: 'Humpbacks all around the boat on the same morning as the blue whale: bushy blows, a pair surfacing side by side, and a close pass of a dark back with its stubby dorsal fin.',
    recognize:
      'A dark back that arches high as it dives, with a small, stubby dorsal fin on a hump; very long white or two-tone pectoral fins; and a broad tail fluke, often lifted before a deep dive. Its blow is bushy rather than a tall column.',
    lifeStage:
      'Calves are born in warm winter waters at four to five metres long and stay close to their mothers for about a year. Adults reach 12 to 16 metres.',
    behaviour:
      'Off Los Cabos in winter, humpbacks are breeding and calving rather than feeding: mothers rest at the surface with calves, and groups of males follow a female, jostling for position.',
    remarkable: [
      'The black-and-white pattern under each tail fluke is unique, and researchers have catalogued thousands of individual humpbacks from photographs of their flukes.',
      'Males sing long, structured songs on the breeding grounds, and the whole population’s song changes from year to year.',
      'Some humpbacks feed by blowing curtains of bubbles to trap fish, then lunging up through the middle.',
      'Their migrations are among the longest of any mammal: thousands of kilometres between summer feeding grounds and winter breeding grounds.',
    ],
    status: 'Least Concern (IUCN)',
    fieldCard: {
      eats: 'Krill and small schooling fish, mostly in summer feeding grounds',
      lives: 'Oceans worldwide; North Pacific humpbacks feed off Alaska and California and winter off Mexico and Hawaiʻi',
      growsUp: 'Calves are 4 to 5 m at birth; humpbacks live at least 45 to 50 years',
      status: 'Least Concern (IUCN)',
    },
    moments: {
      surfacing_to_breathe:
        'A humpback breathes several times at the surface, its back arching higher with each roll, before a deeper dive that often shows the tail.',
      in_a_group_or_school:
        'Two humpbacks surfacing together in winter are often a mother and calf, or adults travelling side by side on the breeding grounds.',
    },
  },
  {
    id: 'manta_ray',
    commonName: 'Manta ray',
    scientificName: 'Mobula',
    family: 'Devil rays · Mobulidae',
    encounter: { how: 'snorkeling' },
    seen: 'A manta banks over the coral heads, then glides close enough to fill the frame, one wingtip curling, before sailing on ahead.',
    asks: ['How do you tell one manta from another?', 'How big is its brain?', 'Why are there so few?'],
    sources: [
      { label: 'Manta Trust', href: 'https://www.mantatrust.org/mobula-alfredi' },
      { label: 'FishBase', href: 'https://www.fishbase.se/summary/65179' },
    ],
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
    seen: 'Over sand and scattered coral, an eagle ray passes right beneath the camera, white spots and a long whip of a tail, then flaps away over a coral head.',
    asks: ['How does it eat shellfish?', 'Can it fly?', 'Can you tell one from another?'],
    sources: [
      { label: 'FishBase', href: 'https://www.fishbase.se/summary/12600' },
      { label: 'OBIS', href: 'https://obis.org/taxon/278243' },
    ],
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
    seen: 'Half above the surface: palms and a green peak over the lagoon. Half below: a stingray gliding low over pale sand.',
    asks: ['How does it find food buried in sand?', 'How does it breathe when buried?', 'Is the barb dangerous?'],
    sources: [
      { label: 'FishBase · pink whipray', href: 'https://www.fishbase.se/summary/12587' },
    ],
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
    seen: 'Two blacktips cross white sand in water only a few metres deep, every fin dipped in black, passing close under the camera.',
    asks: ['How shallow will it go?', 'How does it find prey it can’t see?', 'What happens when it loses a tooth?', 'How many pups?'],
    sources: [
      { label: 'FishBase', href: 'https://www.fishbase.se/summary/877' },
      { label: 'GBIF', href: 'https://www.gbif.org/species/2417981' },
    ],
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
    seen: 'Seen from above, a hawksbill settled among branching coral, its marbled amber shell almost lost in the reef.',
    asks: ['What does it eat?', 'Where did “tortoiseshell” come from?', 'Where does it nest?'],
    sources: [
      { label: 'NOAA Fisheries', href: 'https://www.fisheries.noaa.gov/species/hawksbill-turtle' },
      { label: 'OBIS', href: 'https://obis.org/taxon/137207' },
    ],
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
    seen: 'Sun rays slant through green water, and a small turtle paddles over boulders and rippled sand.',
    asks: ['Where do they nest?', 'Are they protected?'],
    sources: [
      { label: 'Sea turtles · Wikipedia', href: 'https://en.wikipedia.org/wiki/Sea_turtle' },
    ],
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
    seenIn: { 'los-cabos-2025': 'Yellow-and-black striped damselfish crowd a rock in rippled light, and a long silver fish slides through them.' },
    asks: ['How does a school turn all at once?'],
    sources: [
      { label: 'FishBase', href: 'https://www.fishbase.se' },
    ],
    recognize:
      'Needlefish are long and silvery with beak-like jaws, hunting just under the surface; angelfish are deep-bodied with bright patterns.',
    lifeStage:
      'Some reef fish look nothing like their parents when young: many juvenile angelfish have their own colours and patterns.',
    behaviour:
      'A tight, turning school confuses predators; fish holding one spot on the reef are often guarding territory.',
    remarkable: [
      'Schooling fish keep their spacing with the lateral line, a row of pressure-sensing organs along each side.',
    ],
    moments: {
      in_a_group_or_school:
        'A school turns as one because each fish feels its neighbours’ movements through its lateral line; the swirl makes it hard for a predator to pick out a target.',
      feeding: 'Many reef fish graze algae from rock and coral all day, keeping it from smothering the reef.',
    },
  },
  {
    id: 'octopus',
    commonName: 'Octopus',
    scientificName: 'Octopodidae',
    family: 'Octopuses · species unsure',
    encounter: { how: 'snorkeling' },
    sources: [
      { label: 'Octopus · Wikipedia', href: 'https://en.wikipedia.org/wiki/Octopus' },
    ],
    filmedOnly: true,
    recognize:
      'A soft, rounded body with eight arms lined with suckers, and skin that changes colour and texture in a moment. Often only an eye and a curl of arm show from a crack in the reef.',
    lifeStage:
      'Most reef octopuses live only one to two years. Females guard their eggs until they hatch and die soon after.',
    behaviour:
      'Flashing pale or dark, or raising bumps on the skin, is signalling or camouflage; jetting backwards in a puff of ink is escape. One tucked in a den with shells piled outside is at home.',
    remarkable: [
      'About two-thirds of its neurons are in its arms, which can taste and grip on their own.',
      'It has three hearts and blue, copper-based blood.',
      'It changes colour without seeing colour itself, using skin cells that expand and contract in a fraction of a second.',
    ],
    moments: {
      hunting: 'Hunting octopuses spread their arms over coral like a net and feel for crabs and shrimp hiding inside.',
      resting_on_bottom: 'Settled and matching the reef, it relies on camouflage; most predators swim past without seeing it.',
    },
  },
  {
    id: 'eel',
    commonName: 'Moray eel',
    scientificName: 'Muraenidae',
    family: 'Moray eels · species unsure',
    encounter: { how: 'snorkeling' },
    sources: [
      { label: 'Moray eel · Wikipedia', href: 'https://en.wikipedia.org/wiki/Moray_eel' },
    ],
    filmedOnly: true,
    recognize:
      'A long, scaleless body with no pectoral fins, usually seen as just a head pushed out of a hole in the reef, mouth opening and closing.',
    lifeStage: 'Morays grow slowly and many live for decades in the same patch of reef.',
    behaviour:
      'The opening and closing mouth is breathing, not a threat: it pumps water over the gills. Morays mostly hunt at night and rest in their holes by day.',
    remarkable: [
      'A second set of jaws in its throat shoots forward to grab prey and drag it down.',
      'Some morays hunt alongside groupers, flushing fish out of crevices the grouper cannot reach.',
    ],
    moments: {
      resting_on_bottom: 'Resting in its hole with only the head out is how a moray spends most of the day.',
      hunting: 'Hunting morays slide through the reef by smell, poking into cracks for fish and octopus.',
    },
  },
  {
    id: 'dolphin',
    commonName: 'Dolphin',
    scientificName: 'Delphinidae',
    family: 'Oceanic dolphins · species unsure',
    encounter: { how: 'snorkeling' },
    sources: [
      { label: 'Oceanic dolphin · Wikipedia', href: 'https://en.wikipedia.org/wiki/Oceanic_dolphin' },
    ],
    filmedOnly: true,
    recognize:
      'A curved dorsal fin, a beak and a blowhole on top of the head; spinner dolphins are slim with a long thin beak, bottlenose dolphins stockier with a short one.',
    lifeStage: 'Calves stay close to their mothers for years, swimming in the slipstream at her side.',
    behaviour:
      'Resting pods move slowly in a tight group, half asleep; fast, splashy swimming and leaps usually mean they are awake, travelling or feeding.',
    remarkable: [
      'Dolphins sleep with one half of the brain at a time, keeping the other half alert to breathe and watch for danger.',
      'They find food by echolocation, reading the echoes of their own clicks.',
    ],
    moments: {
      in_a_group_or_school: 'Dolphins travel in pods that coordinate their swimming and their breathing.',
      surfacing_to_breathe: 'Each breath is a quick exhale and inhale through the blowhole as the back rolls over.',
    },
  },
];

type MediaFile = { species: Record<string, MarineMedia[]>; photos?: Record<string, MarinePhoto[]> };

export const trips: Trip[] = marineTrips.trips.map(({ id, place, short, from, to, legs, region, clipLegs }) => ({
  id,
  place,
  short,
  from,
  to,
  legs,
  region,
  clipLegs: (clipLegs ?? {}) as Record<string, string>,
}));

/** The island or town a clip's date falls on. */
export function legFor(date?: string): Leg | undefined {
  if (!date) return undefined;
  return tripFor(date)?.legs.find((l) => date >= l.from && date <= l.to);
}

/** Whether a clip was placed on its island by hand because its file date is wrong. */
export function placed(m: { date?: string; klipId?: string }): boolean {
  const trip = tripFor(m.date);
  return !!(m.klipId && trip?.clipLegs[m.klipId]);
}

/** The island or town a clip was filmed at: placed by hand when its date is wrong, else by date. */
export function legOf(m: { date?: string; klipId?: string }): Leg | undefined {
  const trip = tripFor(m.date);
  const id = m.klipId ? trip?.clipLegs[m.klipId] : undefined;
  return id ? trip!.legs.find((l) => l.id === id) : legFor(m.date);
}

/** A Google Earth view of a place, from above at a height that frames an island or a bay. */
export function earthUrl(p: { lat: number; lon: number }, distance = 35000): string {
  return `https://earth.google.com/web/@${p.lat},${p.lon},0a,${distance}d,35y,0h,0t,0r`;
}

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
    leg: legOf(m),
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
  needlefish: 'needlefish',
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
  other_animal: 'another animal',
};

export function photosFor(id: string): MarinePhoto[] {
  return (marineMedia as MediaFile).photos?.[id] ?? [];
}

// Ticks that name an animal with its own section, and ticks that say "fish" outright.
const NAMED_TICKS = ['manta_ray', 'eagle_ray', 'stingray', 'shark', 'sea_turtle', 'octopus', 'dolphin', 'eel'];
const FISH_TICKS = ['fish_school', 'needlefish'];

/** Other named animals sharing the frame with this one. */
function othersInFrame(id: string, m: MarineMedia): number {
  const own = KLIP_ANIMAL[id] ?? id;
  return (m.ticks ?? []).filter((t) => t !== own && NAMED_TICKS.includes(t)).length;
}

/**
 * Whether a clip belongs in this animal's section. Klip files "another animal" under reef fish,
 * so a reef-fish clip that also shows a shark or a manta, with no fish ticked outright, is that
 * animal's clip, not a fish clip.
 */
function belongs(id: string, m: MarineMedia): boolean {
  if (id !== 'fish') return true;
  const ticks = m.ticks ?? [];
  return ticks.some((t) => FISH_TICKS.includes(t)) || !ticks.some((t) => NAMED_TICKS.includes(t));
}

export function mediaFor(id: string): MarineMedia[] {
  // Clips with a friend in them stay off the public page.
  const all = ((marineMedia as MediaFile).species[id] ?? []).filter(
    (m) => belongs(id, m) && !(m.ticks ?? []).includes('companion'),
  );
  // The owner's starred best first, then his rating; between equals, a clip of this animal
  // alone before one shared with another animal; then Klip's order.
  return [...all].sort(
    (a, b) =>
      Number(!!b.best) - Number(!!a.best) ||
      (b.stars ?? 0) - (a.stars ?? 0) ||
      othersInFrame(id, a) - othersInFrame(id, b) ||
      (a.rank ?? 9) - (b.rank ?? 9),
  );
}

/** Species met but not yet filmed well enough to show: field notes only. */
export function notYetShown(): MarineSpecies[] {
  return marineSpecies.filter((species) => !species.filmedOnly && mediaFor(species.id).length === 0);
}

/** One clip's key on the page: a clip showing two animals appears under each. */
export function clipKey(item: { speciesId: string; video: string }): string {
  return `${item.speciesId}|${item.video}`;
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

/** One animal at one island or town: a journal entry. */
export type JournalEntry = {
  species: MarineSpecies;
  trip: Trip;
  leg: Leg;
  /** The clips of the animal there, best first. */
  clips: MarineReelItem[];
  /** The day it first appears there; unknown when its clips were placed by hand. */
  date?: string;
  /** False when the animal already appeared earlier in the journal. */
  first: boolean;
  /** What the footage there shows. */
  seen?: string;
  /** Facts about the animal where it was met on this trip. */
  local: string[];
  /** The anchor on the page, and the key for its caption in marineJournal.ts. */
  anchor: string;
};

/** A trip: its islands or towns in order (some with no clips), each with its animals in the order first filmed. */
export type Chapter = { trip: Trip; legs: { leg: Leg; entries: JournalEntry[] }[]; entries: JournalEntry[] };

/** The journal: trips in order; in each, its islands or towns; in each, animals by the day first filmed. */
export function journal(): Chapter[] {
  const clips = playlist();
  const met = new Set<string>();
  const shownLocal = new Set<string>();
  return trips
    .map((trip) => {
      const legs = trip.legs
        .map((leg) => {
          const here = clips.filter((c) => legOf(c)?.id === leg.id);
          const entries = encountered()
            .map((species) => {
              const mine = here.filter((c) => c.speciesId === species.id);
              if (!mine.length) return undefined;
              const dated = mine.filter((c) => c.date && !placed(c)).map((c) => c.date!);
              return { species, mine, date: dated.sort()[0] as string | undefined };
            })
            .filter((e): e is NonNullable<typeof e> => !!e)
            .sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'))
            .map(({ species, mine, date }): JournalEntry => {
              const first = !met.has(species.id);
              met.add(species.id);
              const localKey = `${species.id}@${trip.id}`;
              const local = shownLocal.has(localKey) ? [] : (species.local?.[trip.id] ?? []);
              shownLocal.add(localKey);
              return {
                species,
                trip,
                leg,
                clips: mine,
                date,
                first,
                seen: species.seenIn?.[trip.id] ?? (first ? species.seen : undefined),
                local,
                anchor: first ? species.id : `${species.id}-${leg.id}`,
              };
            });
          return { leg, entries };
        });
      return { trip, legs, entries: legs.flatMap((l) => l.entries) };
    })
    .filter((c) => c.entries.length > 0);
}

/** Every clip in journal order: what the full-screen viewer steps through. */
export function journalClips(): MarineReelItem[] {
  return journal().flatMap((c) => c.entries.flatMap((e) => e.clips));
}

/**
 * The opening reel: the best clip of each animal across every trip, in the curated species order
 * above (the whale first), never the same clip twice. The journal below runs by date instead.
 */
export function bestOfEach(): MarineReelItem[] {
  const used = new Set<string>();
  const clips = playlist();
  return encountered().map((species) => {
    const mine = clips.filter((m) => m.speciesId === species.id); // best first
    const lead = mine.find((m) => !used.has(m.video)) ?? mine[0];
    used.add(lead.video);
    return lead;
  });
}

/** Species with footage, in the order above. */
export function encountered(): (MarineSpecies & { media: MarineMedia[]; photos: MarinePhoto[] })[] {
  return marineSpecies
    .map((species) => ({ ...species, media: mediaFor(species.id), photos: photosFor(species.id) }))
    .filter((species) => species.media.length > 0);
}
