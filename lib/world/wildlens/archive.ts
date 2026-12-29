import { wildAnimals } from '../../../src/data/wildAnimals';
import { journal } from '../../../src/data/marineEncounters';
import { tripFor } from '../../../src/data/travel';
import type { ArchiveConfidence } from './contracts';

// Editorial candidates from the reviewed provisional archive. No placement claim.
const habitatCandidates: Readonly<Record<string, string>> = {
  "aeolid-nudibranch": "intertidal-shallow",
  "american-alligator": "freshwater-wetland",
  "american-black-bear": "forest",
  "american-bullfrog": "freshwater-wetland",
  "american-pika": "alpine-rock-meadow",
  "american-white-pelican": "water-edge-unspecified",
  "banana-slug": "forest",
  "black-crowned-night-heron": "water-edge-unspecified",
  "black-oystercatcher": "coast-shore",
  "blue-whale": "marine-open",
  "brittle-star": "intertidal-shallow",
  "brown-pelican": "coast-shore",
  "by-the-wind-sailor": "coast-shore",
  "california-mussel": "intertidal-shallow",
  "california-sea-lion": "coast-shore",
  "chiton": "intertidal-shallow",
  "common-raven": "desert-rock",
  "cormorant": "water-edge-unspecified",
  "elk": "alpine-rock-meadow",
  "giant-green-anemone": "intertidal-shallow",
  "gray-fox": "scrub-grassland",
  "great-blue-heron": "freshwater-wetland",
  "great-egret": "freshwater-wetland",
  "great-kiskadee": "tropical-forest",
  "green-basilisk": "tropical-forest",
  "green-sea-turtle": "marine-shallow",
  "humpback-whale": "marine-open",
  "killdeer": "scrub-grassland",
  "long-spined-urchin": "marine-shallow",
  "mallard": "water-edge-unspecified",
  "mountain-goat": "alpine-rock-meadow",
  "mule-deer": "forest",
  "newt": "forest",
  "ochre-sea-star": "intertidal-shallow",
  "octopus": "marine-shallow",
  "opalescent-nudibranch": "intertidal-shallow",
  "pink-whipray": "marine-shallow",
  "sally-lightfoot-crab": "coast-shore",
  "sea-lemon": "intertidal-shallow",
  "sloth": "tropical-forest",
  "snowy-egret": "coast-shore",
  "starburst-anemone": "intertidal-shallow",
  "strawberry-poison-frog": "tropical-forest",
  "tiger-butterfly": "tropical-forest",
  "toucan": "tropical-forest",
  "western-gull": "coast-shore",
  "wild-turkey": "scrub-grassland",
  "yellow-spotted-millipede": "forest"
};

// Explicit region/date matches from the earlier reviewed archive mapping.
// Revalidate the trip for at least one photo; never infer a residence or a new match.
const travelCandidates: Readonly<Record<string, readonly string[]>> = {
  "american-alligator": [
    "florida-2019"
  ],
  "american-black-bear": [
    "alaska-2018"
  ],
  "american-crocodile": [
    "costa-rica-2023"
  ],
  "american-pika": [
    "colorado-2023"
  ],
  "black-crowned-night-heron": [
    "oahu-2024"
  ],
  "black-spiny-tailed-iguana": [
    "florida-2019"
  ],
  "blue-whale": [
    "los-cabos-2025"
  ],
  "california-sea-lion": [
    "los-cabos-2025"
  ],
  "cape-spiny-tailed-iguana": [
    "los-cabos-2025"
  ],
  "chipmunk": [
    "glacier-2021"
  ],
  "common-raven": [
    "arches-2021"
  ],
  "elk": [
    "colorado-2023"
  ],
  "gold-dust-day-gecko": [
    "big-island-2018"
  ],
  "great-kiskadee": [
    "costa-rica-2023"
  ],
  "green-basilisk": [
    "costa-rica-2023"
  ],
  "green-sea-turtle": [
    "big-island-2018"
  ],
  "humpback-whale": [
    "los-cabos-2025"
  ],
  "long-spined-urchin": [
    "los-cabos-2025"
  ],
  "mallard": [
    "st-louis-2025"
  ],
  "mountain-goat": [
    "glacier-2021"
  ],
  "mule-deer": [
    "glacier-2021"
  ],
  "northern-cardinal": [
    "st-louis-2025"
  ],
  "pink-whipray": [
    "french-polynesia-2024"
  ],
  "red-eyed-tree-frog": [
    "costa-rica-2023"
  ],
  "red-fox": [
    "canadian-rockies-2016"
  ],
  "sally-lightfoot-crab": [
    "los-cabos-2025"
  ],
  "scarlet-macaw": [
    "costa-rica-2023"
  ],
  "sloth": [
    "costa-rica-2023"
  ],
  "strawberry-poison-frog": [
    "costa-rica-2023"
  ],
  "tiger-butterfly": [
    "costa-rica-2023"
  ],
  "toucan": [
    "costa-rica-2023"
  ],
  "woolly-bear": [
    "colorado-2023"
  ],
  "zebra-dove": [
    "vietnam-2026"
  ]
};

