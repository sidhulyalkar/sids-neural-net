'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { COMPOSITION, FAN_GLOWS, HEX_FACE_RADIUS, HEX_THICKNESS, STRIP, hexAxialToLocal } from './composition';
import { galaxySelfDrivenSample, keyboardKeySample, perimeterStripSample } from './drivers';
import { buildEstimatedHistoricalRoom, hexPanelCells } from './layout';
import { ledSamplesLocal } from './leds';
import { qualityTiers } from './quality';
import { paintLandscape, paintPlaster, paintPortrait, paintSky, paintSoftDisc, paintWood } from './textures';
import type { LumaLightingMode, LumaQualityTier, LightingMotion } from './types';

const estimatedRoom = buildEstimatedHistoricalRoom();
const panels = hexPanelCells();

const CUE: Record<string, [number, number, number]> = {
  'hex-panels': [0.62, 0.72, 0.06],
  'landscape-display': [0.68, 0.62, 0.12],
  'portrait-display': [0.38, 0.72, 0.12],
  'compact-speakers': [1.36, 0.2, 0.22],
  desk: [1.84, 0.8, 0.8],
  'pc-exterior': [0.34, 0.54, 0.52],
  'galaxy-projection': [0.22, 0.14, 0.22],
  keyboard: [0.38, 0.08, 0.18],
  chair: [0.56, 1.02, 0.56],
  bed: [1.08, 0.52, 1.82],
};

function anchorOf(id: string): { translationM: [number, number, number]; rotationRad: [number, number, number] } {
  const transform = estimatedRoom.objects.find((object) => object.id === id)?.transform;
  if (!transform) throw new Error(`missing estimated transform for ${id}`);
  return { translationM: [...transform.translationM], rotationRad: [...transform.rotationRad] };
}

function makeTexture(paint: (canvas: HTMLCanvasElement) => void, repeat?: readonly [number, number]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  paint(canvas);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  return texture;
}

function Anchored({
  id,
  selected,
  onSelect,
  children,
}: {
  id: string;
  selected: boolean;
  onSelect: (objectId: string) => void;
  children: React.ReactNode;
}) {
  const anchor = anchorOf(id);
  const cue = CUE[id];
  return (
    <group
      position={anchor.translationM}
      rotation={anchor.rotationRad}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(id);
      }}
    >
      {children}
      {selected && cue ? (
        <mesh>
          <boxGeometry args={cue} />
          <meshBasicMaterial color="#66e3ff" wireframe transparent opacity={0.9} />
        </mesh>
      ) : null}
      {selected && !cue ? (
        <mesh>
          <sphereGeometry args={[0.035, 12, 8]} />
          <meshBasicMaterial color="#66e3ff" />
        </mesh>
      ) : null}
    </group>
  );
}

