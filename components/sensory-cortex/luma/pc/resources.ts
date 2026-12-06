import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  type Material,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createDisposeBag, type DisposeBag } from './disposeBag';
import { PC_MATERIAL_IDS, type PcMaterialId, type PcQualityTier } from './types';

export type PcResources = {
  geometries: {
    box: BufferGeometry;
    torus: BufferGeometry;
    blades: BufferGeometry;
    sphere: BufferGeometry;
    disc: BufferGeometry;
  };
  materials: Record<PcMaterialId, Material>;
  bag: DisposeBag;
  dispose: () => void;
};

function paintBoard(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  context.fillStyle = '#1a4a32';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#8fd0a4';
  context.lineWidth = 2;
  for (let y = 40; y < canvas.height; y += 28) {
    context.beginPath();
    context.moveTo(24, y);
    context.bezierCurveTo(140, y + 18, 280, y - 16, 488, y + 6);
    context.stroke();
  }
  context.fillStyle = '#c6a15a';
  for (let index = 0; index < 18; index += 1) {
    context.fillRect(36 + (index % 9) * 18, 560 + Math.floor(index / 9) * 14, 10, 8);
  }
  context.fillStyle = '#b7c3ad';
  context.fillRect(210, 230, 92, 92);
  context.strokeStyle = '#8d9b86';
  context.strokeRect(222, 242, 68, 68);
  context.fillStyle = '#1a3d2c';
  context.fillRect(70, 120, 70, 46);
  context.fillRect(360, 150, 84, 36);
  context.fillRect(80, 360, 54, 54);
  context.fillStyle = '#d7c48a';
  for (let dot = 0; dot < 6; dot += 1) context.fillRect(96 + dot * 8, 188, 3, 3);
  return canvas;
}

function paintGpu(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  context.fillStyle = '#1c212b';
  context.fillRect(0, 0, canvas.width, canvas.height);
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#2a3140');
  gradient.addColorStop(1, '#161920');
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#12141a';
  context.lineWidth = 8;
  for (let slot = 0; slot < 7; slot += 1) {
    context.beginPath();
    context.moveTo(36, 28 + slot * 30);
    context.lineTo(476, 36 + slot * 28);
    context.stroke();
  }
  context.fillStyle = '#1a1d24';
  for (const x of [110, 256, 400]) {
    context.beginPath();
    context.arc(x, 128, 46, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#3d4454';
    context.lineWidth = 4;
    context.stroke();
  }
  return canvas;
}

export function createLabelTexture(text: string, tone: 'placeholder' | 'schematic' | 'part'): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  if (context) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'rgba(8, 12, 20, 0.82)';
    roundRect(context, 8, 28, 496, 72, 16);
    context.fill();
    context.strokeStyle = tone === 'schematic' ? '#7dfff0' : tone === 'placeholder' ? '#f7c66b' : '#66e3ff';
    context.lineWidth = 3;
    roundRect(context, 8, 28, 496, 72, 16);
    context.stroke();
    context.fillStyle = '#f8fbff';
    context.font = '600 28px Geist, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, 256, 64, 460);
  }
  const texture = new CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function roundRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function standard(color: string, options: Partial<{ roughness: number; metalness: number; emissive: string; emissiveIntensity: number; transparent: boolean; opacity: number }> = {}) {
  return new MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.45,
    metalness: options.metalness ?? 0.04,
    emissive: new Color(options.emissive ?? '#000000'),
    emissiveIntensity: options.emissiveIntensity ?? 1,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
}

