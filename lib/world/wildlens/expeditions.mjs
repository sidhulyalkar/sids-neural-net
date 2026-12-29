/** Derived from committed captures; no extra persistence or renderer dependency. */
/**
 * @param {readonly Pick<import('./visitorJournal').JournalCapture, 'id' | 'regionId' | 'animalIds'>[]} captures
 * @param {readonly import('./contracts').WorldAnimal[]} catalog
 * @param {readonly import('./visitorJournal').JournalRegion[]} regions
 * @returns {{id:string,title:string,description:string,found:number,total:number}[]}
 */
export function deriveExpeditions(captures, catalog, regions) {
  const known = new Map(catalog.map(a => [a.id, a]));
  const sightings = new Map();
  const regional = new Map();
  const seen = new Set();
  for (const capture of captures) {
    if (seen.has(capture.id)) continue;
    seen.add(capture.id);
    for (const id of new Set(capture.animalIds)) {
      const animal = known.get(id);
      if (!animal) continue;
      sightings.set(id, (sightings.get(id) ?? 0) + 1);
      if (animal.regionIds.includes(capture.regionId)) {
        const ids = regional.get(capture.regionId) ?? new Set();
        ids.add(id);
        regional.set(capture.regionId, ids);
      }
    }
  }
  const results = [];
  if (!known.size) return results;
  results.push({ id: "first-encounter", title: "First encounter", description: "Photograph a recognized island animal.", found: Math.min(1, sightings.size), total: 1 });
  const linked = [...known.values()].filter(a => a.evidence.kind !== "none");
  if (linked.length) results.push({ id: "archive-discovery", title: "Wildlife archivist", description: "Photograph an animal with a cataloged real-world connection.", found: linked.some(a => sightings.has(a.id)) ? 1 : 0, total: 1 });
  results.push({ id: "repeat-encounter", title: "Return to the wild", description: "Record the same animal type in two different photographs.", found: [...sightings.values()].some(n => n >= 2) ? 1 : 0, total: 1 });
  const seenRegions = new Set();
  for (const region of regions) {
    if (seenRegions.has(region.id)) continue;
    seenRegions.add(region.id);
    const total = [...known.values()].filter(a => a.regionIds.includes(region.id)).length;
    if (total) results.push({ id: "region:" + region.id, title: region.name + " naturalist", description: "Photograph every currently available animal in this region.", found: regional.get(region.id)?.size ?? 0, total });
  }
  return results;
}
