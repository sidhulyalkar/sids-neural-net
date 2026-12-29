/**
 * Run before publishing the Visual Cortex release to the live site: `npm run check:release`.
 * It is not part of CI, because it checks content Sid has to supply (his ski selection), not code.
 * Exits non-zero, listing every gap, until each page has what it needs.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ILAND_ROUTE } from '../src/data/ilandAnimals';
import { journal } from '../src/data/marineEncounters';
import { adventures, reefMoments } from '../src/data/marineJournal';

const root = process.cwd();
const gaps: string[] = [];
const ok: string[] = [];

const ski = JSON.parse(readFileSync(join(root, 'src/data/skiCollection.json'), 'utf8')) as {
  clips: { video?: string; poster?: string }[];
  labelSnapshot: string | null;
};
if (!ski.clips.length) gaps.push('ski: no clips selected yet (run Klip `collection --sport ski`, then scripts/import-klip-ski.py)');
else {
  ok.push(`ski: ${ski.clips.length} clips`);
  if (!ski.labelSnapshot) gaps.push('ski: the collection names no label snapshot');
  for (const c of ski.clips) for (const f of [c.video, c.poster]) if (f?.startsWith('/') && !existsSync(join(root, 'public', f))) gaps.push(`ski: missing ${f}`);
}

const entries = journal().flatMap((c) => c.entries);
const media = [
  ...entries.flatMap((e) => e.clips.flatMap((c) => [c.video, c.poster])),
  ...Object.values(reefMoments).flat().flatMap((m) => [m.video, m.poster]),
  ...Object.values(adventures).flat().flatMap((a) => (a.photos ?? []).map((p) => p.src)),
].filter((f) => f.startsWith('/'));
const missing = media.filter((f) => !existsSync(join(root, 'public', f)));
if (missing.length) gaps.push(`marine: missing ${missing.join(', ')}`);
else ok.push(`marine: ${entries.length} entries, ${media.length} files`);

if (ILAND_ROUTE && !existsSync(join(root, 'app/world/page.tsx'))) gaps.push(`iLand: ILAND_ROUTE is ${ILAND_ROUTE} but /world is not on this branch`);
ok.push(ILAND_ROUTE ? `iLand: linked at ${ILAND_ROUTE}` : 'iLand: not part of this release, so no iLand links are drawn');

for (const line of ok) console.log(`ok   ${line}`);
for (const line of gaps) console.log(`GAP  ${line}`);
if (gaps.length) {
  console.log(`\nNot ready to publish: ${gaps.length} gap${gaps.length > 1 ? 's' : ''}.`);
  process.exit(1);
}
console.log('\nReady to publish.');
