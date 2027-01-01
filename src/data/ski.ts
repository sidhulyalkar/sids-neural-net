import { z } from 'zod/v3';
import collectionJson from './skiCollection.json';
import { categoryFor, type SkiCategory } from './skiCategories';

export { categoryFor, type SkiCategory } from './skiCategories';
export { formatDate, formatSeconds, whereOf } from './skiFormat';

/**
 * Ski footage, organised the way Sid organised it in Adventure-Klip.
 *
 * Everything about a clip (which categories it belongs to, whether it is a crash, how good
 * it is) comes from his own review in Klip: the boxes he ticked, his star rating and his
 * "best" picks. Klip's `collection --sport ski` exports that as skiCollection.json, and
 * scripts/import-klip-ski.py brings it here. Nothing on these pages is a model's guess.
 *
 * Falls and clips with a friend in them are never shown (Sid's decisions): Klip holds them
 * back from the collection, the importer refuses a collection that has any, and the helpers
 * below drop them again if an older file still carries them.
 */

const Sequence = z.object({
  id: z.string(),
  parts: z.number().int().min(2),
  index: z.number().int().min(1),
  video: z.string(),
  durationS: z.number().nullable().optional(),
});

const Seen = z
  .object({ description: z.string().optional(), model: z.string(), checkedBy: z.literal('owner') })
  .passthrough();

