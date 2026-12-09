/** Exact explicit evidence links only. Never infer identity from names or geometry. */
/**
 * @param {readonly string[]} ids
 * @param {readonly import('./contracts').WorldAnimal[]} catalog
 * @param {Pick<ReturnType<typeof import('./archive').createArchiveIndex>, 'animal' | 'marine'>} index
 * @returns {{animal:import('./contracts').WorldAnimal,archive:import('./archive').ArchiveAnimal|null,marine:import('./archive').MarineEvidence|null,relationship:'taxon'|'group'|null}[]}
 */
export function resolveCaptureEvidence(ids, catalog, index) {
  const known = new Map(catalog.map(a => [a.id, a]));
  return [...new Set(ids)].flatMap(id => {
    const animal = known.get(id);
    if (!animal) return [];
    const link = animal.evidence;
    if (link.kind === "photo") {
      const archive = index.animal(link.archiveId);
      if (archive && archive.confidence === link.confidence && archive.photos.length) return [{ animal, archive, marine: null, relationship: link.relationship ?? null }];
    }
    if (link.kind === "marine") {
      const marine = index.marine(link.marineId);
      if (marine) return [{ animal, archive: null, marine, relationship: link.relationship }];
    }
    return [{ animal, archive: null, marine: null, relationship: null }];
  });
}
