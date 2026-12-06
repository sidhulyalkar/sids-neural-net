import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import {
  experiencePolicy,
  parseSensorySeed,
  PRIVATE_SOURCE_MEDIA_TOKEN,
  projectSeedCatalog,
  type SensoryCatalog,
} from '@/lib/sensory-cortex/contracts';
import { buildSensoryHubModel, HUB_INSIGHT, HISTORICAL_HEX_PANEL_OBSERVATION } from '@/components/sensory-cortex/hub/narrative';

const seed = parseSensorySeed(JSON.parse(readFileSync(new URL('../data/sensory-cortex/seed.json', import.meta.url), 'utf8')));
const catalog = projectSeedCatalog(seed);

function hubSource(): string {
  const hubDir = 'components/sensory-cortex/hub';
  const files = readdirSync(hubDir)
    .filter((name) => name.endsWith('.ts') || name.endsWith('.tsx'))
    .map((name) => readFileSync(join(hubDir, name), 'utf8'));
  return [readFileSync('app/sensory-cortex/page.tsx', 'utf8'), ...files].join('\n');
}

function storyText(model: ReturnType<typeof buildSensoryHubModel>): string {
  return model.luma.paragraphs.map((paragraph) => paragraph.text).join('\n');
}

test('hub narrative keeps the insight, the metaphor, and the four routes', () => {
  const model = buildSensoryHubModel(catalog, experiencePolicy);
  assert.equal(model.insight, HUB_INSIGHT);
  assert.equal(model.insight, 'From signals to sensations.');
  assert.match(model.metaphor, /portfolio metaphor/i);
  assert.match(model.metaphor, /not a claim about Sid's measured neural anatomy/);
  assert.deepEqual(model.branches.map((branch) => branch.href), [
    '/photography',
    '/rotation',
    '/sensory-cortex/luma',
    '/perceptual-cortex',
  ]);
  assert.deepEqual(model.branches.map((branch) => branch.accent), ['cyan', 'violet', 'rose', 'rose']);
  assert.equal(model.luma.entryHref, '/sensory-cortex/luma');
  assert.equal(model.policyNotes.archiveHref, '/archive');
  for (const href of ['/photography', '/rotation', '/perceptual-cortex', '/archive'] as const) {
    assert.equal(experiencePolicy.preservedRoutes.includes(href), true);
  }
  assert.equal(experiencePolicy.lazyCanvasRoutes[0], '/sensory-cortex/luma');
  assert.equal(catalog.contractVersion, 'sensory-cortex.v1');
});

test('luma entry copies catalog facts and leaves gaps labeled', () => {
  const model = buildSensoryHubModel(catalog, experiencePolicy);
  const ucsd = catalog.environments.find((environment) => environment.id === 'ucsd-v1');
  const home = catalog.environments.find((environment) => environment.id === 'home-v2');
  assert.ok(ucsd);
  assert.ok(home);
  assert.deepEqual(model.luma.ucsd.devices.map((device) => device.id), ucsd.deviceIds);
  assert.deepEqual(model.luma.home.devices.map((device) => device.id), home.deviceIds);
  assert.equal(model.luma.ucsd.devices.some((device) => device.id === 'neurosky'), false);
  assert.equal(model.luma.ucsd.devices.some((device) => device.id === 'raspberry-pi'), false);
  assert.equal(model.luma.ucsd.devices.some((device) => device.id === 'light-bar'), false);
  assert.equal(model.luma.home.devices.some((device) => device.id === 'light-bar'), true);
  assert.equal(model.luma.ucsd.geometryMeasured, false);
  assert.equal(model.luma.ucsd.publicMediaApproved, false);
  assert.equal(model.luma.ucsd.evidenceNote, ucsd.evidenceNote);
  assert.equal(model.luma.home.evidenceNote, home.evidenceNote);
  assert.equal(model.luma.historicalConfigurationVerified, false);
  assert.equal(model.luma.signalEdgeCount, 0);
  assert.equal(model.luma.powerEdgeCount, 0);
  assert.equal(model.luma.unknownSkuCount, catalog.components.length);
  assert.equal(model.luma.hexPanelCount, HISTORICAL_HEX_PANEL_OBSERVATION);
  assert.equal(model.luma.hexPanelCount, 7);
  assert.match(model.luma.panelTallyCaption, /not their position/);
  assert.match(model.luma.panelTallyCaption, /not measured/);

  for (const fact of [...model.luma.ucsd.devices, ...model.luma.home.devices]) {
    const source = catalog.devices.find((device) => device.id === fact.id);
    assert.ok(source);
    assert.equal(fact.name, source.name);
    assert.equal(fact.presence, source.presence);
    assert.equal(fact.controlMode, source.control.mode);
    assert.equal(fact.acceptsCentralCommand, source.control.acceptsCentralCommand);
  }

  const galaxy = model.luma.ucsd.devices.find((device) => device.id === 'galaxy-light');
  assert.equal(galaxy?.acceptsCentralCommand, false);
  const story = storyText(model);
  assert.match(story, /eSense is not a direct measurement of mind state/);
  assert.match(story, /DancyPi/);
  assert.match(story, /NeuroSky EEG is not a member of the UCSD room snapshot \(ucsd-v1\)/);
  assert.match(story, /Original Raspberry Pi is not a member of the UCSD room snapshot \(ucsd-v1\)/);
  assert.match(story, /Original Raspberry Pi is a member of the current-home snapshot \(home-v2\)/);
  assert.match(story, /unconfirmed/);
  assert.match(story, /not a verified connection/);
  assert.match(story, /Historical owner video, ~44 seconds\. External arrangement only\./);
  assert.match(story, /Geometry measured: no/);
  assert.match(story, /Public media approved: no/);
  assert.match(story, /not interchangeable/);
  assert.match(story, /Historical configuration verified: no/);
  assert.match(story, /A shared musical stimulus is not the same thing as one controller/);
  assert.match(story, /Central command is not accepted/);
  assert.equal(model.luma.unknowns.some((item) => item.id === 'led-pixel-count' && /Unknown/.test(item.state)), true);
  assert.equal(model.luma.unknowns.some((item) => item.id === 'strip-power' && /omitted/.test(item.state)), true);
  assert.match(JSON.stringify(model), /Creative Pebble V2 or V3/);
  assert.doesNotMatch(story, /gpio/i);
  assert.doesNotMatch(story, /\b\d+(\.\d+)?\s*(V|volts|A|amps)\b/i);
  assert.equal(JSON.stringify(model).includes(PRIVATE_SOURCE_MEDIA_TOKEN), false);
});

test('hub source mounts no canvas, adds no layout, and has no essential motion', () => {
  assert.equal(existsSync('app/sensory-cortex/layout.tsx'), false);
  const source = hubSource();
  assert.match(source, /parseSensorySeed/);
  assert.match(source, /projectSeedCatalog/);
  assert.match(source, /experiencePolicy/);
  assert.match(source, /motion-reduce:transition-none/);
  assert.doesNotMatch(source, /@react-three\/|from 'three'|from "three"|<canvas|framer-motion|\banimate-/);
  assert.equal(source.includes(PRIVATE_SOURCE_MEDIA_TOKEN), false);
  assert.doesNotMatch(source, /gpio/i);
  assert.match(source, /This hub has no camera and no animated lighting/);
});

test('hub narrative rejects a contract version other than sensory-cortex.v1', () => {
  assert.throws(
    () => buildSensoryHubModel({ ...catalog, contractVersion: 'sensory-cortex.v0' } as unknown as SensoryCatalog, experiencePolicy),
    /sensory-cortex\.v1/,
  );
});