export interface TravelEvidence {
  id: string;
  href: string;
  status: 'draft' | 'ready';
  basis: 'published-region-and-trip-date';
}

export interface ArchivePhoto {
  id: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
}
export interface ArchiveAnimal {
  id: string;
  commonName: string;
  scientificName: string;
  group: string;
  confidence: ArchiveConfidence;
  archiveHref: string;
  photos: readonly ArchivePhoto[];
  habitat: { candidate: string; verifiedWorldPlacement: false } | null;
  marine: { id: string; href: string | null } | null;
  travel: readonly TravelEvidence[];
}
export interface MarineEvidence {
  id: string;
  name: string;
  scientificName: string;
  href: string;
}

/** Uses actual public journal anchors, not raw video files or guessed IDs. */
export function buildArchive() {
  const publicEntries = journal().flatMap(chapter => chapter.entries);
  const marine = publicEntries.filter(entry => entry.anchor === entry.species.id).map(entry => ({
    id: entry.species.id, name: entry.species.commonName, scientificName: entry.species.scientificName,
    href: '/photography/marine#' + entry.anchor,
  })).sort((a, b) => a.id.localeCompare(b.id));
  const marineById = new Map(marine.map(entry => [entry.id, entry]));
  const animals: ArchiveAnimal[] = wildAnimals.map<ArchiveAnimal>(a => ({
    id: a.id, commonName: a.commonName, scientificName: a.scientificName,
    group: a.group, confidence: a.confidence, archiveHref: '/photography/wild#' + a.id,
    photos: a.photos.map(p => ({ id: p.src.slice(6, -5), src: p.src, thumb: p.thumb, width: p.width, height: p.height })),
    habitat: habitatCandidates[a.id] ? { candidate: habitatCandidates[a.id], verifiedWorldPlacement: false } : null,
    marine: a.filmedAs ? { id: a.filmedAs, href: marineById.get(a.filmedAs)?.href ?? null } : null,
    travel: (travelCandidates[a.id] ?? []).flatMap<TravelEvidence>(id => {
      const trip = a.photos.map(p => tripFor(p.date)).find(t => t?.id === id);
      return trip ? [{ id, href: '/travel/' + id, status: trip.status, basis: 'published-region-and-trip-date' }] : [];
    }),
  })).sort((a, b) => a.id.localeCompare(b.id));
  return { schemaVersion: 1 as const, animals, marine, travelStatus: 'integrated-draft-review-required' as const };
}

export function createArchiveIndex(manifest = buildArchive()) {
  const byId = new Map(manifest.animals.map(a => [a.id, a]));
  const byPhoto = new Map<string, ArchiveAnimal[]>();
  for (const animal of manifest.animals) for (const photo of animal.photos) {
    const matches = byPhoto.get(photo.id) ?? [];
    if (!matches.some(match => match.id === animal.id)) matches.push(animal);
    byPhoto.set(photo.id, matches);
  }
  const marineById = new Map(manifest.marine.map(a => [a.id, a]));
  return {
    animal: (id: string) => byId.get(id),
    photo: (id: string): readonly ArchiveAnimal[] => byPhoto.get(id) ?? [],
    marine: (id: string): MarineEvidence | undefined => marineById.get(id),
    missing: (ids: Iterable<string>) => [...new Set(ids)].filter(id => !byId.has(id)).sort(),
  };
}
