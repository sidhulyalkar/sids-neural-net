import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  PRIVATE_SOURCE_MEDIA_TOKEN,
  SENSORY_CONTRACT_VERSION,
  parseSensorySeed,
  projectSeedCatalog,
} from '../lib/sensory-cortex/contracts';
import type { SensoryCatalog } from '../lib/sensory-cortex/contracts';
import {
  boundsForView,
  buildPcAssembly,
  cameraForView,
  componentBounds,
  positionForView,
  selectionFromMesh,
  visibleInView,
} from '../components/sensory-cortex/luma/pc/assembly';
import { createDisposeBag } from '../components/sensory-cortex/luma/pc/disposeBag';
import { PC_GPU_BUDGET, adaptPcQuality, bloomForTier, devicePixelRatioCap, glassMode, lightRig } from '../components/sensory-cortex/luma/pc/quality';
import { PC_MATERIAL_IDS, PC_VIEWS } from '../components/sensory-cortex/luma/pc/types';
import { VIEW_TRANSITION_MS, mixVec3, viewBlend } from '../components/sensory-cortex/luma/pc/viewMotion';

const seed = parseSensorySeed(JSON.parse(readFileSync(new URL('../data/sensory-cortex/seed.json', import.meta.url), 'utf8')));
const catalog = projectSeedCatalog(seed);

function freezeDeep(value: unknown) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return;
  Object.freeze(value);
  for (const child of Object.values(value)) freezeDeep(child);
}

test('every catalog component has a mesh and exact SKUs stay null', () => {
  const frozen = structuredClone(catalog);
  freezeDeep(frozen);
  const assembly = buildPcAssembly(frozen);
  assert.equal(assembly.contractVersion, SENSORY_CONTRACT_VERSION);
  const meshIds = new Set(assembly.nodes.map((entry) => entry.meshId));
  assert.equal(meshIds.size, assembly.nodes.length);
  for (const component of frozen.components) {
    assert.equal(component.exactSku.value, null);
    assert.equal(component.exactSku.status, 'unknown');
    assert.equal(component.installedDimensionsMm.value, null);
    assert.equal(component.localTransform, null);
    assert.ok(assembly.nodes.some((entry) => entry.catalogId === component.id), component.id);
    assert.equal(assembly.notesByCatalogId[component.id]?.includes(PRIVATE_SOURCE_MEDIA_TOKEN), false);
  }
  for (const entry of assembly.nodes) {
    assert.ok(PC_MATERIAL_IDS.includes(entry.materialId), entry.materialId);
    assert.ok(frozen.components.some((component) => component.id === entry.catalogId));
    assert.ok((entry.cableSamplesM?.length ?? 0) <= PC_GPU_BUDGET.maxCableSamples);
  }
});

test('case family envelope is presentation scale and is not copied into installed dimensions', () => {
  const assembly = buildPcAssembly(catalog);
  const frame = assembly.caseFrame;
  const enclosure = catalog.components.find((component) => component.id === 'case');
  assert.ok(frame);
  assert.ok(enclosure?.manufacturerFamilyEnvelopeMm);
  assert.equal(frame.widthM, (enclosure.manufacturerFamilyEnvelopeMm?.widthMm ?? 0) / 1000);
  assert.equal(frame.heightM, (enclosure.manufacturerFamilyEnvelopeMm?.heightMm ?? 0) / 1000);
  assert.equal(frame.depthM, (enclosure.manufacturerFamilyEnvelopeMm?.depthMm ?? 0) / 1000);
  assert.equal(frame.axisOrder, 'unverified');
  assert.equal(frame.provesInstallation, false);
  assert.equal(frame.copiedToInstalledDimensions, false);
  assert.equal(frame.bottomFaceYM, 0);
  assert.equal(enclosure.installedDimensionsMm.value, null);
  const bottom = assembly.nodes.find((entry) => entry.meshId === 'case-bottom');
  assert.ok(bottom);
  assert.equal(bottom.positionM[1] - bottom.sizeM[1] / 2, 0);
  assert.equal(bottom.positionM[0], 0);
  assert.equal(bottom.positionM[2], 0);
  const gpu = assembly.nodes.find((entry) => entry.meshId === 'gpu');
  assert.ok(gpu);
  assert.equal(gpu.scaleSource, 'illustrative-placeholder');
  assert.notEqual(gpu.sizeM[0], frame.widthM);
  assert.notEqual(gpu.sizeM[1], frame.heightM);
  assert.notEqual(gpu.sizeM[2], frame.depthM);
});

