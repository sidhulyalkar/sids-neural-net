import manifest from './archiveManifest.json';

/** Provisional archive-only schema; not a renderer species or placement contract. */
export type ArchiveAnimal = (typeof manifest.animals)[number];
export const archiveManifest = manifest;
const byId = new Map(manifest.animals.map(animal => [animal.id, animal]));
export function archiveAnimalById(id: string): ArchiveAnimal | undefined {
  return byId.get(id);
}
/** A photograph can represent more than one animal. Never collapse shared references. */
export function archiveAnimalsByPhotoId(photoId: string): ArchiveAnimal[] {
  return manifest.animals.filter(animal => animal.photos.some(photo => photo.id === photoId));
}
export function missingArchiveIds(expected: Iterable<string>): string[] {
  return [...new Set(expected)].filter(id => !byId.has(id)).sort();
}
export function missingHabitatIds(): string[] {
  return manifest.animals.filter(animal => !animal.habitat).map(animal => animal.id);
}