export const SkiClipSchema = z.object({
  id: z.string().regex(/^[\w-]+$/),
  rank: z.number().int().min(1),
  sport: z.string(),
  outing: z.string().nullable().optional(),
  date: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  place: z.string().nullable().optional(),
  trip: z.string().nullable().optional(),
  stars: z.number().min(0).max(5).nullable().optional(),
  best: z.boolean(),
  purpose: z.string().nullable().optional(),
  labels: z.array(z.string()),
  failure: z.boolean(),
  labelSource: z.literal('owner'),
  durationS: z.number().positive(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  video: z.string(),
  poster: z.string(),
  sequence: Sequence.optional(),
  seen: Seen.optional(),
  note: z.string().optional(),
});

const Outing = z.object({
  id: z.string(),
  title: z.string().nullable().optional(),
  place: z.string().nullable().optional(),
  trip: z.string().nullable().optional(),
  date: z.string().nullable().optional(),
  clips: z.number().int(),
});

const Reel = z.object({
  video: z.string(),
  poster: z.string(),
  durationS: z.number().positive(),
  width: z.number().int().nullable().optional(),
  height: z.number().int().nullable().optional(),
  chapters: z.array(z.object({ startS: z.number(), title: z.string() })),
});

export const SkiCollectionSchema = z.object({
  version: z.literal('klip-site-collection-v1'),
  sport: z.literal('ski'),
  taxonomy: z.object({
    version: z.string(),
    categories: z.array(z.string()),
    failure: z.array(z.string()),
  }),
  labelSnapshot: z.string().nullable().optional(),
  outings: z.array(Outing),
  reel: Reel.optional(),
  clips: z.array(SkiClipSchema),
});

export type SkiClip = z.infer<typeof SkiClipSchema>;
export type SkiCollection = z.infer<typeof SkiCollectionSchema>;
export type SkiReel = z.infer<typeof Reel>;

/**
 * Klip carries Sid's own album titles ("Ski trip with <a friend>") for his private review. They
 * never reach the page: days and clips are named by place and date only, and the reel's chapters
 * are rebuilt the same way. scripts/import-klip-ski.py strips them too; this is the second guard.
 */
export function publicView(c: SkiCollection): SkiCollection {
  const placeOn = new Map(c.outings.filter((o) => o.date).map((o) => [o.date!, o.place ?? null]));
  const chapter = (title: string) => {
    const date = title.match(/\d{4}-\d{2}-\d{2}/)?.[0];
    if (!date) return 'Ski day';
    const [y, m, d] = date.split('-').map(Number);
    const day = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    return `${placeOn.get(date) ?? 'Ski day'} · ${day}`;
  };
  return {
    ...c,
    outings: c.outings.map((o) => ({ ...o, title: null, trip: null })),
    clips: c.clips.map((clip) => ({ ...clip, title: null, trip: null })),
    ...(c.reel ? { reel: { ...c.reel, chapters: c.reel.chapters.map((ch) => ({ ...ch, title: chapter(ch.title) })) } } : {}),
  };
}

export function loadCollection(raw: unknown = collectionJson): SkiCollection {
  return publicView(SkiCollectionSchema.parse(raw));
}

export const skiCollection = loadCollection();

/** Sid's order: starred best first, then his rating, then Klip's own ranking. */
export function byPreference(a: SkiClip, b: SkiClip): number {
  return Number(b.best) - Number(a.best) || (b.stars ?? 0) - (a.stars ?? 0) || a.rank - b.rank;
}

/** Labels that keep a clip off the site entirely: someone Sid knows is in it. */
export const PRIVATE_LABELS: readonly string[] = ['friend'];

/** Clips that may be shown: never a fall, never one with a friend in it. */
export function showcaseClips(c: SkiCollection = skiCollection): SkiClip[] {
  return c.clips
    .filter((clip) => !clip.failure && !clip.labels.some((l) => PRIVATE_LABELS.includes(l)))
    .sort(byPreference);
}

/** Starred best, then anything rated 5; at most `limit`. */
export function picks(c: SkiCollection = skiCollection, limit = 6): SkiClip[] {
  const shown = showcaseClips(c);
  const top = shown.filter((clip) => clip.best || (clip.stars ?? 0) >= 5);
  return (top.length ? top : shown).slice(0, limit);
}

export type CategorySummary = SkiCategory & { count: number; cover: SkiClip; seconds: number };

/** Every category with at least one public clip, in taxonomy order. */
export function categories(c: SkiCollection = skiCollection): CategorySummary[] {
  const shown = showcaseClips(c);
  return c.taxonomy.categories.filter((id) => !PRIVATE_LABELS.includes(id)).flatMap((id) => {
    const clips = shown.filter((clip) => clip.labels.includes(id));
    if (!clips.length) return [];
    return [{ ...categoryFor(id), count: clips.length, cover: clips[0], seconds: clips.reduce((s, x) => s + x.durationS, 0) }];
  });
}

export function categoryBySlug(slug: string, c: SkiCollection = skiCollection): SkiCategory | undefined {
  return c.taxonomy.categories.map(categoryFor).find((cat) => cat.slug === slug);
}

export function clipsIn(categoryId: string, c: SkiCollection = skiCollection): SkiClip[] {
  return showcaseClips(c).filter((clip) => clip.labels.includes(categoryId));
}

export type SkiDay = {
  id: string;
  title: string;
  date: string | null;
  place: string | null;
  trip: string | null;
  clips: SkiClip[];
};

/** Each ski day with its public clips, oldest first. Clips without an outing are grouped by date. */
export function skiDays(c: SkiCollection = skiCollection): SkiDay[] {
  const outings = new Map(c.outings.map((o) => [o.id, o]));
  const days = new Map<string, SkiDay>();
  for (const clip of showcaseClips(c)) {
    const key = clip.outing ?? `date:${clip.date ?? 'undated'}`;
    const o = clip.outing ? outings.get(clip.outing) : undefined;
    const day = days.get(key) ?? {
      id: key.replace(/[^\w-]+/g, '-'),
      title: o?.place ?? clip.place ?? (clip.date ? 'Ski day' : 'Undated'),
      date: o?.date ?? clip.date ?? null,
      place: o?.place ?? clip.place ?? null,
      trip: o?.trip ?? clip.trip ?? null,
      clips: [],
    };
    day.clips.push(clip);
    days.set(key, day);
  }
  return [...days.values()].sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'));
}

export function stats(c: SkiCollection = skiCollection) {
  const shown = showcaseClips(c);
  return {
    clips: shown.length,
    days: skiDays(c).length,
    categories: categories(c).length,
    seconds: shown.reduce((s, x) => s + x.durationS, 0),
  };
}
