import { buildArchive } from "./archive";
import type { WorldAnimal } from "./contracts";
import type { PublicComparisonManifest } from "./comparisonManifest";

/** Server-side projection; never import the raw travel or wildlife source in the comparison UI. */
export function buildComparisonManifest(catalog: readonly WorldAnimal[]): PublicComparisonManifest {
  const archive = buildArchive();
  const photoIds = new Set(catalog.flatMap(a => a.evidence.kind === "photo" ? [a.evidence.archiveId] : []));
  const marineIds = new Set(catalog.flatMap(a => a.evidence.kind === "marine" ? [a.evidence.marineId] : []));
  const animals = archive.animals.filter(a => photoIds.has(a.id)).map(a => ({
    id: a.id, commonName: a.commonName, scientificName: a.scientificName, group: a.group,
    confidence: a.confidence, archiveHref: a.archiveHref, photos: a.photos.map(p => ({
      id: p.id, src: p.src, thumb: p.thumb, width: p.width, height: p.height,
    })), habitat: null, marine: a.marine,
    travel: a.travel.filter(t => t.status === "ready"),
  }));
  return { animals, marine: archive.marine.filter(a => marineIds.has(a.id)) };
}
