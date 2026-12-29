import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  AUTONOMOUS_DEVICE_IDS,
  evaluateDeviceCommand,
  experiencePolicy,
  parseSensorySeed,
  projectSeedCatalog,
  publicDocumentIssues,
  SENSORY_CONTRACT_VERSION,
} from '../lib/sensory-cortex/contracts';
import { educationForPart } from '../components/sensory-cortex/luma/interaction/education';
import {
  parentLumaState,
  parseLumaSearchParams,
  serializeLumaSearchParams,
} from '../components/sensory-cortex/luma/interaction/urlState';
import { COMPOSITION, STRIP } from '../components/sensory-cortex/luma/scene/composition';
import { fullPerimeterPath, LED_REPRESENTATION } from '../components/sensory-cortex/luma/scene/leds';
import { adaptQualityTier, adaptQualityTierAllowingRecovery } from '../components/sensory-cortex/luma/scene/quality';
import { adaptPcQuality, adaptPcQualityAllowingRecovery } from '../components/sensory-cortex/luma/pc/quality';
import { pcFocusCameraFromSeed, referenceCameraFromSeed } from '../components/sensory-cortex/luma/scene/camera';
import { visitorReferences } from '../components/sensory-cortex/luma/interaction/references';
import { buildPcAssembly, cameraForView } from '../components/sensory-cortex/luma/pc/assembly';
import { ribbonFrames } from '../components/sensory-cortex/luma/pc/ribbon';

const seed = parseSensorySeed(JSON.parse(readFileSync(new URL('../data/sensory-cortex/seed.json', import.meta.url), 'utf8')));
const catalog = projectSeedCatalog(seed);
const catalogIds = catalog.components.map((component) => component.id);

function readTree(dir: string): string {
  return readdirSync(dir)
    .filter((name) => name.endsWith('.ts') || name.endsWith('.tsx'))
    .map((name) => readFileSync(join(dir, name), 'utf8'))
    .join('\n');
}

test('deep links parse view, part, and reject unknown catalog ids', () => {
  const parsed = parseLumaSearchParams({ view: 'pc', part: 'gpu', mode: 'exploded' }, catalogIds);
  assert.equal(parsed.view, 'pc');
  assert.equal(parsed.part, 'gpu');
  assert.equal(parsed.mode, 'exploded');
  assert.equal(parsed.select, 'pc-exterior');
  assert.equal(serializeLumaSearchParams(parsed), '?view=pc&mode=exploded&part=gpu');
  const unknown = parseLumaSearchParams({ view: 'pc', part: 'not-a-part' }, catalogIds);
  assert.equal(unknown.part, null);
  const room = parseLumaSearchParams({ select: 'pc-exterior' }, catalogIds);
  assert.equal(room.view, 'room');
  assert.equal(room.select, 'pc-exterior');
  assert.equal(serializeLumaSearchParams(room), '?select=pc-exterior');
});

