import type { RegionId } from '../model';

/** v1 candidate integration interface. IDs are assigned by the world roster, not mesh names. */
export const WILDLENS_VERSION = 1 as const;
export const WILDLENS_LIMITS = Object.freeze({
  minZoom: 1, maxZoom: 4, maxAnimalIds: 64, maxImageBytes: 2 * 1024 * 1024,
  maxCaptures: 200, maxJournalBytes: 32 * 1024 * 1024,
});
export type AnimalId = string;
export type InstanceId = string;
export type ArchiveConfidence = 'sure' | 'likely' | 'group';
export type EvidenceLink =
  | { kind: 'photo'; archiveId: string; confidence: ArchiveConfidence; relationship?: 'taxon' | 'group' }
  | { kind: 'marine'; marineId: string; relationship: 'taxon' | 'group' }
  | { kind: 'none' };
export interface WorldAnimal {
  id: AnimalId;
  name: string;
  regionIds: readonly RegionId[];
  evidence: EvidenceLink;
}
export interface CaptureObservation {
  animalId: AnimalId;
  instanceId: InstanceId;
}
export interface WildLensCapture {
  id: string;
  capturedAt: number;
  regionId: RegionId;
  animalIds: readonly AnimalId[];
  image: Blob;
}
export type CaptureFailure = 'busy' | 'cancelled' | 'unavailable' | 'context-lost' | 'encoding-failed' | 'image-too-large';
export type CaptureResult = { ok: true; capture: WildLensCapture } | { ok: false; code: CaptureFailure };
export interface WildLensPort {
  enter(): { ok: true } | { ok: false; code: 'unavailable' | 'context-lost' };
  aim?(dx: number, dy: number): void;
  move?(key: string, held: boolean): void;
  clearInput?(): void;
  subscribe?(listener: (status: { ok: true } | { ok: false; code: 'unavailable' | 'context-lost' }) => void): () => void;
  setZoom(zoom: number): void;
  capture(signal: AbortSignal): Promise<CaptureResult>;
  exit(): void;
}
export function clampZoom(zoom: number): number {
  return Number.isFinite(zoom) ? Math.max(WILDLENS_LIMITS.minZoom, Math.min(WILDLENS_LIMITS.maxZoom, zoom)) : WILDLENS_LIMITS.minZoom;
}
/** Stable, unique species IDs in capture order; unknown observations never unlock discoveries. */
export function observedAnimalIds(observations: readonly CaptureObservation[], catalog: readonly WorldAnimal[]): AnimalId[] {
  const known = new Set(catalog.map(a => a.id));
  return [...new Set(observations.map(o => o.animalId).filter(id => known.has(id)))].slice(0, WILDLENS_LIMITS.maxAnimalIds);
}
