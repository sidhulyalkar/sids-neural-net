import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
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

test('days run oldest first, named by place: album titles and trips never reach the page', () => {
  const days = skiDays(fixture);
  assert.deepEqual(days.map((d) => [d.title, d.date, d.clips.map((c) => c.id)]), [
    ['Alta', '2026-02-01', ['b', 'a']],
    ['Alta', '2026-02-03', ['d', 'e']],
  ]);
  const withFriend = loadCollection({
    ...JSON.parse(JSON.stringify(fixture)),
    outings: [{ id: 'o1', title: 'Ski trip with Franklin', place: 'Sierra at Tahoe', trip: 'Ski trip with Franklin', date: '2026-02-01', clips: 3 }],
    clips: fixture.clips.map((c) => ({ ...c, title: 'Ski trip with Franklin', trip: 'Ski trip with Franklin' })),
    reel: { video: '/ski/reel.mp4', poster: '/ski/reel.jpg', durationS: 20, chapters: [{ startS: 0, title: 'Skiing, 2026-02-01 (Sierra at Tahoe, Ski trip with Franklin)' }, { startS: 9, title: 'odd' }] },
  });
  assert.doesNotMatch(JSON.stringify(withFriend), /Franklin/);
  assert.deepEqual(withFriend.reel?.chapters.map((c) => c.title), ['Sierra at Tahoe · Feb 1', 'Ski day']);
});

test('the shipped collection holds no album titles', () => {
  const raw = JSON.parse(readFileSync(join(process.cwd(), 'src/data/skiCollection.json'), 'utf8'));
  for (const x of [...raw.clips, ...raw.outings]) assert.ok(!('title' in x) && !('trip' in x), JSON.stringify(x).slice(0, 80));
  for (const ch of raw.reel?.chapters ?? []) assert.doesNotMatch(ch.title, /\(/);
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

const hasFfmpeg = ['ffmpeg', 'ffprobe'].every((bin) => {
  try {
    execFileSync(bin, ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
});

test('the importer drops album titles and the reel’s chapter names', { skip: hasFfmpeg ? false : 'needs ffmpeg/ffprobe' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'klip-ski-'));
  const out = join(dir, 'public');
  try {
    mkdirSync(join(dir, 'media'));
    const meta = join(dir, 'chapters.txt');
    writeFileSync(meta, ';FFMETADATA1\n[CHAPTER]\nTIMEBASE=1/1000\nSTART=0\nEND=1000\ntitle=Skiing, 2026-02-28 (Sierra at Tahoe, Ski trip with Franklin)\n');
    for (const name of ['c1', 'reel']) {
      execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=c=white:s=64x36:d=1', ...(name === 'reel' ? ['-i', meta, '-map_chapters', '1'] : []),
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-y', join(dir, 'media', `${name}.mp4`)]);
      execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=c=white:s=64x36', '-frames:v', '1', '-y', join(dir, 'media', `${name}.jpg`)]);
    }
    const outing = { id: 'o1', title: 'Ski trip with Franklin', place: 'Sierra at Tahoe', trip: 'Ski trip with Franklin', date: '2026-02-28', clips: 1 };
    writeFileSync(join(dir, 'collection.json'), JSON.stringify({
      version: 'klip-site-collection-v1', sport: 'ski', sportName: 'Skiing',
      taxonomy: { version: 'klip-site-taxonomy-v2', categories: ['speed'], failure: ['crash'] },
      outings: [outing],
      reel: { video: 'media/reel.mp4', poster: 'media/reel.jpg', durationS: 1, chapters: [{ startS: 0, title: 'Skiing, 2026-02-28 (Sierra at Tahoe, Ski trip with Franklin)' }] },
      clips: [{ ...clip('c1'), outing: 'o1', date: '2026-02-28', title: outing.title, trip: outing.trip, place: outing.place, labels: ['speed'], video: 'media/c1.mp4', poster: 'media/c1.jpg' }],
    }));
    const dataJson = join(dir, 'skiCollection.json');
    execFileSync('python3', ['scripts/import-klip-ski.py', '--collection', dir, '--media-out', out, '--media-base', '/ski', '--data-json', dataJson], { encoding: 'utf8' });
    const written = readFileSync(dataJson, 'utf8');
    assert.doesNotMatch(written, /Franklin/);
    assert.equal(JSON.parse(written).reel.chapters[0].title, 'Sierra at Tahoe · Feb 28');
    const probe = execFileSync('ffprobe', ['-v', 'error', '-show_chapters', '-of', 'json', join(out, 'reel.mp4')], { encoding: 'utf8' });
    assert.deepEqual(JSON.parse(probe).chapters, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