test('rear cable view round-trips through pcView and the catalog keeps the Strimer label', () => {
  const rear = parseLumaSearchParams({ view: 'pc', pcView: 'rear' }, catalogIds);
  assert.equal(rear.view, 'pc');
  assert.equal(rear.mode, 'rear');
  assert.equal(serializeLumaSearchParams(rear), '?view=pc&pcView=rear');
  const fromMode = parseLumaSearchParams(new URLSearchParams('view=pc&mode=rear'), catalogIds);
  assert.equal(fromMode.mode, 'rear');
  const cables = catalog.components.find((component) => component.id === 'rgb-cables');
  assert.ok(cables);
  assert.equal(cables.name, 'Lian Li Strimer family (generation unverified)');
  assert.equal(cables.exactSku.value, null);
  const assembly = buildPcAssembly(catalog);
  const boardCable = assembly.nodes.find((entry) => entry.meshId === 'rgb-cables-board');
  const gpuCable = assembly.nodes.find((entry) => entry.meshId === 'rgb-cables-gpu');
  assert.equal(boardCable?.catalogId, 'rgb-cables');
  assert.equal(boardCable?.ribbon, true);
  assert.equal(boardCable?.strandCount, 24);
  assert.equal(boardCable?.cableWidthM, 0.04);
  assert.equal(gpuCable?.catalogId, 'rgb-cables');
  assert.equal(gpuCable?.ribbon, true);
  assert.equal(gpuCable?.strandCount, 10);
  const boardStart = boardCable?.cableSamplesM?.[0];
  const boardEnd = boardCable?.cableSamplesM?.at(-1);
  const gpuStart = gpuCable?.cableSamplesM?.[0];
  const gpuEnd = gpuCable?.cableSamplesM?.at(-1);
  const board = assembly.nodes.find((entry) => entry.meshId === 'board');
  const gpu = assembly.nodes.find((entry) => entry.meshId === 'gpu');
  assert.ok(board && gpu && boardStart && boardEnd && gpuStart && gpuEnd);
  assert.ok(boardStart[0] > board.positionM[0] - 0.01);
  assert.ok(boardStart[2] > 0.06);
  assert.ok(boardEnd[0] < board.positionM[0]);
  assert.ok(Math.abs(boardEnd[1] - board.positionM[1]) < 0.08);
  const boardZs = boardCable.cableSamplesM!.map((point) => point[2]);
  assert.ok(Math.max(...boardZs) - Math.min(...boardZs) > 0.04);
  assert.ok(boardCable.cableSamplesM!.some((point, index, samples) => {
    if (index === 0 || index === samples.length - 1) return false;
    const prev = samples[index - 1];
    const next = samples[index + 1];
    return (point[2] - prev[2]) * (next[2] - point[2]) < 0;
  }));
  assert.ok(gpuStart[1] < 0.17);
  assert.ok(gpuEnd[1] > gpu.positionM[1]);
  assert.ok(Math.abs(gpuEnd[2] - gpu.positionM[2]) < 0.12);
  assert.ok(assembly.nodes.some((entry) => entry.rearOnly && entry.hoverLabel === 'EPS / CPU power'));
  assert.ok(assembly.nodes.some((entry) => entry.rearOnly && entry.hoverLabel === '24-pin'));
  assert.ok(assembly.nodes.some((entry) => entry.rearOnly && entry.hoverLabel === 'GPU power'));
  assert.ok(assembly.nodes.some((entry) => entry.rearOnly && entry.hoverLabel === 'SATA to the drives'));
  assert.ok(assembly.nodes.some((entry) => entry.rearOnly && entry.hoverLabel === 'Front-panel headers'));
  assert.ok(assembly.nodes.some((entry) => entry.rearOnly && entry.hoverLabel === 'Fan and RGB headers'));
  assert.ok(assembly.nodes.some((entry) => entry.meshId === 'rear-grommet-24' && entry.kind === 'disc'));
  assert.ok(assembly.nodes.some((entry) => entry.meshId === 'rear-tie-1' && entry.rearOnly));
  assert.ok(assembly.nodes.some((entry) => entry.meshId === 'rear-hub' && entry.rearOnly));
  assert.ok(assembly.nodes.some((entry) => entry.meshId === 'rear-cutout-cpu' && entry.rearOnly));
  assert.ok(assembly.nodes.some((entry) => entry.meshId === 'rear-channel' && entry.rearOnly));
  assert.equal(assembly.nodes.find((entry) => entry.meshId === 'case-right')?.hideInRear, true);
  const rearPose = cameraForView(assembly, 'rear', { aspect: 1.04 });
  const tray = assembly.nodes.find((entry) => entry.meshId === 'rear-tray-face');
  assert.ok(tray);
  assert.ok(Math.abs(rearPose.target[1] - tray.positionM[1]) < 0.08);
  const trayHeight = tray.sizeM[1];
  const trayDepth = tray.sizeM[2];
  const distance = Math.hypot(
    rearPose.position[0] - rearPose.target[0],
    rearPose.position[1] - rearPose.target[1],
    rearPose.position[2] - rearPose.target[2],
  );
  const halfFov = Math.tan((rearPose.fov * Math.PI) / 360);
  const visibleHeight = 2 * distance * halfFov;
  const visibleWidth = visibleHeight * 1.04;
  const fill = Math.max(trayHeight / visibleHeight, trayDepth / visibleWidth);
  assert.ok(fill > 0.64 && fill < 0.78);
});