test('exploded offsets are presentation-only and do not change installed poses', () => {
  const assembly = buildPcAssembly(catalog);
  const gpu = assembly.nodes.find((entry) => entry.meshId === 'gpu');
  const glass = assembly.nodes.find((entry) => entry.meshId === 'case-glass');
  assert.ok(gpu && glass);
  const installed = [gpu.positionM[0], gpu.positionM[1], gpu.positionM[2]];
  Object.freeze(gpu.positionM);
  Object.freeze(gpu.explodedOffsetM);
  const exploded = positionForView(gpu, 'exploded');
  assert.deepEqual([...gpu.positionM], installed);
  assert.notDeepEqual(exploded, installed);
  assert.equal(exploded[2], installed[2] + gpu.explodedOffsetM[2]);
  assert.equal(visibleInView(glass, 'exterior'), true);
  assert.equal(visibleInView(glass, 'exploded'), true);
  assert.equal(visibleInView(glass, 'cutaway'), false);
  for (const component of catalog.components) assert.equal(component.localTransform, null);
});

test('front rings, storage schematics, Lucas, and unknown parts keep their evidence limits', () => {
  const assembly = buildPcAssembly(catalog);
  const rings = assembly.nodes.filter((entry) => entry.meshId.startsWith('front-fans-ring-'));
  assert.deepEqual(rings.map((entry) => entry.meshId), ['front-fans-ring-1', 'front-fans-ring-2', 'front-fans-ring-3']);
  assert.equal(selectionFromMesh(assembly, 'front-fans-ring-2')?.catalogId, 'front-fans');
  for (const id of ['ssd', 'hdd'] as const) {
    const entry = assembly.nodes.find((candidate) => candidate.catalogId === id);
    assert.equal(entry?.schematic, true);
    assert.equal(entry?.scaleSource, 'schematic');
  }
  const lucas = assembly.nodes.filter((entry) => entry.catalogId === 'lucas');
  assert.ok(lucas.length >= 1);
  assert.ok(lucas.every((entry) => entry.provenance === 'original-procedural'));
  assert.match(assembly.notesByCatalogId.lucas, /not a game model/i);
  assert.match(assembly.notesByCatalogId.psu, /unknown/i);
  assert.match(assembly.notesByCatalogId.cooler, /unknown/i);
  const extra = structuredClone(catalog) as SensoryCatalog;
  const donor = extra.components[0];
  extra.components.push({
    ...donor,
    id: 'daughter-card',
    name: 'Unspecified expansion card',
    role: 'Unknown',
    manufacturerFamilyEnvelopeMm: null,
    notes: '',
    references: [],
  });
  const withUnknown = buildPcAssembly(extra);
  const placeholder = withUnknown.nodes.find((entry) => entry.catalogId === 'daughter-card');
  assert.equal(placeholder?.placeholder, true);
  assert.equal(placeholder?.provenance, 'neutral-placeholder');
  assert.match(placeholder?.callout ?? '', /placeholder/i);
});