function RoomShell({
  lighting,
  onClear,
}: {
  lighting: LumaLightingMode;
  onClear: () => void;
}) {
  const plaster = useMemo(() => makeTexture((canvas) => paintPlaster(canvas), [2.4, 1.5]), []);
  const floor = useMemo(() => makeTexture((canvas) => paintWood(canvas), [3.2, 3.2]), []);
  const sky = useMemo(() => makeTexture((canvas) => paintSky(canvas, lighting)), [lighting]);
  const wall = lighting === 'night' ? '#4e463e' : '#e6dfd4';
  return (
    <group
      onClick={(event) => {
        event.stopPropagation();
        onClear();
      }}
    >
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.2]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial map={floor} color={lighting === 'night' ? '#a08468' : '#ffffff'} roughness={0.88} />
      </mesh>
      <mesh position={[0, COMPOSITION.ceilingY / 2, COMPOSITION.backWallZ - 0.04]} receiveShadow>
        <boxGeometry args={[3.6, COMPOSITION.ceilingY, 0.08]} />
        <meshStandardMaterial color={wall} map={plaster} roughness={0.93} />
      </mesh>
      <mesh position={[COMPOSITION.leftWallX - 0.04, COMPOSITION.ceilingY / 2, 0.2]} receiveShadow>
        <boxGeometry args={[0.08, COMPOSITION.ceilingY, 4.3]} />
        <meshStandardMaterial color={wall} map={plaster} roughness={0.93} />
      </mesh>
      <mesh position={[COMPOSITION.rightWallX + 0.04, COMPOSITION.ceilingY / 2, 0.2]} receiveShadow>
        <boxGeometry args={[0.08, COMPOSITION.ceilingY, 4.3]} />
        <meshStandardMaterial color={wall} map={plaster} roughness={0.93} />
      </mesh>
      <mesh position={[0, COMPOSITION.ceilingY, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.6, 4.3]} />
        <meshStandardMaterial color={lighting === 'night' ? '#3c3844' : '#f4f0e8'} roughness={0.96} />
      </mesh>
      <group position={[COMPOSITION.leftWallX + 0.03, 1.48, -0.72]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.02, 1.16]} />
          <meshBasicMaterial map={sky} />
        </mesh>
        <mesh position={[0.02, 0.6, 0]}>
          <boxGeometry args={[0.04, 0.05, 1.1]} />
          <meshStandardMaterial color={lighting === 'night' ? '#3a342c' : '#f7f3ec'} roughness={0.55} />
        </mesh>
        <mesh position={[0.02, -0.6, 0]}>
          <boxGeometry args={[0.04, 0.05, 1.1]} />
          <meshStandardMaterial color={lighting === 'night' ? '#3a342c' : '#f7f3ec'} roughness={0.55} />
        </mesh>
        <mesh position={[0.02, 0, 0.52]}>
          <boxGeometry args={[0.04, 1.2, 0.05]} />
          <meshStandardMaterial color={lighting === 'night' ? '#3a342c' : '#f7f3ec'} roughness={0.55} />
        </mesh>
        <mesh position={[0.02, 0, -0.52]}>
          <boxGeometry args={[0.04, 1.2, 0.05]} />
          <meshStandardMaterial color={lighting === 'night' ? '#3a342c' : '#f7f3ec'} roughness={0.55} />
        </mesh>
        <mesh position={[0.03, 0, 0.34]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.18, 1.08]} />
          <meshStandardMaterial color="#f6f1e8" transparent opacity={0.22} roughness={1} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <mesh position={[0, 0.045, COMPOSITION.backWallZ + 0.015]}>
        <boxGeometry args={[3.44, 0.07, 0.018]} />
        <meshStandardMaterial color={lighting === 'night' ? '#3a342c' : '#d9d0c3'} roughness={0.7} />
      </mesh>
    </group>
  );
}

function useSoftSprite(): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    paintSoftDisc(canvas);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

function HexCluster({
  lighting,
  motion,
}: {
  lighting: LumaLightingMode;
  motion: LightingMotion;
}) {
  const sprite = useSoftSprite();
  return (
    <group>
      <mesh position={[0, 0.02, -0.025]}>
        <planeGeometry args={[1.2, 1.15]} />
        <meshBasicMaterial map={sprite} color="#c9b4de" transparent opacity={lighting === 'night' ? 0.55 : 0.1} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {panels.map((cell, index) => (
        <HexTile key={`${cell.q}:${cell.r}`} cell={cell} index={index} lighting={lighting} motion={motion} sprite={sprite} />
      ))}
    </group>
  );
}

function HexTile({
  cell,
  index,
  lighting,
  motion,
  sprite,
}: {
  cell: (typeof panels)[number];
  index: number;
  lighting: LumaLightingMode;
  motion: LightingMotion;
  sprite: THREE.Texture;
}) {
  const [x, y] = hexAxialToLocal(cell.q, cell.r);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((state) => {
    const surface = material.current;
    if (!surface || motion === 'stopped') return;
    const pulse = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 0.4 + index * 0.65);
    surface.emissiveIntensity = (lighting === 'night' ? 1.7 : 0.16) + pulse * (lighting === 'night' ? 0.35 : 0.04);
  });
  const night = lighting === 'night';
  return (
    <group position={[x, y, 0]}>
      <mesh position={[0, 0, -0.012]}>
        <planeGeometry args={[HEX_FACE_RADIUS * 4.4, HEX_FACE_RADIUS * 4.4]} />
        <meshBasicMaterial map={sprite} color={cell.glow} transparent opacity={night ? 0.7 : 0.12} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, Math.PI / 6]} castShadow>
        <cylinderGeometry args={[HEX_FACE_RADIUS, HEX_FACE_RADIUS, HEX_THICKNESS, 6]} />
        <meshStandardMaterial
          ref={material}
          color={cell.plastic}
          emissive={cell.glow}
          emissiveIntensity={night ? 2.05 : 0.18}
          roughness={0.46}
          metalness={0.02}
        />
      </mesh>
    </group>
  );
}