export function createPcResources(_tier: PcQualityTier): PcResources {
  const bag = createDisposeBag();
  const boardTexture = bag.add(new CanvasTexture(paintBoard()));
  const gpuTexture = bag.add(new CanvasTexture(paintGpu()));
  const shell = standard('#f3f0e8', { roughness: 0.58, metalness: 0.02 });
  const glass = standard('#d5e2ee', {
    roughness: 0.16,
    metalness: 0,
    transparent: true,
    opacity: 0.34,
  });

  const materials: Record<PcMaterialId, Material> = {
    shell,
    'shell-edge': standard('#f7f4ee', { roughness: 0.3, metalness: 0.12 }),
    front: standard('#14161c', { roughness: 0.55, metalness: 0.2 }),
    gasket: standard('#0c0e12', { roughness: 0.4, metalness: 0.3 }),
    glass,
    mesh: standard('#1a1d24', { roughness: 0.85, metalness: 0.15 }),
    foot: standard('#16181d', { roughness: 0.5, metalness: 0.35 }),
    tray: standard('#2a2e33', { roughness: 0.48, metalness: 0.4 }),
    shroud: standard('#f3efe6', { roughness: 0.4, metalness: 0.05 }),
    pcb: new MeshStandardMaterial({ map: boardTexture, color: '#ffffff', roughness: 0.62, metalness: 0.12 }),
    ihs: standard('#d5d8de', { roughness: 0.22, metalness: 0.85 }),
    cooler: standard('#9aa3ad', { roughness: 0.38, metalness: 0.55 }),
    memory: standard('#3a342c', { roughness: 0.46, metalness: 0.18 }),
    'gpu-shroud': new MeshStandardMaterial({ map: gpuTexture, color: '#ffffff', roughness: 0.4, metalness: 0.55 }),
    'gpu-accent': standard('#8d84d8', { roughness: 0.32, metalness: 0.4, emissive: '#6a5acd', emissiveIntensity: 0.18 }),
    wifi: standard('#8a7044', { roughness: 0.5, metalness: 0.25 }),
    cable: new MeshBasicMaterial({ color: '#ffffff' }),
    'fan-ring-cyan': standard('#1a1e24', { roughness: 0.28, metalness: 0.55, emissive: '#66e3ff', emissiveIntensity: 1.6 }),
    'fan-ring-violet': standard('#1a1e24', { roughness: 0.28, metalness: 0.55, emissive: '#a78bfa', emissiveIntensity: 1.6 }),
    'fan-ring-rose': standard('#1a1e24', { roughness: 0.28, metalness: 0.55, emissive: '#ff7aa2', emissiveIntensity: 1.6 }),
    'fan-blade': standard('#2a3038', { roughness: 0.4, metalness: 0.3, emissive: '#9ec9ff', emissiveIntensity: 0.25 }),
    placeholder: standard('#b7b1a8', { roughness: 0.72, metalness: 0.02 }),
    schematic: standard('#8ef6ea', { roughness: 0.3, metalness: 0.05, emissive: '#67f0e4', emissiveIntensity: 0.35, transparent: true, opacity: 0.45 }),
    keepsake: standard('#c5c8d4', { roughness: 0.42, metalness: 0.08 }),
    'keepsake-plinth': standard('#2c313b', { roughness: 0.4, metalness: 0.25 }),
    plinth: standard('#10141e', { roughness: 0.6, metalness: 0.3 }),
    outline: standard('#66e3ff', { emissive: '#66e3ff', emissiveIntensity: 1 }),
  };
  (materials.schematic as MeshStandardMaterial).depthWrite = false;
  (materials.glass as MeshStandardMaterial).depthWrite = false;

  const box = bag.add(new BoxGeometry(1, 1, 1));
  const torus = bag.add(new TorusGeometry(0.044, 0.004, 12, 48));
  const blades = bag.add(createBlades());
  const sphere = bag.add(new SphereGeometry(0.5, 28, 18));
  const disc = bag.add(new CircleGeometry(0.5, 32));

  for (const id of PC_MATERIAL_IDS) bag.add(materials[id]);

  return {
    geometries: { box, torus, blades, sphere, disc },
    materials,
    bag,
    dispose: () => bag.dispose(),
  };
}

function createBlades(): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const count = 7;
  for (let index = 0; index < count; index += 1) {
    const blade = new BoxGeometry(0.008, 0.03, 0.0025);
    blade.translate(0, 0.02, 0);
    blade.rotateZ((index / count) * Math.PI * 2);
    parts.push(blade);
  }
  const hub = new CylinderGeometry(0.008, 0.008, 0.004, 16);
  hub.rotateX(Math.PI / 2);
  parts.push(hub);
  const merged = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  if (!merged) throw new Error('fan blade geometry failed to merge');
  return merged;
}

