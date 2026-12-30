import * as THREE from 'three/src/Three.Core.js';
import { WebGLRenderer } from 'three/src/renderers/WebGLRenderer.js';
import { createWildLensCapture, type CaptureTarget } from '../../components/world/wildlensCapture';
import { ALPINE_CAPTURE_CATALOG } from '../../lib/world/wildlens/alpinePilot';
import { VisitorJournal, discoveryProgress } from '../../lib/world/wildlens/visitorJournal';

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
async function pixels(blob: Blob) {
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(bitmap, 0, 0);
    const data = ctx.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data;
    return { width: canvas.width, height: canvas.height, rgb: Array.from(data.slice(0, 3)) };
  } finally { bitmap.close(); }
}
export async function runCaptureBrowserFixtures() {
  const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: false });
  renderer.setSize(256, 256);
  document.body.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#121820');
  const camera = new THREE.PerspectiveCamera(47, 1, .15, 100);
  camera.position.set(0, 0, 5); camera.lookAt(0, 0, 0);
  camera.zoom = 1.25; camera.updateProjectionMatrix();
  const geometry = new THREE.SphereGeometry(.65, 24, 16);
  const material = new THREE.MeshBasicMaterial({ color: '#00ee00' });
  const animals = new THREE.InstancedMesh(geometry, material, 2);
  animals.setMatrixAt(0, new THREE.Matrix4());
  animals.setMatrixAt(1, new THREE.Matrix4().makeTranslation(12, 0, 0));
  animals.instanceMatrix.needsUpdate = true;
  animals.computeBoundingSphere(); scene.add(animals);
  const targets: CaptureTarget[] = [
    { animalId:'american-pika', instanceId:'fixture-pika', mesh:animals, index:0 },
    { animalId:'snowshoe-hare', instanceId:'fixture-hare', mesh:animals, index:1 },
  ];
  const blocker = new THREE.Mesh(new THREE.BoxGeometry(2,2,1), new THREE.MeshBasicMaterial({color:'#ee0000'}));
  blocker.position.z = 2; blocker.visible = false; scene.add(blocker);
  let eligible = false;
  const port = createWildLensCapture({renderer, scene, camera, targets, catalog: ALPINE_CAPTURE_CATALOG,
    eligible: () => eligible, region: () => 'mountain'});
  const signal = new AbortController().signal;
  const name = 'wildlens-capture-fixture-' + crypto.randomUUID();
  const journal = new VisitorJournal(name);
  const results: Record<string, unknown> = {};
  try {
    const denied=port.enter();
    check(!denied.ok && denied.code==='unavailable', 'activation did not acknowledge ineligibility');
    const unavailable = await port.capture(signal);
    check(!unavailable.ok && unavailable.code === 'unavailable', 'ineligible camera accepted capture');
    eligible = true;
    check(port.enter().ok && port.enter().ok, 'eligible idempotent activation not acknowledged');
    port.setZoom(9);
    check(Number(camera.zoom) === 5, 'zoom clamp or idempotent enter failed');
    port.setZoom(1);
    const positive = await port.capture(signal);
    check(positive.ok, 'positive capture failed');
    check(positive.capture.animalIds.join(',') === 'american-pika', 'visible instance identity mismatch');
    check(positive.capture.regionId === 'mountain' && positive.capture.image.type === 'image/jpeg', 'capture metadata mismatch');
    const green = await pixels(positive.capture.image);
    check(green.width === 256 && green.height === 256 && green.rgb[1] > 140 && green.rgb[0] < 60, 'JPEG did not contain visible green subject');
    check(!renderer.getContext().getContextAttributes()?.preserveDrawingBuffer, 'permanent framebuffer preservation enabled');
    await journal.save(positive.capture);
    const reopened = await new VisitorJournal(name).list();
    check(reopened.length === 1 && reopened[0].id === positive.capture.id, 'capture not persisted');
    check((await pixels(reopened[0].image)).rgb[1] > 140, 'persisted JPEG lost subject');
    check(discoveryProgress(reopened, ALPINE_CAPTURE_CATALOG, [{id:'mountain',name:'Granite ridge'}]).discovered === 1, 'positive discovery not credited');
    results.positive = { ids: positive.capture.animalIds, bytes:positive.capture.image.size, ...green };
    blocker.visible = true;
    const blocked = await port.capture(signal);
    check(blocked.ok && blocked.capture.animalIds.length === 0, 'occluded animal credited');
    const red = await pixels(blocked.capture.image);
    check(red.rgb[0] > 140 && red.rgb[1] < 60, 'occlusion JPEG did not contain foreground blocker');
    await journal.save(blocked.capture);
    check(discoveryProgress(await journal.list(), ALPINE_CAPTURE_CATALOG, []).discovered === 1, 'empty capture awarded progress');
    results.occlusion = red;
    blocker.visible = false;
    const abort = new AbortController();
    const pending = port.capture(abort.signal);
    const duplicate = await port.capture(signal);
    check(!duplicate.ok && duplicate.code === 'busy', 'parallel shutter accepted');
    abort.abort();
    const cancelled = await pending;
    check(!cancelled.ok && cancelled.code === 'cancelled', 'aborted capture returned result');
    const stale = port.capture(signal);
    port.exit(); port.enter();
    const staleResult = await stale;
    check(!staleResult.ok && staleResult.code === 'cancelled', 'stale epoch returned result');
    // The world invalidates the lens on a command such as fast travel.
    const travel = port.capture(signal);
    port.invalidate();
    const interrupted = await travel;
    check(!interrupted.ok && interrupted.code === 'cancelled', 'travel returned a stale photo');
    check(port.enter().ok, 'could not reopen after travel');
    const moving = port.capture(signal);
    eligible = false;
    const unavailableDuringEncode = await moving;
    check(!unavailableDuringEncode.ok && unavailableDuringEncode.code === 'cancelled', 'lost eligibility committed');
    eligible = true;
    renderer.setSize(0, 0);
    const empty = await port.capture(signal);
    check(!empty.ok && empty.code === 'encoding-failed', 'resize incorrectly disabled the lens');
    renderer.setSize(720, 1440);
    camera.aspect = .5;
    camera.updateProjectionMatrix();
    const resized = await port.capture(signal);
    check(resized.ok && resized.capture.animalIds.join() === 'american-pika', 'resize lost subject');
    const portrait = await pixels(resized.capture.image);
    check(portrait.width === 640 && portrait.height === 1280 && portrait.rgb[1] > 140, 'portrait resize stretched or lost subject');
    material.colorWrite = false;
    const hidden = await port.capture(signal);
    check(hidden.ok && !hidden.capture.animalIds.length && (await pixels(hidden.capture.image)).rgb[1] < 60,
      'depth-only mesh received credit or painted pixels');
    material.colorWrite = true;
    results.recovery = { travelCancelled:true, eligibilityCancelled:true, empty:empty.code, portrait, depthOnly:true };
    port.setZoom(2);
    port.exit(); port.exit();
    check(Number(camera.zoom) === 1.25, 'camera zoom not restored');
    check((await journal.list()).length === 2, 'cancelled capture affected journal');
    results.lifecycle = { activationAcknowledged:true, busy:true, aborted:true, stale:true, zoomRestored:true, idempotentExit:true };
    port.enter();
    if (renderer.getContext().getExtension('WEBGL_lose_context')) {
      renderer.forceContextLoss();
      const lost = await port.capture(signal);
      check(!lost.ok && lost.code === 'context-lost', 'lost context accepted capture');
      results.contextLoss = 'passed';
    } else results.contextLoss = 'extension unavailable';
    return results;
  } finally {
    port.dispose(); animals.dispose(); geometry.dispose(); material.dispose();
    blocker.geometry.dispose(); blocker.material.dispose(); renderer.dispose(); renderer.domElement.remove();
    await journal.clear();
    await new Promise<void>((resolve,reject) => {
      const req = indexedDB.deleteDatabase(name);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('fixture DB still open'));
    });
  }
}