test('escape and back walk part, then PC, then room selection', () => {
  const part = parseLumaSearchParams({ view: 'pc', part: 'gpu' }, catalogIds);
  const cleared = parentLumaState(part);
  assert.equal(cleared.view, 'pc');
  assert.equal(cleared.part, null);
  const room = parentLumaState(cleared);
  assert.equal(room.view, 'room');
  assert.equal(room.select, 'pc-exterior');
  const overview = parentLumaState(room);
  assert.equal(overview.select, null);
});

test('documentation keeps exact SKUs null and does not invent variants', () => {
  for (const component of catalog.components) {
    assert.equal(component.exactSku.value, null);
    assert.equal(component.exactSku.status, 'unknown');
    const blurb = educationForPart(component.id, component.role);
    assert.equal(blurb.toLowerCase().includes('sku cc-'), false);
    assert.match(blurb, /./);
  }
  assert.equal(publicDocumentIssues(catalog).length, 0);
  assert.equal(catalog.contractVersion, SENSORY_CONTRACT_VERSION);
});

test('galaxy light and light bar stay autonomous and reject command frames', () => {
  assert.deepEqual([...AUTONOMOUS_DEVICE_IDS], ['galaxy-light', 'light-bar']);
  for (const deviceId of AUTONOMOUS_DEVICE_IDS) {
    const device = catalog.devices.find((entry) => entry.id === deviceId);
    assert.equal(device?.control.mode, 'autonomous-native');
    assert.equal(device?.control.acceptsCentralCommand, false);
    const result = evaluateDeviceCommand(catalog, { deviceId, channel: 'simulation', kind: 'set-frame' });
    assert.equal(result.accepted, false);
  }
});

test('LED strip sits on the wall and ceiling edge and stays instanced', () => {
  assert.equal(LED_REPRESENTATION, 'instanced');
  const path = fullPerimeterPath();
  assert.ok(path.length > 8);
  for (const point of path) {
    assert.ok(COMPOSITION.ceilingY - point[1] < 0.04, `strip y ${point[1]} too far from ceiling ${COMPOSITION.ceilingY}`);
    assert.ok(point[1] < COMPOSITION.ceilingY);
  }
  const back = path.filter((point) => Math.abs(point[2] - STRIP.backZ) < 1e-6);
  assert.ok(back.length > 4);
  for (const point of back) {
    assert.ok(Math.abs(point[2] - COMPOSITION.backWallZ) < 0.03);
  }
  const side = path.filter((point) => Math.abs(point[0] - STRIP.x1) < 1e-6);
  assert.ok(side.length > 2);
  for (const point of side) {
    assert.ok(COMPOSITION.rightWallX - point[0] < 0.03);
  }
});

test('quality can step back up after a recovered frame budget', () => {
  assert.equal(adaptQualityTier('medium', 12), 'medium');
  assert.equal(adaptPcQuality('low', 10), 'low');
  let room = adaptQualityTierAllowingRecovery('low', 12, 0);
  room = adaptQualityTierAllowingRecovery(room.tier, 12, room.fastWindows);
  room = adaptQualityTierAllowingRecovery(room.tier, 12, room.fastWindows);
  room = adaptQualityTierAllowingRecovery(room.tier, 12, room.fastWindows);
  assert.equal(room.tier, 'medium');
  let pc = adaptPcQualityAllowingRecovery('medium', 10, 3);
  assert.equal(pc.tier, 'high');
  pc = adaptPcQualityAllowingRecovery('high', 40, 0);
  assert.equal(pc.tier, 'medium');
});

test('PC focus camera is estimated and distinct from the overview', () => {
  const overview = referenceCameraFromSeed(20261206);
  const focus = pcFocusCameraFromSeed(20261206);
  assert.equal(focus.approximation, true);
  assert.notDeepEqual(focus.positionM, overview.positionM);
  assert.deepEqual(focus.targetM, [0.62, 1.02, -1.18]);
});