function PerimeterStrip({
  lighting,
  motion,
  tier,
  selected,
  onSelect,
}: {
  lighting: LumaLightingMode;
  motion: LightingMotion;
  tier: LumaQualityTier;
  selected: boolean;
  onSelect: (objectId: string) => void;
}) {
  const samples = useMemo(() => ledSamplesLocal(qualityTiers[tier].ledSamples), [tier]);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const color = useMemo(() => new THREE.Color(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    samples.forEach((point, index) => {
      dummy.position.set(point[0], point[1], point[2]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      instanced.setMatrixAt(index, dummy.matrix);
      const sample = perimeterStripSample(index, samples.length, 0, 'stopped');
      color.setRGB(sample[0], sample[1], sample[2], THREE.SRGBColorSpace);
      instanced.setColorAt(index, color);
    });
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
    instanced.computeBoundingSphere();
  }, [color, dummy, samples]);
  useFrame((state) => {
    const instanced = mesh.current;
    if (!instanced || motion === 'stopped') return;
    for (let index = 0; index < samples.length; index += 1) {
      const sample = perimeterStripSample(index, samples.length, state.clock.elapsedTime, 'playing');
      color.setRGB(sample[0], sample[1], sample[2], THREE.SRGBColorSpace);
      instanced.setColorAt(index, color);
    }
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  });
  const sprite = useSoftSprite();
  const wash = useRef<THREE.InstancedMesh>(null);
  const night = lighting === 'night';
  useLayoutEffect(() => {
    const pools = wash.current;
    if (!pools) return;
    samples.forEach((point, index) => {
      const onSide = point[0] > (STRIP.x1 - STRIP.x0) - 0.08;
      dummy.position.set(point[0] + (onSide ? -0.012 : 0), point[1] - 0.028, point[2] + (onSide ? 0 : 0.01));
      dummy.rotation.set(0, onSide ? -Math.PI / 2 : 0, 0);
      dummy.scale.set(0.22, 0.34, 1);
      dummy.updateMatrix();
      pools.setMatrixAt(index, dummy.matrix);
      const sample = perimeterStripSample(index, samples.length, 0, 'stopped');
      color.setRGB(sample[0], sample[1], sample[2], THREE.SRGBColorSpace);
      pools.setColorAt(index, color);
    });
    pools.instanceMatrix.needsUpdate = true;
    if (pools.instanceColor) pools.instanceColor.needsUpdate = true;
  }, [color, dummy, samples]);
  useFrame((state) => {
    const pools = wash.current;
    if (!pools || motion === 'stopped') return;
    for (let index = 0; index < samples.length; index += 1) {
      const sample = perimeterStripSample(index, samples.length, state.clock.elapsedTime, 'playing');
      color.setRGB(sample[0], sample[1], sample[2], THREE.SRGBColorSpace);
      pools.setColorAt(index, color);
    }
    if (pools.instanceColor) pools.instanceColor.needsUpdate = true;
  });
  return (
    <Anchored id="perimeter-led-strip" selected={selected} onSelect={onSelect}>
      <mesh position={[(STRIP.x1 - STRIP.x0) / 2, 0.003, -0.003]}>
        <boxGeometry args={[STRIP.x1 - STRIP.x0 + 0.02, 0.004, 0.008]} />
        <meshStandardMaterial color="#3a3e44" metalness={0.35} roughness={0.55} />
      </mesh>
      <mesh position={[STRIP.x1 - STRIP.x0, 0.003, (STRIP.z1 - STRIP.backZ) / 2]}>
        <boxGeometry args={[0.008, 0.004, STRIP.z1 - STRIP.backZ + 0.02]} />
        <meshStandardMaterial color="#3a3e44" metalness={0.35} roughness={0.55} />
      </mesh>
      <instancedMesh ref={wash} args={[undefined, undefined, samples.length]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={sprite} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={!night} opacity={night ? 0.9 : 0.28} />
      </instancedMesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, samples.length]} frustumCulled={false}>
        <sphereGeometry args={[0.007, 8, 6]} />
        <meshBasicMaterial color="#ffffff" toneMapped={!night} blending={night ? THREE.AdditiveBlending : THREE.NormalBlending} />
      </instancedMesh>
    </Anchored>
  );
}