test('view changes snap under reduced motion and cameras fit the bounds', () => {
  assert.equal(viewBlend(0, true), 1);
  assert.equal(viewBlend(VIEW_TRANSITION_MS / 2, true), 1);
  assert.equal(viewBlend(0, false), 0);
  assert.equal(viewBlend(VIEW_TRANSITION_MS, false), 1);
  const mid = viewBlend(VIEW_TRANSITION_MS / 2, false);
  assert.ok(mid > 0 && mid < 1);
  assert.deepEqual(mixVec3([0, 0, 0], [2, 4, 6], 0.5), [1, 2, 3]);
  const assembly = buildPcAssembly(catalog);
  const exterior = cameraForView(assembly, 'exterior', { aspect: 1.6 });
  const exploded = cameraForView(assembly, 'exploded', { aspect: 1.6 });
  const cutaway = cameraForView(assembly, 'cutaway', { aspect: 1.3 });
  const portrait = cameraForView(assembly, 'exterior', { aspect: 0.55 });
  assert.ok(boundsForView(assembly, 'exploded').radius >= boundsForView(assembly, 'exterior').radius);
  const exteriorBounds = boundsForView(assembly, 'exterior');
  assert.deepEqual(exterior.target, exteriorBounds.center);
  assert.deepEqual(cutaway.target, boundsForView(assembly, 'cutaway').center);
  const fullDistance = Math.hypot(
    exterior.position[0] - exterior.target[0],
    exterior.position[1] - exterior.target[1],
    exterior.position[2] - exterior.target[2],
  );
  const portraitDistance = Math.hypot(
    portrait.position[0] - portrait.target[0],
    portrait.position[1] - portrait.target[1],
    portrait.position[2] - portrait.target[2],
  );
  assert.ok(portraitDistance > fullDistance);
  const gpuBounds = componentBounds(assembly, 'gpu', 'exterior');
  assert.ok(gpuBounds);
  const focused = cameraForView(assembly, 'exterior', { aspect: 1.6, focus: gpuBounds });
  const focusDistance = Math.hypot(
    focused.position[0] - focused.target[0],
    focused.position[1] - focused.target[1],
    focused.position[2] - focused.target[2],
  );
  assert.ok(focusDistance < fullDistance);
  const front = assembly.nodes.find((entry) => entry.meshId === 'case-front-plate');
  const fan = assembly.nodes.find((entry) => entry.meshId === 'front-fans-ring-1');
  assert.ok(front && fan);
  assert.deepEqual(front.explodedOffsetM, fan.explodedOffsetM);
  for (const pose of [exterior, exploded, cutaway, portrait]) {
    for (const value of [...pose.position, ...pose.target, pose.fov]) assert.equal(Number.isFinite(value), true);
  }
  assert.deepEqual(PC_VIEWS, ['exterior', 'cutaway', 'exploded', 'rear']);
});

test('render budget stays inside the contract cap and disposal is repeatable', () => {
  assert.ok(PC_GPU_BUDGET.maxDevicePixelRatio <= 1.5);
  assert.ok(PC_GPU_BUDGET.maxRealtimeLights <= 4);
  assert.equal(PC_GPU_BUDGET.bloom, 'selective');
  for (const tier of ['high', 'medium', 'low'] as const) {
    assert.ok(devicePixelRatioCap(tier) <= 1.5);
    for (const lighting of ['daylight', 'night'] as const) {
      for (const view of PC_VIEWS) {
        assert.ok(lightRig(tier, lighting, view).length <= 4);
      }
    }
  }
  assert.equal(glassMode('low'), 'alpha');
  assert.equal(glassMode('high'), 'physical');
  assert.equal(bloomForTier('high'), 'selective');
  assert.equal(bloomForTier('low'), 'off');
  assert.equal(bloomForTier('medium'), 'off');
  assert.equal(adaptPcQuality('high', 40), 'medium');
  assert.equal(adaptPcQuality('medium', 40), 'low');
  assert.equal(adaptPcQuality('low', 10), 'low');
  const bag = createDisposeBag();
  let calls = 0;
  bag.add({ dispose: () => { calls += 1; } });
  bag.dispose();
  bag.dispose();
  assert.equal(calls, 1);
  assert.equal(bag.disposed, true);
  assert.equal(bag.size, 0);
});

test('the dev harness stays unlisted and rejects a foreign contract version', () => {
  const page = readFileSync(new URL('../app/sensory-cortex/luma/dev/pc/page.tsx', import.meta.url), 'utf8');
  const api = readFileSync(new URL('../components/sensory-cortex/luma/pc/types.ts', import.meta.url), 'utf8');
  const docs = readFileSync(new URL('../docs/sensory-cortex/artifacts/lu-02/API.md', import.meta.url), 'utf8');
  const luma = readFileSync(new URL('../app/sensory-cortex/luma/page.tsx', import.meta.url), 'utf8');
  assert.match(page, /index:\s*false/);
  assert.match(api, /onSelectCatalogId/);
  assert.match(docs, /onSelectCatalogId/);
  assert.equal(luma.includes('luma/dev/pc'), false);
  assert.throws(() => buildPcAssembly({ ...catalog, contractVersion: 'other' as typeof catalog.contractVersion }));
});