test('narrow room cameras pull back so the desk and tower stay framed', () => {
  const wide = referenceCameraFromSeed(20261206, 1.55);
  const narrow = referenceCameraFromSeed(20261206, 0.62);
  const wideDistance = Math.hypot(
    wide.positionM[0] - wide.targetM[0],
    wide.positionM[1] - wide.targetM[1],
    wide.positionM[2] - wide.targetM[2],
  );
  const narrowDistance = Math.hypot(
    narrow.positionM[0] - narrow.targetM[0],
    narrow.positionM[1] - narrow.targetM[1],
    narrow.positionM[2] - narrow.targetM[2],
  );
  assert.ok(narrowDistance > wideDistance);
  assert.ok(narrow.targetM[1] < wide.targetM[1]);
  const focus = pcFocusCameraFromSeed(20261206, 0.62);
  assert.ok(Math.abs(focus.targetM[0] - 0.8) < 0.05);
  assert.notDeepEqual(focus.positionM, pcFocusCameraFromSeed(20261206, 1.55).positionM);
  const focusDistance = Math.hypot(
    focus.positionM[0] - focus.targetM[0],
    focus.positionM[1] - focus.targetM[1],
    focus.positionM[2] - focus.targetM[2],
  );
  assert.ok(focusDistance > 1.6);
});

test('portrait exploded framing stays farther back than the landscape fit', () => {
  const assembly = buildPcAssembly(catalog);
  const landscape = cameraForView(assembly, 'exploded', { aspect: 1.55 });
  const portrait = cameraForView(assembly, 'exploded', { aspect: 0.55 });
  const distance = (pose: { position: number[]; target: number[] }) => Math.hypot(
    pose.position[0] - pose.target[0],
    pose.position[1] - pose.target[1],
    pose.position[2] - pose.target[2],
  );
  assert.ok(distance(portrait) > distance(landscape));
  assert.ok(distance(portrait) < 7.2);
});

test('Strimer ribbons keep one continuous width axis along the spline', () => {
  const assembly = buildPcAssembly(catalog);
  for (const meshId of ['rgb-cables-board', 'rgb-cables-gpu']) {
    const cable = assembly.nodes.find((entry) => entry.meshId === meshId);
    assert.ok(cable?.cableSamplesM && cable.cableSamplesM.length > 8);
    const frames = ribbonFrames(cable.cableSamplesM, -1);
    assert.equal(frames.length, cable.cableSamplesM.length);
    let minDot = 1;
    for (let index = 1; index < frames.length; index += 1) {
      const previous = frames[index - 1].side;
      const side = frames[index].side;
      const dot = previous[0] * side[0] + previous[1] * side[1] + previous[2] * side[2];
      minDot = Math.min(minDot, dot);
    }
    assert.ok(minDot > 0.92, `${meshId} width axis flipped or twisted (${minDot})`);
  }
  const boardCable = assembly.nodes.find((entry) => entry.meshId === 'rgb-cables-board');
  const gpuCable = assembly.nodes.find((entry) => entry.meshId === 'rgb-cables-gpu');
  assert.equal(boardCable?.cableWidthM, 0.04);
  assert.equal(gpuCable?.cableWidthM, 0.02);
  assert.equal(boardCable?.strandCount, 24);
  assert.ok((gpuCable?.strandCount ?? 0) >= 8 && (gpuCable?.strandCount ?? 0) <= 12);
});

test('no component renders duplicate reference URLs', () => {
  for (const component of catalog.components) {
    const rendered = visitorReferences(component.references);
    const urls = rendered.map((entry) => entry.url);
    assert.equal(new Set(urls).size, urls.length, `${component.id} repeats a reference URL`);
    const labels = rendered.map((entry) => entry.label);
    assert.equal(new Set(labels).size, labels.length, `${component.id} repeats a reference label`);
  }
  const cables = catalog.components.find((component) => component.id === 'rgb-cables');
  assert.ok(cables);
  const cableLinks = visitorReferences([
    ...cables.references,
    cables.references[0],
  ]);
  assert.equal(cableLinks.length, cables.references.length);
  assert.ok(cableLinks.every((entry) => entry.label === 'Product page' || entry.label.startsWith('Product page')));
  const page = readFileSync(new URL('../app/sensory-cortex/luma/page.tsx', import.meta.url), 'utf8');
  const experience = readFileSync(new URL('../components/sensory-cortex/luma/interaction/LumaExperience.tsx', import.meta.url), 'utf8');
  assert.match(page, /visitorReferences/);
  assert.match(experience, /visitorReferences/);
  assert.equal(page.includes('Official reference'), false);
});