function DisplayScreen({
  portrait,
  motion,
  width,
  height,
}: {
  portrait: boolean;
  motion: LightingMotion;
  width: number;
  height: number;
}) {
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const holder = useRef<{ canvas: HTMLCanvasElement; map: THREE.CanvasTexture } | null>(null);
  useLayoutEffect(() => {
    const canvas = document.createElement('canvas');
    if (portrait) paintPortrait(canvas);
    else paintLandscape(canvas, 0);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    holder.current = { canvas, map };
    const surface = material.current;
    if (surface) {
      surface.map = map;
      surface.emissiveMap = map;
      surface.needsUpdate = true;
    }
    return () => {
      map.dispose();
    };
  }, [portrait]);
  useFrame((state) => {
    const current = holder.current;
    if (!current || portrait || motion === 'stopped') return;
    paintLandscape(current.canvas, state.clock.elapsedTime * 0.28);
    current.map.needsUpdate = true;
  });
  return (
    <mesh position={[0, 0, 0.012]}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial ref={material} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.85} roughness={0.22} metalness={0.02} />
    </mesh>
  );
}

function Display({
  id,
  width,
  height,
  portrait,
  motion,
  selected,
  onSelect,
}: {
  id: 'portrait-display' | 'landscape-display';
  width: number;
  height: number;
  portrait: boolean;
  motion: LightingMotion;
  selected: boolean;
  onSelect: (objectId: string) => void;
}) {
  return (
    <Anchored id={id} selected={selected} onSelect={onSelect}>
      <RoundedBox args={[width + 0.028, height + 0.028, 0.024]} radius={0.008} smoothness={3} castShadow>
        <meshStandardMaterial color="#24262c" roughness={0.78} metalness={0.04} />
      </RoundedBox>
      <DisplayScreen portrait={portrait} motion={motion} width={width} height={height} />
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[width * 0.98, height * 0.98]} />
        <meshPhysicalMaterial color="#f4f7fb" roughness={0.06} metalness={0} transparent opacity={0.16} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.055, -0.008]} castShadow>
        <boxGeometry args={[0.045, 0.1, 0.028]} />
        <meshStandardMaterial color="#2a2d32" metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.11, 0.012]} receiveShadow>
        <boxGeometry args={[0.16, 0.012, 0.09]} />
        <meshStandardMaterial color="#2a2d32" metalness={0.45} roughness={0.4} />
      </mesh>
    </Anchored>
  );
}

function Fan({ color, y, lighting, spinning }: { color: string; y: number; lighting: LumaLightingMode; spinning: boolean }) {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!blades.current || !spinning) return;
    blades.current.rotation.z += delta * 1.55;
  });
  const intensity = lighting === 'night' ? 1.65 : 0.28;
  return (
    <group position={[0, y, 0.222]}>
      <mesh position={[0, 0, -0.01]}>
        <circleGeometry args={[0.068, 28]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} roughness={0.45} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.07, 0.0065, 8, 28]} />
        <meshStandardMaterial color="#14171c" metalness={0.5} roughness={0.34} />
      </mesh>
      <group ref={blades}>
        {Array.from({ length: 7 }, (_, index) => {
          const angle = (index / 7) * Math.PI * 2;
          return (
            <mesh key={angle} position={[Math.cos(angle) * 0.034, Math.sin(angle) * 0.034, 0.006]} rotation={[0, 0, angle]}>
              <boxGeometry args={[0.044, 0.011, 0.004]} />
              <meshStandardMaterial color="#101216" metalness={0.3} roughness={0.42} />
            </mesh>
          );
        })}
      </group>
      <mesh position={[0, 0, 0.01]}>
        <circleGeometry args={[0.013, 16]} />
        <meshStandardMaterial color="#d0d4da" metalness={0.6} roughness={0.28} />
      </mesh>
    </group>
  );
}

