import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  parseSensorySeed,
  PRIVATE_SOURCE_MEDIA_TOKEN,
  projectSeedCatalog,
  publicDocumentIssues,
} from '../lib/sensory-cortex/contracts';

const evidenceDir = new URL('../docs/sensory-cortex/evidence/', import.meta.url);
const seedUrl = new URL('../data/sensory-cortex/seed.json', import.meta.url);
const raw = JSON.parse(readFileSync(seedUrl, 'utf8'));
const seed = parseSensorySeed(raw);
const catalog = projectSeedCatalog(seed);

const evidenceText = readdirSync(evidenceDir)
  .filter((name) => name.endsWith('.md'))
  .map((name) => readFileSync(new URL(name, evidenceDir), 'utf8'))
  .join('\n');

const part = (id: string) => {
  const found = seed.pc.parts.find((candidate) => candidate.id === id);
  assert.ok(found, id);
  return found;
};

test('LU-04 seed parses and public documents reject private fields', () => {
  assert.equal(publicDocumentIssues(raw).length, 0);
  assert.equal(publicDocumentIssues(seed).length, 0);
  assert.equal(publicDocumentIssues(catalog).length, 0);
  assert.equal(seed.pc.historicalConfigurationVerified, false);
  for (const environment of seed.environments) {
    assert.equal(environment.geometryMeasured, false);
    assert.equal(environment.publicMediaApproved, false);
  }
  assert.equal(JSON.stringify(raw).includes(PRIVATE_SOURCE_MEDIA_TOKEN), false);
  assert.equal(evidenceText.includes(PRIVATE_SOURCE_MEDIA_TOKEN), false);
});

test('no exact SKU is recorded without verified-installation', () => {
  for (const item of seed.pc.parts) {
    assert.equal(item.exactSku, null, item.id);
    assert.notEqual(item.status, 'verified-installation');
    assert.ok(item.verificationNeeded.length > 0);
  }
  for (const component of catalog.components) {
    assert.equal(component.exactSku.value, null);
    assert.equal(component.exactSku.status, 'unknown');
    for (const reference of component.references) {
      assert.equal(reference.provesInstallation, false);
      assert.equal(reference.linkChecked, false);
      assert.notEqual(reference.documentKind, 'verified-installed-manual');
    }
  }
});

test('new manuals stay family references and unknown parts stay unlinked', () => {
  const enclosure = part('case');
  assert.equal(
    enclosure.referenceUrls[0],
    'https://www.corsair.com/ww/en/p/pc-cases/cc-9011213-ww/icue-5000x-rgb-tempered-glass-mid-tower-atx-pc-smart-case-white-cc-9011213-ww',
  );
  assert.ok(enclosure.referenceUrls.includes('https://assets.corsair.com/image/upload/corsairmedia/sys_master/productcontent/WW_5000X_RGB_QSG_WEB_AA.pdf'));
  assert.match(enclosure.notes, /248 mm/);
  assert.match(enclosure.notes, /not measured|Neither width is an installed measurement/);

  const gpu = part('gpu');
  assert.ok(gpu.referenceUrls.includes('https://www.nvidia.com/content/geforce-gtx/GEFORCE_RTX_3070_Ti_USER_GUIDE_v01.pdf'));
  assert.ok(gpu.verificationNeeded.includes('board partner'));

  const board = part('board');
  assert.ok(board.referenceUrls.includes('https://dlcdnets.asus.com/pub/ASUS/mb/SocketAM4/ROG_STRIX_B450_F_GAMING/E14401_ROG_STRIX_B450-F_GAMING_UM_WEB.pdf'));
  assert.equal(board.referenceUrls.some((url) => url.toLowerCase().includes('gaming-ii')), false);

  const cpu = part('cpu');
  assert.equal(cpu.status, 'owner-reported');
  assert.match(cpu.notes, /2024/);
  assert.equal(cpu.referenceUrls.some((url) => url.includes('5600x.html')), false);

  const memory = part('ram');
  assert.ok(memory.verificationNeeded.includes('memory type'));
  assert.equal(part('ssd').referenceUrls.length, 0);
  assert.equal(part('hdd').referenceUrls.length, 0);
  assert.equal(part('psu').status, 'unknown');
  assert.equal(part('psu').referenceUrls.length, 0);
  assert.equal(part('cooler').status, 'unknown');
  assert.equal(part('cooler').referenceUrls.length, 0);

  assert.ok(part('wifi').referenceUrls.includes('https://www.tp-link.com/us/support/faq/2053/'));
  assert.equal(JSON.stringify(raw).includes('drive.google.com'), false);

  for (const item of seed.pc.parts) {
    for (const url of item.referenceUrls) {
      assert.equal(new URL(url).protocol, 'https:');
      assert.ok(evidenceText.includes(url), url);
    }
  }
  const lucas = catalog.components.find((component) => component.id === 'lucas');
  assert.equal(lucas?.references[0]?.documentKind, 'character-reference');
});

test('galaxy light and the light bar stay autonomous', () => {
  for (const id of ['galaxy-light', 'light-bar']) {
    const device = seed.devices.find((candidate) => candidate.id === id);
    assert.equal(device?.control, 'autonomous-native');
    const projected = catalog.devices.find((candidate) => candidate.id === id);
    assert.equal(projected?.control.mode, 'autonomous-native');
    assert.equal(projected?.control.acceptsCentralCommand, false);
  }
});

test('the unresolved queue lists the owner checks and keeps evidence classes apart', () => {
  assert.match(evidenceText, /Owner statements/);
  assert.match(evidenceText, /Historical video/);
  assert.match(evidenceText, /Manufacturer-family references/);
  assert.match(evidenceText, /board partner/i);
  assert.match(evidenceText, /GAMING II/);
  assert.match(evidenceText, /5600X/);
  assert.match(evidenceText, /memory type/i);
  assert.match(evidenceText, /2 TB SSD/);
  assert.match(evidenceText, /500 GB HDD/);
  assert.match(evidenceText, /TP-Link/);
  assert.match(evidenceText, /Strimer Plus V2/);
  assert.match(evidenceText, /PSU/);
  assert.match(evidenceText, /[Cc]ooler/);
  assert.match(evidenceText, /Lucas/);
  assert.match(evidenceText, /autonomous/);
  assert.match(evidenceText, /2026-12-06/);
  assert.match(evidenceText, /linkChecked/);
});
