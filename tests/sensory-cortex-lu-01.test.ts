import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';
import {
  evaluateDeviceCommand,
  historicalUcsdRoomFixture,
  parseSensorySeed,
  projectSeedCatalog,
  renderBudgetPolicy,
  RoomSceneFixtureSchema,
} from '../lib/sensory-cortex/contracts';
import { referenceCameraFromSeed } from '../components/sensory-cortex/luma/scene/camera';
import { disposeRenderer, disposeSceneResources } from '../components/sensory-cortex/luma/scene/dispose';
import {
  GALAXY_HUE_RATE,
  galaxySelfDrivenSample,
  keyboardKeySample,
  perimeterStripSample,
  resolveCameraMode,
  resolveLightingMotion,
  STRIP_WAVE_RATE,
} from '../components/sensory-cortex/luma/scene/drivers';
import { buildEstimatedHistoricalRoom, hexPanelCells } from '../components/sensory-cortex/luma/scene/layout';
import { buildPerimeterLedSamples, fullPerimeterPath, LED_REPRESENTATION } from '../components/sensory-cortex/luma/scene/leds';
import { adaptQualityTier, clampDevicePixelRatio, qualityTiers, REALTIME_LIGHT_COUNT } from '../components/sensory-cortex/luma/scene/quality';
import { selectionFromObjectId } from '../components/sensory-cortex/luma/scene/selection';

const sceneDir = new URL('../components/sensory-cortex/luma/scene/', import.meta.url);
const sceneSource = readdirSync(sceneDir)
  .filter((name) => name.endsWith('.ts') || name.endsWith('.tsx'))
  .map((name) => readFileSync(new URL(name, sceneDir), 'utf8'))
  .join('\n');
const devDir = new URL('../app/sensory-cortex/luma/dev/room/', import.meta.url);
const devPage = readFileSync(new URL('page.tsx', devDir), 'utf8');
const devSource = readdirSync(devDir)
  .filter((name) => name.endsWith('.ts') || name.endsWith('.tsx'))
  .map((name) => readFileSync(new URL(name, devDir), 'utf8'))
  .join('\n');
const seed = parseSensorySeed(JSON.parse(readFileSync(new URL('../data/sensory-cortex/seed.json', import.meta.url), 'utf8')));
const catalog = projectSeedCatalog(seed);

test('historical fixture still parses and the estimated room does not mutate it', () => {
  const before = structuredClone(historicalUcsdRoomFixture);
  const estimated = buildEstimatedHistoricalRoom();
  assert.equal(RoomSceneFixtureSchema.parse(historicalUcsdRoomFixture).camera.seed, 20261206);
  assert.deepEqual(historicalUcsdRoomFixture, before);
  assert.equal(estimated.contractVersion, 'sensory-cortex.v1');
  assert.equal(estimated.geometryMeasured, false);
  assert.equal(estimated.origin, 'unmeasured');
  assert.equal(estimated.camera.seed, 20261206);
  assert.equal(estimated.camera.positionM, null);
  assert.equal(estimated.camera.targetM, null);
  assert.equal(estimated.led.representation, 'instanced-mesh');
  assert.equal(estimated.led.pixelCount, null);
  assert.equal(estimated.objects.some((object) => object.deviceId === 'light-bar'), false);
  assert.equal(estimated.objects.find((object) => object.id === 'hex-panels')?.count, 7);
  assert.equal(estimated.objects.find((object) => object.id === 'pc-exterior')?.deviceId, 'historical-pc');
  for (const object of estimated.objects) {
    assert.equal(object.placementStatus, 'estimated');
    assert.equal(object.transform?.approximation, true);
    assert.equal(object.transform?.translationM.every((value) => Number.isFinite(value)), true);
  }
  const serialized = JSON.stringify(estimated).toLowerCase();
  assert.equal(serialized.includes('samsung'), false);
  assert.equal(serialized.includes('dell'), false);
  assert.throws(() => buildEstimatedHistoricalRoom({ ...historicalUcsdRoomFixture, contractVersion: 'other' as 'sensory-cortex.v1' }));
});

