import { monthYear, type WildAnimal, type WildPhoto } from '@/src/data/wildAnimals';
import type { WildViewerItem } from './WildViewer';

// Genus and species names are italic; family, order and class names (and suffixed ranks) are not.
export const isTaxonItalic = (name: string) =>
  /^[A-Z][a-z]+( [a-z]+){0,2}$/.test(name) && !/(idae|inae|ida|oidea|phora)$/.test(name);

export function photoSub(animal: WildAnimal, photo: WildPhoto): string {
  return [animal.scientificName, animal.place, monthYear(photo.date)].filter(Boolean).join(' · ');
}

/**
 * Every photo of these animals as one viewer list, with each photo's index keyed by its animal and
 * src. A photo that shows two animals appears under each, so the viewer titles it correctly.
 */
export function viewerList(animals: WildAnimal[]) {
  const items: WildViewerItem[] = [];
  const at = new Map<string, number>();
  for (const animal of animals) {
    for (const photo of animal.photos) {
      at.set(`${animal.id}|${photo.src}`, items.length);
      items.push({
        src: photo.src,
        alt: photo.alt,
        width: photo.width,
        height: photo.height,
        title: animal.commonName,
        sub: photoSub(animal, photo),
      });
    }
  }
  return { items, indexOf: (animal: WildAnimal, photo: WildPhoto) => at.get(`${animal.id}|${photo.src}`) ?? 0 };
}

export const confidenceLabel: Record<WildAnimal['confidence'], string | null> = {
  sure: null,
  likely: 'likely',
  group: 'species unconfirmed',
};
