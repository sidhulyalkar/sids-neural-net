import type { ArchiveAnimal, MarineEvidence } from "./archive";

/** Only the small allowlisted projection crosses the server/client boundary. */
export interface PublicComparisonManifest {
  animals: readonly ArchiveAnimal[];
  marine: readonly MarineEvidence[];
}
export const EMPTY_COMPARISON_MANIFEST: PublicComparisonManifest = { animals: [], marine: [] };

export function createComparisonIndex(manifest: PublicComparisonManifest) {
  const animals = new Map(manifest.animals.map(a => [a.id, a]));
  const marine = new Map(manifest.marine.map(a => [a.id, a]));
  return { animal: (id: string) => animals.get(id), marine: (id: string) => marine.get(id) };
}
