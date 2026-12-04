import type { WorldAnimal } from './contracts';

/** Pilot only. Species IDs are explicit; no inference from renderer mesh names.
 * The actual instance bridge is not installed yet. Do not use this as a full-island denominator.
 */
export const WILDLENS_PILOT_CATALOG = [
  { id: 'american-pika', name: 'American pika', regionIds: ['mountain'],
    evidence: { kind: 'photo', archiveId: 'american-pika', confidence: 'sure' } },
  { id: 'snowshoe-hare', name: 'Snowshoe hare', regionIds: ['mountain'],
    evidence: { kind: 'none' } },
  { id: 'rainforest-frog', name: 'Rainforest frog (unidentified species)', regionIds: ['rainforest'],
    evidence: { kind: 'none' } },
  { id: 'eagle-ray', name: 'Eagle ray', regionIds: ['south-shore'],
    evidence: { kind: 'marine', marineId: 'eagle_ray', relationship: 'group' } },
] as const satisfies readonly WorldAnimal[];
