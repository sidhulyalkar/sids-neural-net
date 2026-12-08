import { wildAnimals, type WildAnimal } from '@/src/data/wildAnimals';
import { chapterFor, tripFor, type Chapter, type Trip } from '@/src/data/travel';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "21 Dec 2025" from an ISO date. */
export function dayMonthYear(date: string): string {
  return `${Number(date.slice(8, 10))} ${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
}

/** "Dec 2023" or "Dec 2023 – Jan 2024", or "2016 – 2021" for a long span. */
export function spanLabel(from: string, to?: string): string {
  const m = (d: string) => `${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
  if (!to) return `${from.slice(0, 4)} – now`;
  const days = (Date.parse(to) - Date.parse(from)) / 86_400_000;
  if (days > 330) return `${from.slice(0, 4)} – ${to.slice(0, 4)}`;
  if (from.slice(0, 7) === to.slice(0, 7)) {
    const d1 = Number(from.slice(8, 10));
    const d2 = Number(to.slice(8, 10));
    return d1 === d2 ? dayMonthYear(from) : `${d1}–${d2} ${m(from)}`;
  }
  return `${m(from)} – ${m(to)}`;
}

/** Wild animals photographed during a trip, or while living in a chapter (but not away on a trip). */
export function animalsOf(page: Trip | Chapter): WildAnimal[] {
  return wildAnimals.filter((a) =>
    a.photos.some((p) =>
      page.kind === 'trip' ? tripFor(p.date)?.id === page.id : !tripFor(p.date) && chapterFor(p.date)?.id === page.id,
    ),
  );
}

/** Where a wild-animal photo was taken in the story: its trip, or the chapter Sid was living in. */
export function storyFor(date: string): { id: string; title: string } | undefined {
  const t = tripFor(date);
  if (t) return { id: t.id, title: t.title };
  const c = chapterFor(date);
  return c ? { id: c.id, title: c.title } : undefined;
}
