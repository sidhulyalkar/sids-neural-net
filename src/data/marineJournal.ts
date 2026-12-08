/**
 * The words of the marine journal, in Sid's voice: the caption under each entry's clip (like a
 * post), the story it opens into, notes about each island, and interludes between entries.
 *
 * Drafted from the footage, the dates and what Sid has said about each trip; edit freely. Every
 * claim of fact should stay checkable from `sources`. Entries are keyed by their anchor on the
 * page: the species id the first time an animal appears (`shark`), then `species-leg`
 * (`shark-bora-bora`). See journal() in marineEncounters.ts.
 */

export type Source = { label: string; href: string };

export type Caption = {
  /** One or two lines, the way it would be posted. */
  caption: string;
  /** What the caption opens into: the moment, then why it is interesting. */
  story?: string[];
  sources?: Source[];
};

export type Note = { title: string; body: string[]; sources?: Source[] };

export const captions: Record<string, Caption> = {
  stingray: {
    caption:
      'Mo’orea’s lagoon, half above the water and half below: palms and those jagged peaks up top, a stingray gliding low over the sand underneath.',
    story: [
      'The lagoon was calm and shallow enough to hold the camera half under the surface and get both worlds in one shot.',
      'The rays here are mostly pink whiprays. They spend their days on the sand, and they hunt in it without seeing anything: the tiny electric fields of buried worms and crabs give them away.',
    ],
  },
  shark: {
    caption:
      'We paddled kayaks out across Mo’orea’s lagoon to a sandbar, slid off into the water, and the blacktips and pink whiprays came straight to us.',
    story: [
      'Getting there was half the fun: no boat and no guide, just paddling until the water turned that pale turquoise that means the sand has come up close to the surface.',
      'That sandbar isn’t rock, it’s sand, and most of it started life as reef. Parrotfish scrape algae off coral, grind the coral skeleton up with a second set of teeth in their throats, and poop it out as fine white sand: a big one can make up to a ton a year. Waves and currents sweep it into the calm lagoon behind the reef, where it piles up into banks like this one.',
      'Why the crowd? Rays love sand: it’s where their food hides. The rays at this spot also learned long ago that people mean food. Hand-feeding started as a tourist draw and is now officially banned, though not everyone sticks to that. The blacktips stay curious, circling the edge of the group for a look.',
    ],
    sources: [
      { label: 'Parrotfish and sand · Natural History Museum', href: 'https://www.nhm.ac.uk/discover/parrotfish-and-sand.html' },
      { label: 'Parrotfish: from snack to sand · UT Marine Science', href: 'https://utmsi.utexas.edu/science-and-the-sea/print-article/from-snack-to-sand/' },
      { label: 'Sharks sandbank, Mo’orea · Snorkeling Report', href: 'https://snorkeling-report.com/spot/snorkeling-sharks-sandbank-moorea/' },
      { label: 'Swimming with sharks and whiprays · NZ Herald', href: 'https://nzherald.co.nz/travel/french-polynesia-swimming-with-sharks-and-whiprays/5W2V36JICWY3TZXSYCE26WVQBQ' },
    ],
  },
  hawksbill_turtle: {
    caption:
      'A hawksbill tucked into the coral off Mo’orea, its shell almost the same colours as the reef.',
    story: [
      'From above it nearly disappears into the coral. That marbled amber shell is the same “tortoiseshell” people used to carve into combs and jewellery, which is a big part of why hawksbills are now critically endangered.',
      'They are picky eaters in the best way: mostly sponges, which almost nothing else can stomach, and by eating them they keep sponges from smothering the coral.',
    ],
  },
  eagle_ray: {
    caption: 'An eagle ray flew right under me: white polka dots, a long whip of a tail, and then gone in a couple of wing-beats.',
    story: [
      'Eagle rays “fly” rather than swim, flapping their wide pectoral fins like wings, and they are fast. This one dropped down over a coral head and kept going.',
      'They crunch clams and snails with flat, plate-like teeth, which also makes them one of the animals pearl farmers protect their oysters from, along with triggerfish and turtles. More on pearls below.',
    ],
    sources: [
      { label: 'Eco-friendly pearl farming · National Geographic', href: 'https://www.nationalgeographic.com/science/article/130811-eco-friendly-pearl-farming-kamoka-polynesia-oysters-environment' },
    ],
  },
  fish: {
    caption: 'No headliner in this one, just a slow drift over the Bora Bora reef and everyone who lives there.',
    story: [
      'Every reef clip is full of fish I never get a name for. Most of them are doing jobs: grazers keep algae off the coral, and the parrotfish are busy turning it into the next sandbar. The ones I could name are in the reef moments below.',
    ],
  },
  manta_ray: {
    caption: 'A manta banking over the coral heads in Bora Bora, then gliding so close it filled the whole frame.',
    story: [
      'Bora Bora’s lagoon mantas are reef mantas, and the locals know many of them personally: each one’s belly is spotted like a fingerprint, and researchers have catalogued more than 130 individuals here.',
      'They come back to the same cleaning stations day after day, hovering while small wrasse pick them clean. That habit is why you can find them at all.',
    ],
  },
  'shark-bora-bora': {
    caption:
      'Sandbar number two, and this time with a guide: out across Bora Bora’s lagoon by boat, and blacktips crossing the white sand under us.',
    story: [
      'Same species as the Mo’orea sandbar, different scale. Bora Bora’s lagoon is so much wider that the sandbars feel like open country: miles of pale sand in a few metres of water, with the reef crest breaking far off.',
      'Every fin is dipped in black, which is how you tell them apart from the grey reef sharks further out. They’re timid with swimmers: a look, a slow pass, and they move on.',
    ],
  },
  blue_whale: {
    caption:
      'A year later and on the other side of the Pacific: a blue whale surfacing off Los Cabos, with the hotels on the hills for scale.',
    story: [
      'All you get from a boat is a tall blow and then a long, slow roll of mottled blue-grey back, which keeps going for so long you forget you are only seeing a fraction of the animal. The tiny dorsal fin shows up last, right before it slips under.',
    ],
  },
  sea_turtle: {
    caption: 'A turtle paddling over rocks and sand on 23 December. I still haven’t worked out which species it is.',
    story: [
      'Telling sea turtles apart is all in the details: the beak (blunt on a green turtle, pointed on a hawksbill), whether the shell plates overlap, and the scales between the eyes. From above, in this light, I can’t tell.',
    ],
  },
  'fish-los-cabos': {
    caption: 'Christmas Eve in Cabo: a crowd of striped damselfish around a rock, and one long silver fish cutting through them.',
    story: [
      'Those stripes make them Panamic sergeant majors, a damselfish; the long silver one is a cornetfish (more on it below). Los Cabos sits right where the Gulf of California meets the open Pacific, so the fish are a mix of both.',
    ],
  },
};

