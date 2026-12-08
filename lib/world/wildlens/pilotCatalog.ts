import { wildlensEvidence } from '../../../src/data/ilandAnimals';
import type { WorldAnimal } from './contracts';

/** Pilot only. Species IDs are explicit; no inference from renderer mesh names.
 * The actual instance bridge is not installed yet. Do not use this as a full-island denominator.
 * Evidence comes from the shared table in src/data/ilandAnimals.ts, the same one the marine and
 * wild pages use to link back here, so the two sides cannot drift apart.
 */
export const WILDLENS_PILOT_CATALOG = [
  { id: 'american-pika', name: 'American pika', regionIds: ['mountain'],
    evidence: wildlensEvidence('american-pika') },
  { id: 'snowshoe-hare', name: 'Snowshoe hare', regionIds: ['mountain'],
    evidence: { kind: 'none' } },
  { id: 'rainforest-frog', name: 'Rainforest frog (unidentified species)', regionIds: ['rainforest'],
    evidence: { kind: 'none' } },
  { id: 'eagle-ray', name: 'Eagle ray', regionIds: ['south-shore'],
    evidence: wildlensEvidence('eagle-ray') },
] as const satisfies readonly WorldAnimal[];
