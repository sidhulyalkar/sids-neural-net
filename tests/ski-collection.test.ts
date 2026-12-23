import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import {
  categories,
  categoryBySlug,
  categoryFor,
  clipsIn,
  loadCollection,
  picks,
  showcaseClips,
  skiCollection,
  skiDays,
  stats,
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
    categories: ['speed', 'jump', 'park', 'powder', 'new_thing', 'friend'],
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
    clip('f', { rank: 6, stars: 5, best: true, labels: ['speed', 'friend'] }),
  ],
});

test('falls and friend clips never reach any public list, even from an older file', () => {
  assert.deepEqual(showcaseClips(fixture).map((c) => c.id), ['b', 'd', 'a', 'e']);
  for (const list of [picks(fixture), ...categories(fixture).map((c) => clipsIn(c.id, fixture)), ...skiDays(fixture).map((d) => d.clips)]) {
    assert.ok(list.every((c) => !c.failure && !c.labels.includes('friend')));
  }
  assert.ok(!categories(fixture).some((c) => c.id === 'friend'));
  assert.equal(stats(fixture).clips, 4);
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

test('there is no falls page: no route, no link, nothing in the sitemap or nav', () => {
  assert.ok(!existsSync(join(process.cwd(), 'app/photography/ski/yard-sale')));
  for (const file of ['app/sitemap.ts', 'src/data/siteNav.ts', 'components/ski/SkiChrome.tsx']) {
    assert.ok(!readFileSync(join(process.cwd(), file), 'utf8').includes('yard-sale'), file);
  }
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
