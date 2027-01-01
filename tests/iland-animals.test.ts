import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { ILAND_ROUTE, ilandAnimals, ilandFor, realHref, wildlensEvidence } from '../src/data/ilandAnimals';
import { journal, marineSpecies } from '../src/data/marineEncounters';
import { reefMoments } from '../src/data/marineJournal';
import { wildAnimals } from '../src/data/wildAnimals';

const root = process.cwd();
const worldFiles = ['lib/world', 'components/world']
  .map((d) => join(root, d))
  .filter((d) => existsSync(d))
  .flatMap((d) => readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && /\.(ts|tsx|mjs)$/.test(f.name)).map((f) => join(f.parentPath, f.name)));
const hasWorld = existsSync(join(root, 'lib/world/rayPassage.ts'));

test('every real encounter in the iLand table is on this site', () => {
  const marine = new Set(marineSpecies.map((s) => s.id));
  const wild = new Set(wildAnimals.map((a) => a.id));
  const reef = new Set(Object.values(reefMoments).flat().map((m) => m.id));
  const anchors = new Set(journal().flatMap((c) => c.entries.map((e) => e.anchor)));
  for (const a of ilandAnimals) {
    assert.ok(a.real.length, `${a.iland} has no real encounter`);
    for (const r of a.real) {
      const known = r.kind === 'marine' ? marine : r.kind === 'wild' ? wild : reef;
      assert.ok(known.has(r.id), `${a.iland}: no ${r.kind} animal ${r.id}`);
      if (r.kind === 'marine') assert.ok(anchors.has(r.id) || marineSpecies.find((s) => s.id === r.id)?.filmedOnly, `${a.iland}: ${realHref(r)} lands nowhere`);
    }
  }
  const ids = ilandAnimals.map((a) => a.iland);
  assert.equal(new Set(ids).size, ids.length);
});

test('links to iLand appear only when the world is part of the site', () => {
  assert.equal(ILAND_ROUTE, existsSync(join(root, 'app/world/page.tsx')) ? '/world' : null);
  if (!ILAND_ROUTE) assert.deepEqual(ilandFor('marine', 'eagle_ray'), []);
  const ray = ilandFor('marine', 'eagle_ray', '/world');
  assert.deepEqual(ray.map((r) => r.href), ['/world?wildlens=1']); // explicitly registered southern eagle rays
  assert.deepEqual(ilandFor('wild', 'sloth', '/world').map((r) => r.href), ['/world?wildlens=1']);
  assert.deepEqual(ilandFor('wild', 'bald-eagle', '/world').map(r=>r.iland), ['field-bald-eagle']);
  assert.deepEqual(ilandFor('wild', 'unknown-animal', '/world'), []);
  for (const animal of wildAnimals) {
    const links = ilandFor('wild',animal.id,'/world');
    assert.ok(links.some(link=>link.wildlens && link.href==='/world?wildlens=1'),animal.id);
  }
  assert.deepEqual(ilandFor('marine', 'hawksbill_turtle', '/world').map((r) => r.iland), ['lagoon-sea-turtle']);
});

test('WildLens evidence comes from the same table, in its v1 contract shape', () => {
  assert.deepEqual(wildlensEvidence('eagle-ray'), { kind: 'marine', marineId: 'eagle_ray', relationship: 'group' });
  assert.deepEqual(wildlensEvidence('american-pika'), { kind: 'photo', archiveId: 'american-pika', confidence: 'sure', relationship: 'taxon' });
  assert.deepEqual(wildlensEvidence('snowshoe-hare'), { kind: 'none' }); // in the world, never met for real
});

test('with iLand present: every animal exists in the world, and WildLens agrees with the table', { skip: hasWorld ? false : 'iLand is not on this branch' }, () => {
  const code = worldFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const a of ilandAnimals) assert.ok(code.includes(`"${a.iland}"`) || code.includes(`'${a.iland}'`), `${a.iland} is not in the world`);
  const catalog = join(root, 'lib/world/wildlens/pilotCatalog.ts');
  if (existsSync(catalog)) {
    const src = readFileSync(catalog, 'utf8');
    for (const a of ilandAnimals.filter((x) => x.wildlens)) assert.ok(src.includes(`'${a.iland}'`) || src.includes(`"${a.iland}"`), `${a.iland} is not registered with WildLens`);
  }
});

test('archive photo confidence is independent of in-world taxonomic relationship', () => {
  for(const a of ilandAnimals){
    const evidence=wildlensEvidence(a.iland);
    if(evidence.kind==='photo'){
      assert.equal(evidence.confidence,wildAnimals.find(w=>w.id===evidence.archiveId)?.confidence);
      assert.equal(evidence.relationship,a.relationship);
    }
  }
  assert.deepEqual(wildlensEvidence('sloth'),{kind:'photo',archiveId:'sloth',confidence:'likely',relationship:'group'});
  assert.deepEqual(ilandFor('wild','california-sea-lion','/world').map(r=>r.href),['/world?wildlens=1']);
});