export function HistoricalRoomScene({
  lighting,
  motion,
  tier,
  selectedObjectId,
  onSelect,
}: {
  lighting: LumaLightingMode;
  motion: LightingMotion;
  tier: LumaQualityTier;
  selectedObjectId: string | null;
  onSelect: (objectId: string | null) => void;
}) {
  const choose = (objectId: string) => onSelect(objectId);
  return (
    <>
      <RoomShell lighting={lighting} onClear={() => onSelect(null)} />
      <Anchored id="hex-panels" selected={selectedObjectId === 'hex-panels'} onSelect={choose}>
        <HexCluster lighting={lighting} motion={motion} />
      </Anchored>
      <PerimeterStrip
        lighting={lighting}
        motion={motion}
        tier={tier}
        selected={selectedObjectId === 'perimeter-led-strip'}
        onSelect={choose}
      />
      <Display id="portrait-display" width={0.3} height={0.5} portrait motion={motion} selected={selectedObjectId === 'portrait-display'} onSelect={choose} />
      <Display id="landscape-display" width={0.62} height={0.36} portrait={false} motion={motion} selected={selectedObjectId === 'landscape-display'} onSelect={choose} />
      <Speakers selected={selectedObjectId === 'compact-speakers'} onSelect={choose} />
      <Desk selected={selectedObjectId === 'desk'} onSelect={choose} />
      <Tower lighting={lighting} motion={motion} selected={selectedObjectId === 'pc-exterior'} onSelect={choose} />
      <Galaxy lighting={lighting} motion={motion} tier={tier} selected={selectedObjectId === 'galaxy-projection'} onSelect={choose} />
      <Keyboard lighting={lighting} motion={motion} selected={selectedObjectId === 'keyboard'} onSelect={choose} />
      <Chair selected={selectedObjectId === 'chair'} onSelect={choose} />
      <Bed selected={selectedObjectId === 'bed'} onSelect={choose} />
      <Cables selected={selectedObjectId === 'under-desk-cables'} onSelect={choose} />
    </>
  );
}

function Speakers({ selected, onSelect }: { selected: boolean; onSelect: (objectId: string) => void }) {
  return (
    <Anchored id="compact-speakers" selected={selected} onSelect={onSelect}>
      {[-0.58, 0.58].map((x) => (
        <group key={x} position={[x, -0.012, 0]}>
          <RoundedBox args={[0.12, 0.09, 0.09]} radius={0.03} smoothness={3} castShadow>
            <meshStandardMaterial color="#f6f3ec" roughness={0.32} metalness={0.04} />
          </RoundedBox>
          <mesh position={[0, 0.004, 0.046]}>
            <circleGeometry args={[0.026, 24]} />
            <meshStandardMaterial color="#1c1e22" roughness={0.45} />
          </mesh>
        </group>
      ))}
    </Anchored>
  );
}

function Desk({ selected, onSelect }: { selected: boolean; onSelect: (objectId: string) => void }) {
  const wood = useMemo(() => makeTexture((canvas) => paintWood(canvas), [1.5, 0.7]), []);
  const legX = COMPOSITION.deskWidth / 2 - 0.08;
  const legZ = COMPOSITION.deskDepth / 2 - 0.08;
  return (
    <Anchored id="desk" selected={selected} onSelect={onSelect}>
      <RoundedBox args={[COMPOSITION.deskWidth, COMPOSITION.deskThickness, COMPOSITION.deskDepth]} radius={0.008} smoothness={2} position={[0, -COMPOSITION.deskThickness / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={wood} roughness={0.72} metalness={0.02} />
      </RoundedBox>
      {[[-legX, -legZ], [legX, -legZ], [-legX, legZ], [legX, legZ]].map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, -0.39, z]} castShadow>
          <boxGeometry args={[0.04, 0.7, 0.04]} />
          <meshStandardMaterial color="#2c241c" roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[0.02, 0.005, 0.08]} receiveShadow>
        <boxGeometry args={[0.92, 0.008, 0.38]} />
        <meshStandardMaterial color="#24262c" roughness={0.94} />
      </mesh>
    </Anchored>
  );
}

