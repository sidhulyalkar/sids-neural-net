import { wildlensEvidence } from '../../../src/data/ilandAnimals';
import type { WorldAnimal } from './contracts';

/** Candidate roster (includes proposals). Species IDs are explicit; no inference from mesh names.
 * Use captureRoster.ts for installed runtime/visitor eligibility.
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
  { id: 'sea-lion', name: 'California sea lion', regionIds: ['south-shore'], evidence: wildlensEvidence('sea-lion') },
  { id: 'sloth', name: 'Sloth', regionIds: ['rainforest'], evidence: wildlensEvidence('sloth') },
  { id: 'scarlet-macaw', name: 'Scarlet macaw', regionIds: ['rainforest'], evidence: wildlensEvidence('scarlet-macaw') },
] as const satisfies readonly WorldAnimal[];
