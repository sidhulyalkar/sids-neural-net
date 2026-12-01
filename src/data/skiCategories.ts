/**
 * How each of Adventure-Klip's ski ticks reads on the site. No footage data here, so client
 * components can import it without pulling the collection into the browser bundle.
 */

export type SkiCategory = {
  /** Klip's tick id, e.g. "jump" */
  id: string;
  /** URL segment, e.g. "air" */
  slug: string;
  title: string;
  kicker: string;
  blurb: string;
};

/**
 * How each of Klip's ski ticks reads on the site. Order follows Klip's taxonomy; a tick Klip
 * adds later without copy here still gets a plain page.
 */
const CATEGORY_COPY: Record<string, Omit<SkiCategory, 'id'>> = {
  speed: { slug: 'speed', title: 'Speed', kicker: 'fall line', blurb: 'Pointed and committed: the runs where the wind gets loud.' },
  jump: { slug: 'air', title: 'Air', kicker: 'off the ground', blurb: 'Kickers, rollers, cat-track lips: anything that left the snow.' },
  park: { slug: 'park', title: 'Park', kicker: 'terrain park', blurb: 'Rails, boxes and park lines.' },
  halfpipe: { slug: 'halfpipe', title: 'Halfpipe', kicker: 'wall to wall', blurb: 'Laps in the pipe.' },
  powder: { slug: 'powder', title: 'Powder', kicker: 'deep days', blurb: 'Fresh snow, face shots and the quiet that comes with it.' },
  trees: { slug: 'trees', title: 'Trees', kicker: 'glades', blurb: 'Threading the glades.' },
  steep: { slug: 'steeps', title: 'Steeps', kicker: 'pitch', blurb: 'Chutes and steep faces.' },
  friend: { slug: 'with-friends', title: 'With friends', kicker: 'crew', blurb: 'Following, chasing and filming the people I ski with.' },
  full_run: { slug: 'full-runs', title: 'Full runs', kicker: 'top to bottom', blurb: 'Whole runs, uncut.' },
  scenery: { slug: 'scenery', title: 'Scenery', kicker: 'the view', blurb: 'Where the mountains were the point.' },
};

export const YARD_SALE_PATH = '/photography/ski/yard-sale';

export function categoryFor(id: string): SkiCategory {
  const copy = CATEGORY_COPY[id];
  if (copy) return { id, ...copy };
  const title = id.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  return { id, slug: id.replace(/_/g, '-'), title, kicker: 'category', blurb: '' };
}

