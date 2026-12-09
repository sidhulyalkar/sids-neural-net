import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  AUTONOMOUS_DEVICE_IDS,
  ControlCapabilitySchema,
  evaluateDeviceCommand,
  experiencePolicy,
  ExperiencePolicySchema,
  historicalUcsdRoomFixture,
  parseSensorySeed,
  projectSeedCatalog,
  publicDocumentIssues,
  RenderBudgetSchema,
  renderBudgetPolicy,
  RoomSceneFixtureSchema,
  SensoryCatalogSchema,
  SensorySeedSchema,
  SENSORY_CONTRACT_VERSION,
  SENSORY_SEED_SCHEMA_VERSION,
} from '../lib/sensory-cortex/contracts';
import type { SensorySeed } from '../lib/sensory-cortex/contracts';

const seed = parseSensorySeed(JSON.parse(readFileSync(new URL('../data/sensory-cortex/seed.json', import.meta.url), 'utf8')));
const catalog = projectSeedCatalog(seed);

function cloneSeed(): SensorySeed {
  return structuredClone(seed);
}

test('seed.json parses as sensory-cortex.v1 and projects a public catalog', () => {
  assert.equal(seed.schemaVersion, SENSORY_SEED_SCHEMA_VERSION);
  assert.equal(catalog.contractVersion, SENSORY_CONTRACT_VERSION);
  assert.equal(catalog.historicalConfigurationVerified, false);
  assert.equal(catalog.signalEdges.length, 0);
  assert.equal(catalog.powerEdges.length, 0);
  assert.equal(publicDocumentIssues(seed).length, 0);
  assert.equal(publicDocumentIssues(catalog).length, 0);
  assert.equal(JSON.stringify(catalog).includes('gpio'), false);
  assert.equal(JSON.stringify(catalog).includes('voltageVolts'), false);
});

test('component hierarchy is acyclic, unmeasured, and free of invented SKUs', () => {
  const ids = new Set(catalog.components.map((component) => component.id));
  assert.equal(ids.size, catalog.components.length);
  for (const component of catalog.components) {
    assert.equal(component.parentId, catalog.exhibitRootId);
    assert.equal(component.exactSku.value, null);
    assert.equal(component.exactSku.status, 'unknown');
    assert.equal(component.installedDimensionsMm.value, null);
    assert.equal(component.localTransform, null);
    for (const reference of component.references) {
      assert.equal(reference.provesInstallation, false);
      assert.equal(reference.linkChecked, false);
      assert.notEqual(reference.documentKind, 'verified-installed-manual');
    }
  }
  const cpu = catalog.components.find((component) => component.id === 'cpu');
  const psu = catalog.components.find((component) => component.id === 'psu');
  const cooler = catalog.components.find((component) => component.id === 'cooler');
  assert.equal(cpu?.evidenceStatus, 'owner-reported');
  assert.match(cpu?.notes ?? '', /2024/);
  assert.equal(psu?.evidenceStatus, 'unknown');
  assert.equal(cooler?.evidenceStatus, 'unknown');
  const ram = catalog.components.find((component) => component.id === 'ram');
  assert.equal(JSON.stringify(ram).includes('capacityGb'), false);
});

test('case family envelope is distinguishable from an installed measurement', () => {
  const enclosure = catalog.components.find((component) => component.id === 'case');
  assert.ok(enclosure?.manufacturerFamilyEnvelopeMm);
  assert.equal(enclosure?.manufacturerFamilyEnvelopeMm?.provesInstallation, false);
  assert.equal(enclosure?.manufacturerFamilyEnvelopeMm?.axisOrder, 'unverified');
  assert.equal(enclosure?.manufacturerFamilyEnvelopeMm?.status, 'manufacturer-family-reference');
  assert.equal(enclosure?.installedDimensionsMm.value, null);
  assert.equal(enclosure?.references[0]?.documentKind, 'manufacturer-family-reference');
  const lucas = catalog.components.find((component) => component.id === 'lucas');
  assert.equal(lucas?.references[0]?.documentKind, 'character-reference');
});