/** Notes about each island or town, shown under its name; keyed by leg id (marineTrips.json). */
export const legNotes: Record<string, Note> = {
  moorea: {
    title: 'How Mo’orea got its shape',
    body: [
      'Mo’orea is the top of an old shield volcano. The jagged peaks I kept staring at from the water are what is left of the rim around its caldera, which opens to the north, and the two bays on that side, Cook’s and Opunohu, cut deep into it.',
      'It sits on a volcanic conveyor belt. The Pacific Plate creeps northwest over a fixed hotspot, so the Society Islands get older the further northwest you go: Tahiti’s volcanoes are about a million years old, Bora Bora’s three to four million, and Maupiti’s about four and a half.',
      'Darwin worked out how coral islands evolve partly from this exact view. In 1835 he climbed the slopes of Tahiti, looked across at Mo’orea ringed by its reef, and his sinking-island theory came into focus. Mo’orea is still young enough that its lagoon is narrow, with only a handful of motu.',
    ],
    sources: [
      { label: 'Society hotspot · Wikipedia', href: 'https://en.wikipedia.org/wiki/Society_hotspot' },
      { label: 'Fringing reef to barrier reef on Tahiti · Scientific Reports', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4028904' },
      { label: 'Ages of the Society Islands volcanoes · IRD', href: 'https://horizon.documentation.ird.fr/exl-doc/pleins_textes/pleins_textes_6/b_fdi_39-40/43443.pdf' },
    ],
  },
  tahiti: {
    title: 'Tahiti, on the way out',
    body: [
      'We spent our last afternoon on Tahiti itself: the pearl museum in Papeete, a waterfall up a green valley, the lighthouse at Point Venus and a black-sand beach.',
      'The sand there is black because it is ground-up volcanic rock rather than coral. Tahiti is the youngest of the islands we visited, its volcanoes under a million years old, with a lagoon that is still narrow, so there is far less reef to make white sand than in Bora Bora.',
    ],
    sources: [
      { label: 'Ages of the Society Islands volcanoes · IRD', href: 'https://horizon.documentation.ird.fr/exl-doc/pleins_textes/pleins_textes_6/b_fdi_39-40/43443.pdf' },
      { label: 'Motu on French Polynesia’s atolls · ORSTOM', href: 'https://core.ac.uk/download/39868868.pdf' },
    ],
  },
  'bora-bora': {
    title: 'Bora Bora: the same story, a few million years on',
    body: [
      'Bora Bora’s volcano was active more than three million years ago. Since then it has sunk and worn away until only its hard core is left standing: Otemanu, 727 metres.',
      'As the island sinks, the reef keeps growing up toward the light, so the gap between them widens into that famous turquoise lagoon. Darwin used Bora Bora as his model of a barrier reef.',
      'The ring of little islands on the reef are motu: piles of coral rubble and sand thrown up by storm swells, sorted coarse on the ocean side to fine on the lagoon side, and mostly built in the last few thousand years.',
      'Keep the story going and the peaks disappear entirely. An atoll is just the ring of reef and motu around a lagoon, with no island left in the middle. Bora Bora’s neighbour Tupai is already there: dig under its reef and you hit volcanic basalt about 3.7 million years old.',
    ],
    sources: [
      { label: 'Bora Bora · Wikipedia', href: 'https://en.wikipedia.org/wiki/Bora_Bora' },
      { label: 'Revising Darwin’s sinking-island theory · MIT News', href: 'https://news.mit.edu/2013/revising-darwins-sinking-island-theory-0513' },
      { label: 'Motu on French Polynesia’s atolls · ORSTOM', href: 'https://core.ac.uk/download/39868868.pdf' },
      { label: 'Ages of the Society Islands volcanoes · IRD', href: 'https://horizon.documentation.ird.fr/exl-doc/pleins_textes/pleins_textes_6/b_fdi_39-40/43443.pdf' },
    ],
  },
};

/** A photo in an adventure. Captured from Sid's own photos, without location metadata. */
export type Photo = { src: string; alt: string; width: number; height: number; caption?: string };

/**
 * Something we did on an island besides the reef: a hike, a meal, a museum. Shown under the
 * island after its animals, in this order. `kind` sets the small label above it.
 */
export type Adventure = Note & {
  id: string;
  kind: 'on land' | 'food' | 'learned';
  caption: string;
  photos?: Photo[];
};

export const adventures: Record<string, Adventure[]> = {
  papeete: [
    {
      id: 'papeete-market',
      kind: 'food',
      title: 'Breakfast at the Papeete market',
      caption:
        'First morning, before the ferry to Mo’orea: breakfast at the market in Papeete. A crêpe off the griddle and a walk past piles of sweet potatoes, tomatoes and big yellow citrus.',
      photos: [
        { src: '/marine/food/crepe.webp', alt: 'A folded, golden crêpe on a paper plate at a market food stall', width: 1100, height: 766, caption: 'A market crêpe, the French half of Tahitian food.' },
        { src: '/marine/food/market.webp', alt: 'A market stall of tomatoes, big yellow citrus and purple sweet potatoes under a hand-written “patate douce” sign', width: 1100, height: 527, caption: '“Patate douce”: sweet potatoes, priced in Pacific francs.' },
      ],
      body: [
        'Le Marché fills a whole city block in the middle of Papeete, a couple of minutes’ walk from the ferry terminal, which makes it the natural first stop on the way to Mo’orea. Downstairs is produce, fish and flowers; snack stalls serve simple plates, and it is busiest on Sunday mornings, when it opens before dawn and families shop for their Sunday ma’a Tahiti.',
      ],
      sources: [
        { label: 'A visit to Papeete market · Tahiti Tourisme', href: 'https://www.tahititourisme.com/a-visit-to-papeete-market/' },
        { label: 'Papeete Market · Wikipedia', href: 'https://en.wikipedia.org/wiki/Papeete_Market' },
      ],
    },
  ],
  moorea: [
    {
      id: 'three-coconuts-pass',
      kind: 'on land',
      title: 'The swing, and Three Coconuts Pass',
      caption:
        'Up from the Belvédère lookout into the old crater: a rope swing hanging off a pine over the whole Opunohu valley, then on up the trail to Three Coconuts Pass.',
      photos: [
        { src: '/marine/moorea/swing.webp', alt: 'Sid on a rope swing hanging from a tall pine, green valley and peaks behind him', width: 825, height: 1100, caption: 'The swing at the Three Pines pass.' },
        { src: '/marine/moorea/rotui-from-belvedere.webp', alt: 'Mount Rotui, a steep green peak, rising between Mo’orea’s two bays under a blue sky', width: 1100, height: 789, caption: 'Rotui, standing alone between the two bays.' },
      ],
      body: [
        'Both trails start at the Belvédère, a lookout in the middle of what used to be Mo’orea’s volcano, where you can see down both Cook’s Bay and Opunohu Bay at once. The short one goes to the Three Pines pass, where someone hung the swing; the longer one climbs through forest to Three Coconuts Pass, Mo’orea’s most popular hike.',
        'The pass is named for three coconut palms planted there about a century ago. Cyclones knocked two of them down in the 1980s, so don’t go looking for three. From the top you look straight across at the jagged ridge of the old crater rim, with Rotui standing alone between the bays.',
      ],
      sources: [
        { label: 'Hikes on Mo’orea · Wanderstories', href: 'https://wanderstories.space/hiking-trails-moorea-island-french-polynesia/' },
        { label: 'Three Coconuts Pass from Opunohu Bay · SummitPost', href: 'https://www.summitpost.org/three-coconuts-pass-from-opunoho-bay/167852' },
        { label: 'Col des 3 Cocotiers · Tahiti Tourisme', href: 'https://tahititourisme.pf/en-pf/activities/points-of-interest/col-des-3-cocotiers-paopao-moorea-en-en-pf-3295066/' },
      ],
    },
    {
      id: 'rotui',
      kind: 'on land',
      title: 'Mount Rotui',
      caption:
        'Mount Rotui: a ridge so narrow in places it’s a metre wide, and the reef, the lagoon and the overwater bungalows laid out below like a map.',
      photos: [
        { src: '/marine/moorea/rotui-ridge.webp', alt: 'A narrow green ridge dropping toward Mo’orea’s north coast, with the turquoise lagoon and the white line of the reef beyond', width: 1100, height: 1065, caption: 'Looking down the ridge to the lagoon and the reef.' },
      ],
      body: [
        'Rotui is 899 metres tall and stands alone between Cook’s Bay and Opunohu Bay, so the view from it takes in both. The trail starts almost at sea level, so you climb nearly the whole height, much of it along a razorback ridge with steep drops on both sides and fixed ropes on the worst bits.',
        'From up there the whole geology lesson is visible at once: the green volcano you are standing on, the calm lagoon, and the white line where waves break on the barrier reef, the same reef the sharks and rays live inside.',
      ],
      sources: [
        { label: 'Mount Rōtui · Wanderstories', href: 'https://wanderstories.space/mount-rotui/' },
        { label: 'Rotui · SummitPost', href: 'https://www.summitpost.org/view_object.php?object_id=155046' },
      ],
    },
  ],
  tahiti: [
    {
      id: 'pearls',
      kind: 'learned',
      title: 'Black pearls',
      caption:
        'Last afternoon, in Papeete: the pearl museum, which turned out to be one of the coolest things I learned about on the whole trip.',
      photos: [
        {
          src: '/marine/pearls/birth.webp',
          alt: 'Museum panel, “The birth of a pearl”, on how naturalists worked out where pearls come from',
          width: 1100,
          height: 780,
          caption: 'Pearls were once thought to grow from drops of rain or dew.',
        },
        {
          src: '/marine/pearls/grafting.webp',
          alt: 'Museum panel, “Grafting”, on preparing the oysters, the nucleus and the graft',
          width: 823,
          height: 1100,
          caption: 'Every Tahitian pearl starts with a graft.',
        },
      ],
      body: [
        'Tahitian pearls come from the black-lip pearl oyster, Pinctada margaritifera, and French Polynesia grows about nine in ten of the world’s supply. Most of the farms are out in the atoll lagoons of the Tuamotu and Gambier islands, and pearls have long been the country’s second-biggest earner after tourism.',
        'Every one is a little surgery. A grafter slips a polished bead, often cut from the shell of a Mississippi river mussel, into the oyster along with a sliver of mantle from a donor oyster. The mantle cells grow into a sac around the bead and coat it in nacre, layer by layer, for about a year and a half to two years.',
        '“Black” pearls are far from all black: they come in greys, greens and peacock shades, and each archipelago leaves a signature (Gambier lagoons give more colour, for example). Even the water matters: a cooler spell before harvest slows the oyster down and tends to give the pearl more lustre.',
        'Which makes the whole thing an ecosystem story. The oysters are filter feeders living on the lagoon’s plankton, the young ones are collected from the wild in just a few lagoons, and the farmers are constantly guarding them from triggerfish, turtles and eagle rays. And in a wild pearl, the irritant is usually a boring worm, not a grain of sand.',
      ],
      sources: [
        { label: 'Pearl oyster farming and pearl culture · FAO', href: 'https://www.fao.org/4/a1496e/a1496e01c.pdf' },
        { label: 'Pinctada margaritifera pearl production · Ifremer', href: 'https://archimer.ifremer.fr/doc/00482/59398/62168.pdf' },
        { label: 'Pearl quality by archipelago · Ifremer', href: 'https://archimer.ifremer.fr/doc/00357/46798/46665.pdf' },
        { label: 'Eco-friendly pearl farming · National Geographic', href: 'https://www.nationalgeographic.com/science/article/130811-eco-friendly-pearl-farming-kamoka-polynesia-oysters-environment' },
      ],
    },
  ],
};

/**
 * Short reef moments cut from the longer clips: a fish I could name, or a kind of reef. Shown
 * under the island after its animals. Names are as specific as the footage allows.
 */
export type ReefMoment = {
  id: string;
  kind: 'fish' | 'reef';
  name: string;
  scientificName?: string;
  video: string;
  poster: string;
  caption: string;
  more?: string;
  sources?: Source[];
};

export const reefMoments: Record<string, ReefMoment[]> = {
  'bora-bora': [
    {
      id: 'bannerfish',
      kind: 'fish',
      name: 'Pennant bannerfish',
      scientificName: 'Heniochus',
      video: '/marine/reef/bannerfish.mp4',
      poster: '/marine/reef/bannerfish.jpg',
      caption: 'Two black bands, a long white streamer of a fin and a yellow tail, over a garden of leafy coral.',
      more: 'Easy to mistake for a Moorish idol, but the idol has a long snout and a black tail. Bannerfish are butterflyfish, usually seen in pairs close over the reef.',
      sources: [{ label: 'Pennant bannerfish · Reef Smart Guides', href: 'https://reefsmartguides.com/pennant-bannerfish/' }],
    },
    {
      id: 'longnose-butterflyfish',
      kind: 'fish',
      name: 'Longnose butterflyfish',
      scientificName: 'Forcipiger',
      video: '/marine/reef/longnose-butterflyfish.mp4',
      poster: '/marine/reef/longnose-butterflyfish.jpg',
      caption: 'Bright yellow with a black-and-white head and a snout like tweezers, crossing a sand channel.',
      more: 'Forcipiger means “bearing forceps”: that snout reaches into cracks in the coral for small invertebrates. They often patrol a patch of reef as a pair.',
      sources: [{ label: 'Forcipiger · Wikipedia', href: 'https://en.wikipedia.org/wiki/Forcipiger' }],
    },
    {
      id: 'giant-clams',
      kind: 'reef',
      name: 'Giant clams',
      scientificName: 'Tridacna',
      video: '/marine/reef/giant-clams.mp4',
      poster: '/marine/reef/giant-clams.jpg',
      caption: 'Two giant clams set into the coral, one with a wavy dark lip and one glowing blue.',
      more: 'The colour is the clam’s mantle, packed with algae that farm sunlight for it. The small giant clam, Tridacna maxima, is endangered in much of its range but still abundant in French Polynesia, where some atolls hold enormous populations.',
      sources: [
        { label: 'Tridacna maxima in French Polynesia · ICES J. Mar. Sci.', href: 'https://horizon.documentation.ird.fr/exl-doc/pleins_textes/2025-01/010037737.pdf' },
      ],
    },
    {
      id: 'lettuce-coral',
      kind: 'reef',
      name: 'A garden of leafy coral',
      video: '/marine/reef/lettuce-coral.mp4',
      poster: '/marine/reef/lettuce-coral.jpg',
      caption: 'Shallow lagoon reef: ruffled, leaf-like corals packed edge to edge, in shallow, calm water.',
    },
  ],
  'los-cabos': [
    {
      id: 'yellowtail-surgeonfish',
      kind: 'fish',
      name: 'Yellowtail surgeonfish',
      scientificName: 'Prionurus punctatus',
      video: '/marine/reef/yellowtail-surgeonfish.mp4',
      poster: '/marine/reef/yellowtail-surgeonfish.jpg',
      caption: 'A school of grey, spotted fish with bright yellow tails, grazing the rocks.',
      more: 'Fittingly for Cabo, the species was first described from Cape San Lucas, in 1862. The “surgeon” part is the three sharp spines on each side of the tail.',
      sources: [
        { label: 'Yellowtail surgeonfish · REEF', href: 'https://www.reef.org/node/18318' },
        { label: 'Prionurus punctatus · Wikipedia', href: 'https://en.wikipedia.org/wiki/Prionurus_punctatus' },
      ],
    },
    {
      id: 'cornetfish',
      kind: 'fish',
      name: 'Cornetfish',
      scientificName: 'Fistularia',
      video: '/marine/reef/cornetfish.mp4',
      poster: '/marine/reef/cornetfish.jpg',
      caption: 'A fish shaped like a flute, sliding along the boulders.',
      more: 'It hunts by stalking: drifting slowly up to small fish, then snapping them up with that tube of a mouth. The thin filament off its tail is lined with sensory pores.',
      sources: [
        { label: 'Fistularia commersonii · FishBase', href: 'https://fishbase.se/summary/5444' },
        { label: 'Smooth flutemouth · Fishes of Australia', href: 'https://fishesofaustralia.net.au/Home/species/1507' },
      ],
    },
    {
      id: 'boulder-reef',
      kind: 'reef',
      name: 'Boulder reef',
      video: '/marine/reef/boulder-reef.mp4',
      poster: '/marine/reef/boulder-reef.jpg',
      caption: 'No coral gardens here: Cabo’s reefs are granite boulders furred with algae, in water a completely different blue.',
    },
    {
      id: 'sand-flats',
      kind: 'reef',
      name: 'Sand flats',
      video: '/marine/reef/sand-flats.mp4',
      poster: '/marine/reef/sand-flats.jpg',
      caption: 'Rippled sand and sunlight between the rocks, with sergeant majors drifting along the edge.',
    },
  ],
};
