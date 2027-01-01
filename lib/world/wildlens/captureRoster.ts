import { WILDLENS_RESIDENT_IDS } from '../../../src/data/wildlensInstalled';
import { WILDLENS_PILOT_CATALOG } from './pilotCatalog';
import { FIELD_CATALOG } from './fieldRoster';
import { REGIONS } from '../model';
import type { WorldAnimal } from './contracts';

/** Runtime, visitor UI and server comparison all use this same projection. */
export const WILDLENS_CAPTURE_CATALOG: readonly WorldAnimal[] = [
  ...WILDLENS_RESIDENT_IDS.flatMap((id) => WILDLENS_PILOT_CATALOG.filter((a) => a.id === id)),
  ...FIELD_CATALOG,
];
export const WILDLENS_CAPTURE_REGIONS = REGIONS.filter((r) =>
  WILDLENS_CAPTURE_CATALOG.some((a) => a.regionIds.includes(r.id)),
).map((r) => ({ id: r.id, name: r.name }));
