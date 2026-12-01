import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import {
  categories,
  categoryBySlug,
  categoryFor,
  clipsIn,
  failureClips,
  loadCollection,
  picks,
  showcaseClips,
  skiCollection,
  skiDays,
  stats,
  YARD_SALE_PATH,
} from '../src/data/ski';

const clip = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  rank: 1,
  sport: 'ski',
  outing: 'o1',
  date: '2026-02-01',
  title: 'First chair',
  place: 'Alta',
  trip: 'Utah week',
  stars: 3,
  best: false,
  purpose: 'keep',
  labels: [],
  failure: false,
  labelSource: 'owner',
  durationS: 6,
  width: 1920,
  height: 1080,
  video: `/ski/${id}.mp4`,
  poster: `/ski/${id}.jpg`,
  ...over,
});

const fixture = loadCollection({
  version: 'klip-site-collection-v1',
  sport: 'ski',
  taxonomy: {
    version: 'klip-site-taxonomy-v1',
    categories: ['speed', 'jump', 'park', 'powder', 'new_thing'],
    failure: ['crash'],
  },
  outings: [
    { id: 'o2', title: 'Powder day', place: 'Alta', trip: 'Utah week', date: '2026-02-03', clips: 2 },
    { id: 'o1', title: 'First chair', place: 'Alta', trip: 'Utah week', date: '2026-02-01', clips: 3 },
  ],
  clips: [
    clip('a', { rank: 4, stars: 4, labels: ['speed'] }),
    clip('b', { rank: 1, best: true, stars: 5, labels: ['speed', 'jump'] }),
    clip('c', { rank: 2, stars: 3, labels: ['jump'], failure: true }),
    clip('d', { rank: 3, outing: 'o2', date: '2026-02-03', stars: 5, labels: ['powder', 'new_thing'] }),
    clip('e', { rank: 5, outing: 'o2', date: '2026-02-03', stars: null, labels: [] }),
  ],
});

test('crashes never reach the public lists, only the yard sale', () => {
  assert.deepEqual(showcaseClips(fixture).map((c) => c.id), ['b', 'd', 'a', 'e']);
  assert.deepEqual(failureClips(fixture).map((c) => c.id), ['c']);
  for (const list of [picks(fixture), ...categories(fixture).map((c) => clipsIn(c.id, fixture)), ...skiDays(fixture).map((d) => d.clips)]) {
    assert.ok(list.every((c) => !c.failure));
  }
  assert.equal(stats(fixture).failures, 1);
});

test('picks are starred best first, then five-star clips', () => {
  assert.deepEqual(picks(fixture).map((c) => c.id), ['b', 'd']);
  assert.deepEqual(picks(fixture, 1).map((c) => c.id), ['b']);
});

test('categories follow the taxonomy, skip empty ones, and keep a page for unknown ticks', () => {
  const cats = categories(fixture);
  assert.deepEqual(cats.map((c) => [c.id, c.count]), [['speed', 2], ['jump', 1], ['powder', 1], ['new_thing', 1]]);
  // the jump category only counts the landed one; its cover is the best clip
  assert.equal(cats[1].cover.id, 'b');
  assert.equal(categoryFor('jump').slug, 'air');
  assert.equal(categoryFor('new_thing').slug, 'new-thing');
  assert.equal(categoryBySlug('air', fixture)?.id, 'jump');
  assert.equal(categoryBySlug('yard-sale', fixture), undefined);
});

test('days run oldest first and carry roster titles', () => {
  const days = skiDays(fixture);
  assert.deepEqual(days.map((d) => [d.title, d.clips.map((c) => c.id)]), [
    ['First chair', ['b', 'a']],
    ['Powder day', ['d', 'e']],
  ]);
});

test('the shipped collection parses and slugs are unique and not the yard sale', () => {
  assert.equal(skiCollection.sport, 'ski');
  const slugs = skiCollection.taxonomy.categories.map((id) => categoryFor(id).slug);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(!slugs.includes('yard-sale'));
});

test('the yard sale stays unlisted: noindex, out of the sitemap and the nav', () => {
  const page = readFileSync(join(process.cwd(), 'app/photography/ski/yard-sale/page.tsx'), 'utf8');
  assert.match(page, /index:\s*false/);
  const sitemap = readFileSync(join(process.cwd(), 'app/sitemap.ts'), 'utf8');
  assert.ok(!sitemap.includes('yard-sale'));
  const nav = readFileSync(join(process.cwd(), 'src/data/siteNav.ts'), 'utf8');
  assert.ok(!nav.includes('yard-sale'));
  assert.equal(YARD_SALE_PATH, '/photography/ski/yard-sale');
});

test('a collection with a model label source is refused', () => {
  assert.throws(() =>
    loadCollection({
      version: 'klip-site-collection-v1',
      sport: 'ski',
      taxonomy: { version: 'x', categories: [], failure: [] },
      outings: [],
      clips: [clip('m', { labelSource: 'model' })],
    })
  );
});
