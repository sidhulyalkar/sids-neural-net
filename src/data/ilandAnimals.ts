import { FIELD_ANIMALS, FIELD_SITES, fieldId } from '../../lib/world/wildlens/fieldRoster';
import { isWildLensInstalled } from './wildlensInstalled';

/**
 * Animals in Sid's iLand (the 3D world at /world) that Sid has met for real, and where that
 * real encounter lives on this site: a marine journal entry, a reef moment, or a wild-animals
 * photo. One table, read from both sides:
 *
 * - The Visual Cortex pages (marine journal, wild animals) show "find it in Sid's iLand" under
 *   each linked animal, but only when the world is part of the site (`ILAND_ROUTE`). Until then
 *   no link is drawn, so the site never links to a page that does not exist.
 * - WildLens, the in-world camera, reads `wildlensEvidence()` for the evidence behind each
 *   animal it can photograph, instead of keeping its own copy of these ids.
 *
 * `iland` is the animal's id in the world's own code (renderer kinds and the WildLens roster),
 * never a mesh name. `relationship` is honest about the match: `taxon` when the world animal is
 * the same species Sid filmed or photographed, `group` when it stands for the same kind of
 * animal (any stingray, any sea turtle). Every id here is checked by tests on both sides.
 */

export type IlandRegion = 'grove' | 'desert' | 'waterfall' | 'canyon' | 'mountain' | 'rainforest' | 'lagoon' | 'coast' | 'north-shore' | 'south-shore';

export type RealEncounter =
  | { kind: 'marine'; id: string } // a species in marineEncounters.ts, anchored /photography/marine#id
  | { kind: 'reef'; id: string } // a reef moment in marineJournal.ts
  | { kind: 'wild'; id: string }; // an animal in wildAnimals.ts, anchored /photography/wild#id

export type IlandAnimal = {
  /** The animal's id in the world's code. */
  iland: string;
  name: string;
  regions: IlandRegion[];
  relationship: 'taxon' | 'group';
  /** Where Sid met it for real, best evidence first. */
  real: RealEncounter[];
  /** Registered with WildLens, so it can be photographed in the world today. */
  wildlens?: boolean;
};

/** The world's route, once iLand is part of the published site; null until then. */
export const ILAND_ROUTE: string | null = '/world';

const animalLinks: IlandAnimal[] = [
  {
    iland: 'eagle-ray',
    name: 'Eagle ray',
    regions: ['south-shore'],
    relationship: 'group',
    real: [{ kind: 'marine', id: 'eagle_ray' }],
  },
  {
    iland: 'manta',
    name: 'Manta ray',
    regions: ['south-shore'],
    relationship: 'group',
    real: [{ kind: 'marine', id: 'manta_ray' }],
  },
  {
    iland: 'stingray',
    name: 'Stingray',
    regions: ['north-shore', 'south-shore'],
    relationship: 'group',
    real: [
      { kind: 'marine', id: 'stingray' },
      { kind: 'wild', id: 'pink-whipray' },
    ],
  },
  {
    iland: 'blacktip',
    name: 'Blacktip reef shark',
    regions: ['coast'],
    relationship: 'taxon',
    real: [{ kind: 'marine', id: 'shark' }],
  },
  {
    iland: 'lagoon-sea-turtle',
    name: 'Sea turtle',
    regions: ['lagoon'],
    relationship: 'group',
    real: [
      { kind: 'marine', id: 'hawksbill_turtle' },
      { kind: 'wild', id: 'green-sea-turtle' },
      { kind: 'marine', id: 'sea_turtle' },
    ],
  },
  {
    iland: 'octopus',
    name: 'Octopus',
    regions: ['south-shore'],
    relationship: 'group',
    real: [{ kind: 'wild', id: 'octopus' }],
  },
  {
    iland: 'sea-lion',
    name: 'California sea lion',
    regions: ['south-shore'],
    relationship: 'taxon',
    real: [{ kind: 'wild', id: 'california-sea-lion' }],
  },
  {
    iland: 'sea-star',
    name: 'Sea star',
    regions: ['south-shore'],
    relationship: 'group',
    real: [
      { kind: 'wild', id: 'ochre-sea-star' },
      { kind: 'wild', id: 'brittle-star' },
    ],
  },
  {
    iland: 'anemone',
    name: 'Sea anemone',
    regions: ['south-shore'],
    relationship: 'group',
    real: [
      { kind: 'wild', id: 'giant-green-anemone' },
      { kind: 'wild', id: 'starburst-anemone' },
    ],
  },
  {
    iland: 'nudibranch',
    name: 'Nudibranch',
    regions: ['south-shore'],
    relationship: 'group',
    real: [
      { kind: 'wild', id: 'opalescent-nudibranch' },
      { kind: 'wild', id: 'sea-lemon' },
      { kind: 'wild', id: 'aeolid-nudibranch' },
    ],
  },
  {
    iland: 'urchin',
    name: 'Sea urchin',
    regions: ['south-shore'],
    relationship: 'group',
    real: [{ kind: 'wild', id: 'long-spined-urchin' }],
  },
  {
    iland: 'crab',
    name: 'Crab',
    regions: ['north-shore', 'south-shore'],
    relationship: 'group',
    real: [{ kind: 'wild', id: 'sally-lightfoot-crab' }],
  },
  {
    iland: 'american-pika',
    name: 'American pika',
    regions: ['mountain'],
    relationship: 'taxon',
    real: [{ kind: 'wild', id: 'american-pika' }],
  },
  {
    iland: 'sloth',
    name: 'Sloth',
    regions: ['rainforest'],
    relationship: 'group',
    real: [{ kind: 'wild', id: 'sloth' }],
  },
  {
    iland: 'toucan',
    name: 'Toucan',
    regions: ['rainforest'],
    relationship: 'group',
    real: [{ kind: 'wild', id: 'toucan' }],
  },
  {
    iland: 'scarlet-macaw',
    name: 'Scarlet macaw',
    regions: ['rainforest'],
    relationship: 'taxon',
    real: [{ kind: 'wild', id: 'scarlet-macaw' }],
  },
  {
    iland: 'strawberry-poison-frog',
    name: 'Strawberry poison frog',
    regions: ['rainforest'],
    relationship: 'taxon',
    real: [{ kind: 'wild', id: 'strawberry-poison-frog' }],
  },
  {
    iland: 'red-eyed-tree-frog',
    name: 'Red-eyed tree frog',
    regions: ['rainforest'],
    relationship: 'taxon',
    real: [{ kind: 'wild', id: 'red-eyed-tree-frog' }],
  },
 ];