test('family reference links use document labels and drop duplicate URLs', () => {
  const gpu = catalog.components.find((component) => component.id === 'gpu');
  assert.ok(gpu);
  const labels = visitorReferences([
    ...gpu.references,
    gpu.references[0],
  ]);
  assert.equal(labels.length, gpu.references.length);
  assert.equal(new Set(labels.map((entry) => entry.url)).size, labels.length);
  assert.ok(labels.some((entry) => entry.label === 'Product page' || entry.label.startsWith('Product page')));
  assert.ok(labels.some((entry) => entry.label === 'Manual (PDF)' || entry.label.startsWith('Manual')));
  const experience = readTree('components/sensory-cortex/luma/interaction');
  const exhibit = readFileSync(new URL('../components/sensory-cortex/luma/pc/PcExhibit.tsx', import.meta.url), 'utf8');
  assert.match(experience + exhibit, /Back to room/);
  assert.match(experience, /Reference pages describe the product family, not the exact installed part/);
  assert.equal(experience.includes('Link checks stay false'), false);
  assert.equal(experience.includes('Catalog {catalog.contractVersion}'), false);
});

test('public Luma page mounts one experience, keeps inventory, and hides capture chrome', () => {
  const page = readFileSync(new URL('../app/sensory-cortex/luma/page.tsx', import.meta.url), 'utf8');
  const layout = readFileSync(new URL('../app/sensory-cortex/luma/layout.tsx', import.meta.url), 'utf8');
  const experience = readTree('components/sensory-cortex/luma/interaction');
  const pcStage = readFileSync(new URL('../components/sensory-cortex/luma/pc/PcStage.tsx', import.meta.url), 'utf8');
  assert.match(page, /LumaExperience/);
  assert.match(page, /Accessible inventory/);
  assert.match(page, /historicalConfigurationVerified|exactSku/);
  assert.equal(page.includes('luma/dev/'), false);
  assert.match(layout, /data-gesture-ignore/);
  assert.match(layout, /Return home/);
  assert.match(experience, /ssr:\s*false/);
  assert.match(experience, /view === 'room'/);
  assert.match(experience, /PcExhibit/);
  assert.match(experience, /LumaRoomCanvas/);
  assert.equal(experience.includes('<Canvas'), false);
  assert.match(pcStage, /data-exploded-label/);
  assert.match(pcStage, /selectedCatalogId \?\? hoveredCatalogId/);
  assert.match(pcStage, /entry\.catalogId !== focusId/);
  assert.equal(pcStage.includes('window.innerWidth < 1024'), false);
  assert.match(experience, /detailPanel/);
  assert.match(experience, /sheet=\{narrow\}/);
  assert.match(pcStage, /toneMappingExposure = lighting === 'night' \? 0\.68 : 0\.78/);
  assert.equal(experiencePolicy.canvasCountPerRoute, 1);
  assert.equal(experience.includes('A2F59E80'), false);
  assert.equal(page.includes('gpio'), false);
});

test('PC view uses one header and hides visitor frame-time readouts', () => {
  const experience = readFileSync(new URL('../components/sensory-cortex/luma/interaction/LumaExperience.tsx', import.meta.url), 'utf8');
  const exhibit = readFileSync(new URL('../components/sensory-cortex/luma/pc/PcExhibit.tsx', import.meta.url), 'utf8');
  assert.match(experience, /state\.view === 'pc'/);
  assert.equal(experience.includes("sticky top-0 z-30"), false);
  assert.match(exhibit, /data-action="return-room"/);
  assert.match(exhibit, /Pause lights/);
  assert.match(exhibit, /data-sheet-handle/);
  assert.match(exhibit, /overflow-y-auto/);
  assert.match(experience, /capture.*=== '1'|capture=1/);
  assert.match(exhibit, /showStats/);
  assert.match(experience, /Measuring frames/);
});

test('dev harness routes stay noindex and unlinked from the public page', () => {
  const room = readFileSync(new URL('../app/sensory-cortex/luma/dev/room/page.tsx', import.meta.url), 'utf8');
  const pc = readFileSync(new URL('../app/sensory-cortex/luma/dev/pc/page.tsx', import.meta.url), 'utf8');
  const luma = readFileSync(new URL('../app/sensory-cortex/luma/page.tsx', import.meta.url), 'utf8');
  assert.match(room, /index:\s*false/);
  assert.match(pc, /index:\s*false/);
  assert.equal(luma.includes('/dev/'), false);
});
