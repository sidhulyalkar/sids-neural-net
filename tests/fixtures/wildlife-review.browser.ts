import * as THREE from 'three/src/Three.Core.js';
import { WebGLRenderer } from 'three/src/renderers/WebGLRenderer.js';
import { createAlpineSmallMammalGeometry } from '../../components/world/worldFaunaGeometry';

// Isolated anatomy review, not evidence of placement or island performance.
const scene = new THREE.Scene();
scene.background = new THREE.Color('#d8ddd8');
const renderer = new WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(1000, 800);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight('#f7f5e9', '#626d63', 2.3));
const key = new THREE.DirectionalLight('#fff5e3', 3);
key.position.set(-2, 3, 3); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = -1; key.shadow.camera.right = 1;
key.shadow.camera.top = 1; key.shadow.camera.bottom = -1;
key.shadow.bias = -.0001;
scene.add(key);
const geometry = createAlpineSmallMammalGeometry('pika');
const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96 });
const pika = new THREE.Mesh(geometry, material); pika.castShadow = true; pika.receiveShadow = true; scene.add(pika);
const rock = new THREE.Mesh(new THREE.CylinderGeometry(.34, .43, .30, 7), new THREE.MeshStandardMaterial({color:'#7e8680',roughness:1}));
rock.position.y = -.15; rock.receiveShadow = true; rock.castShadow = true; scene.add(rock);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({color:'#aab4aa',roughness:1}));
ground.rotation.x = -Math.PI/2; ground.position.y = -.30; ground.receiveShadow = true; scene.add(ground);
const camera = new THREE.PerspectiveCamera(40, 1000/800, .01, 300);
const views: Record<string, {position:[number,number,number];zoom:number}> = {
  front: {position:[0,.40,1.15],zoom:1},
  side: {position:[1.15,.40,0],zoom:1},
  rear: {position:[0,.40,-1.15],zoom:1},
  'three-quarter': {position:[.85,.50,.85],zoom:1},
  'max-zoom': {position:[1.98,.70,1.98],zoom:4},
};
function render(view: string, pose: {breath:number;head:number} = {breath:0,head:0}) {
  if (pika.morphTargetInfluences) { pika.morphTargetInfluences[0]=pose.breath; pika.morphTargetInfluences[1]=pose.head; }
  const shot = views[view]; if (!shot) throw Error(`Unknown review view: ${view}`);
  camera.position.set(...shot.position); camera.zoom = shot.zoom;
  camera.lookAt(0,.20,.025); camera.updateProjectionMatrix();
  renderer.render(scene,camera);
  const gl=renderer.getContext(), debug=gl.getExtension('WEBGL_debug_renderer_info');
  return {view,pose,zoom:shot.zoom,vertices:geometry.getAttribute('position').count,
    triangles:geometry.index?geometry.index.count/3:geometry.getAttribute('position').count/3,
    drawCalls:renderer.info.render.calls,renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    pixelWidth:renderer.domElement.width,pixelHeight:renderer.domElement.height};
}
Object.assign(window, { wildlifeReview: {render,views:Object.keys(views)} });
render('three-quarter');