test('historical and current computers stay separate, and autonomous lights are not commanded', () => {
  const ucsd = catalog.environments.find((environment) => environment.id === 'ucsd-v1');
  const home = catalog.environments.find((environment) => environment.id === 'home-v2');
  assert.ok(ucsd && home);
  assert.equal(ucsd.geometryMeasured, false);
  assert.equal(home.geometryMeasured, false);
  assert.ok(ucsd.deviceIds.includes('historical-pc'));
  assert.equal(ucsd.deviceIds.includes('pc-01'), false);
  assert.equal(ucsd.deviceIds.includes('light-bar'), false);
  assert.ok(home.deviceIds.includes('pc-01'));
  assert.equal(home.deviceIds.includes('historical-pc'), false);
  for (const id of AUTONOMOUS_DEVICE_IDS) {
    const device = catalog.devices.find((candidate) => candidate.id === id);
    assert.equal(device?.control.mode, 'autonomous-native');
    assert.equal(device?.control.acceptsCentralCommand, false);
    assert.equal(device?.control.inputMechanism, 'unknown');
    for (const channel of ['simulation', 'physical'] as const) {
      const result = evaluateDeviceCommand(catalog, { deviceId: id, channel, kind: 'set-frame' });
      assert.equal(result.accepted, false, `${id} ${channel}`);
    }
  }
  const strip = evaluateDeviceCommand(catalog, { deviceId: 'perimeter-led', channel: 'simulation', kind: 'set-frame' });
  assert.equal(strip.accepted, true);
  const physicalStrip = evaluateDeviceCommand(catalog, { deviceId: 'perimeter-led', channel: 'physical', kind: 'set-color' });
  assert.equal(physicalStrip.accepted, false);
  const gpio = evaluateDeviceCommand(catalog, { deviceId: 'perimeter-led', channel: 'simulation', kind: 'gpio-write' });
  assert.equal(gpio.accepted, false);
  const nanoleaf = evaluateDeviceCommand(catalog, { deviceId: 'nanoleaf-wall', channel: 'simulation', kind: 'set-frame' });
  assert.equal(nanoleaf.accepted, false);
});

test('historical room fixture has deterministic camera seed and no invented poses', () => {
  const scene = RoomSceneFixtureSchema.parse(historicalUcsdRoomFixture);
  assert.equal(scene.camera.seed, 20261206);
  assert.equal(scene.camera.positionM, null);
  assert.equal(scene.geometryMeasured, false);
  assert.equal(scene.led.representation, 'instanced-mesh');
  assert.equal(scene.led.pixelCount, null);
  assert.equal(scene.objects.find((object) => object.id === 'hex-panels')?.count, 7);
  assert.equal(scene.objects.find((object) => object.id === 'pc-exterior')?.deviceId, 'historical-pc');
  assert.equal(scene.objects.some((object) => object.deviceId === 'light-bar'), false);
  assert.equal(scene.objects.every((object) => object.transform === null), true);
  const serialized = JSON.stringify(scene).toLowerCase();
  assert.equal(serialized.includes('samsung'), false);
  assert.equal(serialized.includes('dell'), false);
  RenderBudgetSchema.parse(renderBudgetPolicy);
  ExperiencePolicySchema.parse(experiencePolicy);
});