function Tower({
  lighting,
  motion,
  selected,
  onSelect,
}: {
  lighting: LumaLightingMode;
  motion: LightingMotion;
  selected: boolean;
  onSelect: (objectId: string) => void;
}) {
  return (
    <Anchored id="pc-exterior" selected={selected} onSelect={onSelect}>
      <RoundedBox args={[0.2, 0.45, 0.42]} radius={0.016} smoothness={3} castShadow>
        <meshStandardMaterial color="#2c3138" metalness={0.72} roughness={0.32} />
      </RoundedBox>
      <mesh position={[0.102, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.36, 0.4]} />
        <meshPhysicalMaterial color="#141820" roughness={0.04} metalness={0.12} transparent opacity={0.62} />
      </mesh>
      <mesh position={[0.09, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.28, 0.3]} />
        <meshStandardMaterial
          color="#5c4d78"
          emissive="#a78bfa"
          emissiveIntensity={lighting === 'night' ? 0.7 : 0.12}
          transparent
          opacity={0.4}
        />
      </mesh>
      {FAN_GLOWS.map((color, index) => (
        <Fan key={color} color={color} y={0.13 - index * 0.13} lighting={lighting} spinning={motion === 'playing'} />
      ))}
    </Anchored>
  );
}

function Keyboard({
  lighting,
  motion,
  selected,
  onSelect,
}: {
  lighting: LumaLightingMode;
  motion: LightingMotion;
  selected: boolean;
  onSelect: (objectId: string) => void;
}) {
  const columns = 14;
  const rows = 5;
  const count = columns * rows;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const color = useMemo(() => new THREE.Color(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const index = row * columns + column;
        dummy.position.set(-0.145 + column * 0.022, 0.012, -0.04 + row * 0.02);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        instanced.setMatrixAt(index, dummy.matrix);
        const sample = keyboardKeySample(index, count, 0, 'stopped');
        color.setRGB(0.45 + sample[0] * 0.4, 0.45 + sample[1] * 0.3, 0.48 + sample[2] * 0.35, THREE.SRGBColorSpace);
        instanced.setColorAt(index, color);
      }
    }
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  }, [color, count, dummy]);
  useFrame((state) => {
    const instanced = mesh.current;
    if (!instanced || motion === 'stopped') return;
    for (let index = 0; index < count; index += 1) {
      const sample = keyboardKeySample(index, count, state.clock.elapsedTime, 'playing');
      color.setRGB(0.3 + sample[0] * 0.55, 0.28 + sample[1] * 0.4, 0.32 + sample[2] * 0.5, THREE.SRGBColorSpace);
      instanced.setColorAt(index, color);
    }
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  });
  return (
    <Anchored id="keyboard" selected={selected} onSelect={onSelect}>
      <RoundedBox args={[0.34, 0.016, 0.124]} radius={0.004} smoothness={2} castShadow>
        <meshStandardMaterial color="#1b1d22" roughness={0.52} metalness={0.18} />
      </RoundedBox>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.016, 0.008, 0.016]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={lighting === 'night' ? 0.32 : 0.05} roughness={0.4} />
      </instancedMesh>
    </Anchored>
  );
}

function Chair({ selected, onSelect }: { selected: boolean; onSelect: (objectId: string) => void }) {
  return (
    <Anchored id="chair" selected={selected} onSelect={onSelect}>
      <RoundedBox args={[0.46, 0.06, 0.46]} radius={0.02} smoothness={3} position={[0, 0.48, 0]} castShadow>
        <meshStandardMaterial color="#e7e0d4" roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[0.42, 0.46, 0.05]} radius={0.018} smoothness={3} position={[0, 0.78, -0.2]} castShadow>
        <meshStandardMaterial color="#f3ece2" roughness={0.92} />
      </RoundedBox>
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.36, 12]} />
        <meshStandardMaterial color="#8e9399" metalness={0.68} roughness={0.32} />
      </mesh>
      {Array.from({ length: 5 }, (_, index) => {
        const angle = (index / 5) * Math.PI * 2;
        return (
          <group key={angle}>
            <mesh position={[Math.cos(angle) * 0.11, 0.05, Math.sin(angle) * 0.11]} rotation={[0, -angle, 0]}>
              <boxGeometry args={[0.22, 0.012, 0.016]} />
              <meshStandardMaterial color="#a0a6ac" metalness={0.62} roughness={0.34} />
            </mesh>
            <mesh position={[Math.cos(angle) * 0.2, 0.028, Math.sin(angle) * 0.2]}>
              <sphereGeometry args={[0.016, 10, 8]} />
              <meshStandardMaterial color="#6d7278" roughness={0.42} />
            </mesh>
          </group>
        );
      })}
    </Anchored>
  );
}

