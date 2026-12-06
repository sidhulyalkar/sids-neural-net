import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';

const seed = JSON.parse(readFileSync(new URL('../data/sensory-cortex/seed.json', import.meta.url), 'utf8')) as {
  schemaVersion: number;
  environments: { id: string; geometryMeasured: boolean; publicMediaApproved: boolean; devices: string[] }[];
  pc: { id: string; historicalConfigurationVerified: boolean; parts: { id: string; parentId: string; exactSku: string | null; referenceUrls: string[]; verificationNeeded: string[] }[] };
  devices: { id: string; control: string; status: string }[];
};

test('sensory seed keeps stable IDs and valid containment/references', () => {
  assert.equal(seed.schemaVersion, 1);
  const ids = new Set(seed.devices.map(d => d.id));
  assert.equal(ids.size, seed.devices.length);
  assert.equal(new Set(seed.pc.parts.map(p => p.id)).size, seed.pc.parts.length);
  assert.equal(new Set(seed.environments.map(e => e.id)).size, seed.environments.length);
  assert.ok(ids.has(seed.pc.id));
  for (const e of seed.environments) {
    assert.equal(e.geometryMeasured, false);
    assert.equal(e.publicMediaApproved, false);
    for (const id of e.devices) assert.ok(ids.has(id), id);
  }
  assert.equal(seed.pc.historicalConfigurationVerified, false);
  for (const p of seed.pc.parts) {
    assert.equal(p.parentId, seed.pc.id);
    assert.equal(p.exactSku, null);
    assert.ok(p.verificationNeeded.length);
    for (const url of p.referenceUrls) assert.equal(new URL(url).protocol, 'https:');
  }
});

test('autonomous devices are not represented as controllable', () => {
  for (const id of ['galaxy-light', 'light-bar']) {
    assert.equal(seed.devices.find(d => d.id === id)?.control, 'autonomous-native');
  }
  assert.equal(seed.devices.find(d => d.id === 'subwoofer')?.status, 'proposed');
});