test('seed schema rejects duplicate ids, cycles, dangling refs, SKU claims, and central control of autonomous lights', () => {
  const duplicate = cloneSeed();
  duplicate.devices.push({ ...duplicate.devices[0] });
  assert.match(failure(duplicate), /duplicate device id/);

  const cycle = cloneSeed();
  const enclosure = cycle.pc.parts.find((part) => part.id === 'case');
  const gpu = cycle.pc.parts.find((part) => part.id === 'gpu');
  assert.ok(enclosure && gpu);
  enclosure.parentId = 'gpu';
  gpu.parentId = 'case';
  assert.match(failure(cycle), /containment cycle/);

  const dangling = cloneSeed();
  dangling.pc.parts[0].parentId = 'missing-parent';
  assert.match(failure(dangling), /dangling parent/);

  const danglingDevice = cloneSeed();
  danglingDevice.environments[0].devices.push('not-a-device');
  assert.match(failure(danglingDevice), /dangling device reference/);

  const sku = cloneSeed();
  sku.pc.parts[0].exactSku = 'CC-9011213-WW';
  assert.match(failure(sku), /exact SKU requires verified-installation/);

  const unknownSku = cloneSeed();
  const psu = unknownSku.pc.parts.find((part) => part.id === 'psu');
  assert.ok(psu);
  psu.exactSku = 'invented-psu';
  assert.match(failure(unknownSku), /unknown status cannot assert an exact SKU/);

  const http = cloneSeed();
  http.pc.parts[0].referenceUrls.push('http://example.com/manual');
  assert.match(failure(http), /https/);

  const commanded = cloneSeed();
  const galaxy = commanded.devices.find((device) => device.id === 'galaxy-light');
  assert.ok(galaxy);
  galaxy.control = 'direct-programmable-historical';
  assert.match(failure(commanded), /galaxy-light must be present and autonomous-native/);

  const measured = cloneSeed();
  measured.environments[0].geometryMeasured = true;
  assert.match(failure(measured), /measured geometry/);

  const approved = cloneSeed();
  approved.environments[0].publicMediaApproved = true;
  assert.match(failure(approved), /public media/);

  const verifiedHistory = cloneSeed();
  verifiedHistory.pc.historicalConfigurationVerified = true;
  assert.match(failure(verifiedHistory), /historical configuration verified/);

  const extra = cloneSeed() as SensorySeed & { serial: string };
  extra.serial = 'secret';
  assert.equal(SensorySeedSchema.safeParse(extra).success, false);
});

test('catalog schema rejects autonomous command edges, invented power, and unsafe public fields', () => {
  const commanded = structuredClone(catalog);
  commanded.signalEdges.push({
    id: 'edge-galaxy',
    fromDeviceId: 'raspberry-pi',
    toDeviceId: 'galaxy-light',
    transport: 'unknown',
    direction: 'forward',
    certainty: 'unknown',
    evidenceIds: [],
  });
  assert.equal(SensoryCatalogSchema.safeParse(commanded).success, false);

  const powered = structuredClone(catalog);
  powered.powerEdges.push({
    id: 'edge-power',
    fromDeviceId: 'raspberry-pi',
    toDeviceId: 'perimeter-led',
    voltageVolts: 5,
    currentAmps: null,
    certainty: 'unknown',
    evidenceIds: [],
  });
  assert.equal(SensoryCatalogSchema.safeParse(powered).success, false);

  const autonomous = {
    mode: 'autonomous-native' as const,
    programmaticControl: true,
    acceptsCentralCommand: true,
    physicalIo: 'disabled' as const,
    inputMechanism: 'unknown' as const,
    verificationStatus: 'owner-reported' as const,
  };
  assert.equal(ControlCapabilitySchema.safeParse(autonomous).success, false);

  const leaked = structuredClone(catalog) as typeof catalog & { serial: string };
  leaked.serial = 'ABC123';
  assert.ok(publicDocumentIssues(leaked).some((issue) => issue.includes('forbidden public field')));

  const posed = structuredClone(historicalUcsdRoomFixture);
  posed.objects[0].transform = {
    translationM: [Number.NaN, 0, 0],
    rotationRad: [0, 0, 0],
    approximation: true,
  };
  assert.equal(RoomSceneFixtureSchema.safeParse(posed).success, false);

  const oversized = RenderBudgetSchema.safeParse({ ...renderBudgetPolicy, maxDevicePixelRatio: 2 });
  assert.equal(oversized.success, false);
});

function failure(input: unknown): string {
  const parsed = SensorySeedSchema.safeParse(input);
  assert.equal(parsed.success, false);
  if (parsed.success) return '';
  return parsed.error.issues.map((issue) => issue.message).join('\n');
}