function Bed({ selected, onSelect }: { selected: boolean; onSelect: (objectId: string) => void }) {
  return (
    <Anchored id="bed" selected={selected} onSelect={onSelect}>
      <RoundedBox args={[0.96, 0.26, 1.62]} radius={0.02} smoothness={2} position={[0, 0.15, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#cbb89a" roughness={0.78} />
      </RoundedBox>
      <RoundedBox args={[0.9, 0.12, 1.5]} radius={0.03} smoothness={2} position={[0, 0.33, 0.02]} castShadow>
        <meshStandardMaterial color="#f4f0e8" roughness={0.94} />
      </RoundedBox>
      <mesh position={[0, 0.41, -0.52]} castShadow>
        <boxGeometry args={[0.7, 0.07, 0.3]} />
        <meshStandardMaterial color="#e3eef3" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.4, 0.22]} castShadow>
        <boxGeometry args={[0.88, 0.05, 0.95]} />
        <meshStandardMaterial color="#f7f4ee" roughness={0.93} />
      </mesh>
    </Anchored>
  );
}

const CABLE_PATHS = [
  [new THREE.Vector3(-0.34, 0.5, -0.06), new THREE.Vector3(-0.34, 0.12, 0.02), new THREE.Vector3(-0.26, -0.08, 0.06)],
  [new THREE.Vector3(0.02, 0.5, -0.1), new THREE.Vector3(0.02, 0.1, -0.02), new THREE.Vector3(0.08, -0.1, 0.04)],
  [new THREE.Vector3(0.34, 0.48, -0.02), new THREE.Vector3(0.34, 0.08, 0.04), new THREE.Vector3(0.24, -0.08, 0.1)],
];

function Cables({ selected, onSelect }: { selected: boolean; onSelect: (objectId: string) => void }) {
  const geometries = useMemo(
    () => CABLE_PATHS.map((points) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, 0.007, 5, false)),
    [],
  );
  return (
    <Anchored id="under-desk-cables" selected={selected} onSelect={onSelect}>
      {geometries.map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry}>
          <meshStandardMaterial color="#191b1f" roughness={0.74} />
        </mesh>
      ))}
    </Anchored>
  );
}

function paintStarField(
  geometry: THREE.BufferGeometry,
  count: number,
  surface: 'ceiling' | 'wall',
  elapsed: number,
  motion: LightingMotion,
  color: THREE.Color,
) {
  let positions = geometry.getAttribute('position')?.array as Float32Array | undefined;
  let starColors = geometry.getAttribute('color')?.array as Float32Array | undefined;
  if (!positions || positions.length !== count * 3) {
    positions = new Float32Array(count * 3);
    starColors = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const spin = (index * 2.399) % (Math.PI * 2);
      const radius = Math.sqrt((index + 0.5) / count);
      const reach = surface === 'ceiling' ? 1.05 : 0.72;
      if (surface === 'ceiling') {
        positions[index * 3] = Math.cos(spin) * radius * reach;
        positions[index * 3 + 1] = ((index % 5) - 2) * 0.004;
        positions[index * 3 + 2] = Math.sin(spin) * radius * reach * 0.72;
      } else {
        positions[index * 3] = Math.cos(spin) * radius * reach;
        positions[index * 3 + 1] = Math.sin(spin) * radius * reach * 0.7;
        positions[index * 3 + 2] = ((index % 4) - 1.5) * 0.006;
      }
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  }
  if (!starColors) return;
  for (let index = 0; index < count; index += 1) {
    const sample = galaxySelfDrivenSample(index + (surface === 'wall' ? 80 : 0), elapsed, motion);
    const radius = Math.sqrt((index + 0.5) / count);
    const falloff = Math.max(0, 1 - radius * 0.92);
    color.setRGB(sample.color[0], sample.color[1], sample.color[2], THREE.SRGBColorSpace);
    const shade = sample.twinkle * falloff;
    starColors[index * 3] = color.r * shade;
    starColors[index * 3 + 1] = color.g * shade;
    starColors[index * 3 + 2] = color.b * shade;
  }
  const attribute = geometry.getAttribute('color');
  if (attribute) attribute.needsUpdate = true;
}

