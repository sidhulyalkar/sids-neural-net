// Render original encounter meshes beside the existing public reference thumbs.
// No public route, uploads or archive edits. Run from the repository root.
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { build } = createRequire(require.resolve('tsx'))('esbuild');
const { chromium } = createRequire(path.join(process.env.PLAYWRIGHT_MODULE_ROOT, 'package.json'))('playwright');
const unregister = require('tsx/cjs/api').register();
const { wildAnimals } = require('../src/data/wildAnimals.ts');
unregister();
const out = 'artifacts/field-review';
await mkdir(out, { recursive: true });
const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import * as T from 'three/src/Three.Core.js';
import { WebGLRenderer } from 'three/src/renderers/WebGLRenderer.js';
import { FIELD_ANIMALS } from './lib/world/wildlens/fieldRoster';
import { fieldGeometry } from './components/world/fieldModels';
import { createHabitats } from './components/world/worldHabitats';
import { createPikaGeometry } from './components/world/worldPikaGeometry';
import { createPinnipedGeometry } from './components/world/worldFaunaGeometry';
const canopy = createHabitats(new T.Scene(), []);
const renderer = new WebGLRenderer({antialias:true});
renderer.setSize(320,230);
const scene = new T.Scene(), camera = new T.OrthographicCamera(-.79,.79,.57,-.57,.01,10);
scene.background = new T.Color('#c9dad6');
scene.add(new T.HemisphereLight(0xffffff,0xe8d9cd,1.8));
const key = new T.DirectionalLight(0xfff5e3,2.25);
key.position.set(3,5,2);
scene.add(key);
const material = new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
window.renderAnimal = id => {
  const a=FIELD_ANIMALS.find(a=>a.id===id);
  const geometry = a ? fieldGeometry(a) : id==='american-pika' ? createPikaGeometry() :
    id==='california-sea-lion' ? createPinnipedGeometry('sea-lion') :
    canopy.captureTargets.find(t=>t.animalId===id).mesh.geometry.clone();
  if(!a){
    if(id==='california-sea-lion') geometry.rotateY(Math.PI/2);
    geometry.computeBoundingBox();
    const {min,max}=geometry.boundingBox;
    geometry.translate(-(min.x+max.x)/2,-min.y,-(min.z+max.z)/2);
  }
  const span = geometry.boundingBox.getSize(new T.Vector3()).toArray().reduce((a,b)=>Math.max(a,b));
  const mesh=new T.Mesh(geometry,material);
  mesh.scale.setScalar(1/span);
  scene.add(mesh);
  const h=geometry.boundingBox.max.y/span;
  camera.position.set(1.13,h/2+(h<.36?3:.76),3);
  camera.lookAt(0,h/2,0);
  renderer.render(scene,camera);
  const data=renderer.domElement.toDataURL('image/jpeg',.94);
  scene.remove(mesh); geometry.dispose(); return data;
};`,
  },
  tsconfig: 'tsconfig.json',
  bundle: true,
  platform: 'browser',
  format: 'iife',
  write: false,
});
const browser = await chromium.launch({
  executablePath: process.env.WORLD_BROWSER_EXECUTABLE,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const cards = [];
  for (const a of wildAnimals) {
    const data = await page.evaluate((id) => window.renderAnimal(id), a.id);
    if (!data) throw Error('Missing mesh for '+a.id);
    const ref = (await readFile('public' + a.photos[0].thumb)).toString('base64');
    await writeFile(out + '/' + a.id + '.jpg', Buffer.from(data.split(',')[1], 'base64'));
    cards.push(
      '<figure><img src="data:image/webp;base64,' +
        ref +
        '"><img src="' +
        data +
        '"><figcaption>' +
        a.commonName +
        ' · ' +
        a.confidence +
        '</figcaption></figure>',
    );
  }
  await page.setViewportSize({ width: 1280, height: 960 });
  await page.setContent(
    '<style>body{margin:0;background:#14262a;color:white;font:14px system-ui}figure{display:inline-block;width:408px;margin:8px}img{width:204px;height:146px;object-fit:contain}figcaption{padding:5px}</style>' +
      cards.join(''),
  );
  await page.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())));
  await page.screenshot({ path: out + '/comparison.jpg', fullPage: true, quality: 90 });
  console.log(cards.length, 'studio comparisons');
} finally {
  await browser.close();
}