export const ilandAnimals: IlandAnimal[] = animalLinks.map(a => ({ ...a, wildlens: isWildLensInstalled(a.iland) }));

/** Where a real encounter is on this site. */
export function realHref(r: RealEncounter): string {
  return r.kind === 'wild' ? `/photography/wild#${r.id}` : `/photography/marine#${r.id}`;
}

/** The world animals a page's animal appears as: empty until iLand is published. */
export function ilandFor(
  kind: RealEncounter['kind'],
  id: string,
  route: string | null = ILAND_ROUTE,
): (IlandAnimal & { href: string })[] {
  if (!route) return [];
  // A specific rotating encounter takes precedence over a generic reef analogue.
  const visitor = kind === 'wild' && FIELD_ANIMALS.find(a => a.id === id);
  if (visitor) return [{
    iland: fieldId(visitor), name: visitor.name, regions: [FIELD_SITES[visitor.site][0]],
    relationship: visitor.confidence === 'group' ? 'group' : 'taxon',
    real: [{ kind: 'wild', id }], wildlens: true, href: route + '?wildlens=1',
  }];
  return ilandAnimals
    .filter((a) => a.real.some((r) => r.kind === kind && r.id === id))
    .map((a) => ({ ...a, href: a.wildlens ? `${route}?wildlens=1` : route }));
}

/**
 * The evidence WildLens shows for a world animal, in WildLens's own contract shape
 * (lib/world/wildlens/contracts.ts, EvidenceLink v1): the best real encounter.
 */
/** Confidence copied from the public archive; regression-tested against source.
 * No raw archive dates/locations imported into the client roster.
 */
const photoConfidence: Readonly<Record<string, 'sure' | 'likely' | 'group'>> = {
  "pink-whipray": "sure",
  "green-sea-turtle": "sure",
  "octopus": "sure",
  "california-sea-lion": "sure",
  "ochre-sea-star": "sure",
  "brittle-star": "group",
  "giant-green-anemone": "likely",
  "starburst-anemone": "sure",
  "opalescent-nudibranch": "sure",
  "sea-lemon": "sure",
  "aeolid-nudibranch": "group",
  "long-spined-urchin": "likely",
  "sally-lightfoot-crab": "sure",
  "american-pika": "sure",
  "sloth": "likely",
  "toucan": "group",
  "scarlet-macaw": "sure",
  "strawberry-poison-frog": "likely",
  "red-eyed-tree-frog": "sure"
};

export function wildlensEvidence(
  iland: string,
):
  | { kind: 'photo'; archiveId: string; confidence: 'sure' | 'likely' | 'group'; relationship: 'taxon' | 'group' }
  | { kind: 'marine'; marineId: string; relationship: 'taxon' | 'group' }
  | { kind: 'none' } {
  const a = ilandAnimals.find((x) => x.iland === iland);
  const best = a?.real.find((r) => r.kind !== 'reef');
  if (!a || !best) return { kind: 'none' };
  if (best.kind === 'marine') return { kind: 'marine', marineId: best.id, relationship: a.relationship };
  const confidence = photoConfidence[best.id];
  if (!confidence) return { kind: 'none' };
  return { kind: 'photo', archiveId: best.id, confidence, relationship: a.relationship };
}