test('camera seed, hex count, and strip samples stay estimated and bounded', () => {
  const pose = referenceCameraFromSeed(historicalUcsdRoomFixture.camera.seed);
  assert.equal(pose.seed, 20261206);
  assert.equal(pose.approximation, true);
  assert.equal(pose.label, 'estimated');
  assert.deepEqual(referenceCameraFromSeed(20261206), pose);
  assert.notDeepEqual(referenceCameraFromSeed(1).positionM, pose.positionM);
  assert.equal(hexPanelCells().length, 7);
  assert.equal(LED_REPRESENTATION, 'instanced');
  const full = fullPerimeterPath();
  const samples = buildPerimeterLedSamples(80);
  assert.ok(samples.length >= 2 && samples.length <= full.length);
  assert.deepEqual(buildPerimeterLedSamples(80), samples);
  const xs = samples.map((point) => point[0]);
  const zs = samples.map((point) => point[2]);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 1);
  assert.ok(Math.max(...zs) - Math.min(...zs) > 0.5);
  for (const point of samples) {
    assert.equal(point.every((value) => Number.isFinite(value) && Math.abs(value) < 50), true);
  }
  assert.match(sceneSource, /instancedMesh/);
  assert.equal(sceneSource.includes('PerceptualCortexCanvas'), false);
  assert.equal(sceneSource.includes('evaluateDeviceCommand'), false);
});

test('galaxy light has no command frame and moves on its own clock', () => {
  const galaxy = catalog.devices.find((device) => device.id === 'galaxy-light');
  assert.equal(galaxy?.control.mode, 'autonomous-native');
  assert.equal(galaxy?.control.acceptsCentralCommand, false);
  for (const channel of ['simulation', 'physical'] as const) {
    const result = evaluateDeviceCommand(catalog, { deviceId: 'galaxy-light', channel, kind: 'set-frame' });
    assert.equal(result.accepted, false);
  }
  assert.equal(galaxySelfDrivenSample.length, 3);
  const stopped = galaxySelfDrivenSample(4, 5, 'stopped');
  const stoppedLater = galaxySelfDrivenSample(4, 9, 'stopped');
  assert.deepEqual(stopped, stoppedLater);
  const playing = galaxySelfDrivenSample(4, 3, 'playing');
  assert.notDeepEqual(playing.color, perimeterStripSample(4, 40, 3, 'playing'));
  assert.notEqual(GALAXY_HUE_RATE, STRIP_WAVE_RATE);
  const keys = keyboardKeySample(2, 20, 1, 'playing');
  assert.equal(keys.every((channel) => channel >= 0 && channel <= 1.2), true);
  assert.equal(resolveLightingMotion(true, false), 'stopped');
  assert.equal(resolveLightingMotion(false, true), 'stopped');
  assert.equal(resolveLightingMotion(false, false), 'playing');
  assert.equal(resolveCameraMode(true), 'snap');
});

test('quality tiers respect the render budget and disposal is idempotent', () => {
  assert.ok(REALTIME_LIGHT_COUNT <= renderBudgetPolicy.maxRealtimeLights);
  assert.equal(REALTIME_LIGHT_COUNT, 2);
  for (const tier of Object.values(qualityTiers)) {
    assert.ok(tier.dpr <= renderBudgetPolicy.maxDevicePixelRatio);
    assert.ok(tier.bloom === 'selective' || tier.bloom === 'off');
    assert.ok(tier.ledSamples > 0);
  }
  assert.equal(clampDevicePixelRatio(3), 1.5);
  assert.equal(clampDevicePixelRatio(0.2), 1);
  assert.equal(adaptQualityTier('high', 40), 'medium');
  assert.equal(adaptQualityTier('medium', 40), 'low');
  assert.equal(adaptQualityTier('medium', 12), 'medium');
  const pc = selectionFromObjectId('pc-exterior');
  assert.equal(pc?.pcAnchor, 'historical-pc');
  assert.equal(pc?.deviceId, 'historical-pc');
  assert.equal(pc?.approximation, true);
  assert.equal(selectionFromObjectId('galaxy-projection')?.pcAnchor, null);
  assert.equal(selectionFromObjectId('missing'), null);

  const scene = new THREE.Scene();
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshStandardMaterial();
  scene.add(new THREE.Mesh(geometry, material));
  const first = disposeSceneResources(scene);
  const second = disposeSceneResources(scene);
  assert.equal(first.geometries, 1);
  assert.equal(first.materials, 1);
  assert.equal(second.geometries, 0);
  assert.equal(second.materials, 0);
  const renderer = { dispose() { this.calls += 1; }, calls: 0 };
  assert.equal(disposeRenderer(renderer), true);
  assert.equal(disposeRenderer(renderer), false);
  assert.equal(renderer.calls, 1);

  assert.match(devSource, /ssr:\s*false/);
  assert.match(devPage, /index:\s*false/);
  assert.match(sceneSource, /visibilitychange/);
  assert.match(sceneSource, /historical-pc/);
});