function Galaxy({
  lighting,
  motion,
  tier,
  selected,
  onSelect,
}: {
  lighting: LumaLightingMode;
  motion: LightingMotion;
  tier: LumaQualityTier;
  selected: boolean;
  onSelect: (objectId: string) => void;
}) {
  const sprite = useSoftSprite();
  const count = qualityTiers[tier].starCount;
  const ceilingCount = Math.max(8, Math.ceil(count * 0.62));
  const wallCount = Math.max(8, count - ceilingCount);
  const ceiling = useRef<THREE.Points>(null);
  const wall = useRef<THREE.Points>(null);
  const nebula = useRef<THREE.MeshBasicMaterial>(null);
  const color = useMemo(() => new THREE.Color(), []);
  const night = lighting === 'night';
  useLayoutEffect(() => {
    if (ceiling.current) paintStarField(ceiling.current.geometry, ceilingCount, 'ceiling', 0, 'stopped', color);
    if (wall.current) paintStarField(wall.current.geometry, wallCount, 'wall', 0, 'stopped', color);
  }, [ceilingCount, color, wallCount]);
  useFrame((state) => {
    if (motion === 'stopped') return;
    const elapsed = state.clock.elapsedTime;
    if (ceiling.current) paintStarField(ceiling.current.geometry, ceilingCount, 'ceiling', elapsed, 'playing', color);
    if (wall.current) paintStarField(wall.current.geometry, wallCount, 'wall', elapsed, 'playing', color);
    if (nebula.current) {
      const sample = galaxySelfDrivenSample(3, elapsed, 'playing');
      nebula.current.color.setRGB(sample.color[0], sample.color[1], sample.color[2], THREE.SRGBColorSpace);
    }
  });
  return (
    <Anchored id="galaxy-projection" selected={selected} onSelect={onSelect}>
      <mesh castShadow position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.09, 20]} />
        <meshStandardMaterial color="#ddd8ce" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.022, 20]} />
        <meshStandardMaterial color="#1c1d2a" emissive="#8d7bc4" emissiveIntensity={night ? 0.55 : 0.12} />
      </mesh>
      <group position={[0.5, 2.34, 0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.55, 1.15]} />
          <meshBasicMaterial ref={nebula} map={sprite} color="#b7a4d8" transparent opacity={night ? 0.42 : 0.08} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh position={[0.28, 0.008, 0.08]} rotation={[Math.PI / 2, 0, 0.4]}>
          <planeGeometry args={[0.9, 0.7]} />
          <meshBasicMaterial map={sprite} color="#66e3ff" transparent opacity={night ? 0.26 : 0.05} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh position={[-0.32, 0.01, -0.06]} rotation={[Math.PI / 2, 0, -0.35]}>
          <planeGeometry args={[0.8, 0.62]} />
          <meshBasicMaterial map={sprite} color="#ff7aa2" transparent opacity={night ? 0.2 : 0.04} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <points ref={ceiling}>
          <bufferGeometry />
          <pointsMaterial map={sprite} size={night ? 0.085 : 0.04} vertexColors transparent opacity={night ? 0.9 : 0.35} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
        </points>
      </group>
      <group position={[0.22, 1.62, -1.02]}>
        <mesh>
          <planeGeometry args={[1.15, 0.72]} />
          <meshBasicMaterial map={sprite} color="#8d7cc0" transparent opacity={night ? 0.28 : 0.06} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <points ref={wall}>
          <bufferGeometry />
          <pointsMaterial map={sprite} size={night ? 0.06 : 0.03} vertexColors transparent opacity={night ? 0.75 : 0.28} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
        </points>
      </group>
    </Anchored>
  );
}
