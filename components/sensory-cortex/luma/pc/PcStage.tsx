'use client';

/* WebGL materials, the camera, and the scene environment are mutable three.js objects. */
/* eslint-disable react-hooks/immutability */

import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  Color,
  EdgesGeometry,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
  type Material,
  type Mesh,
  type WebGLRenderer,
} from 'three';
import {
  cameraForView,
  componentBounds,
  visibleInView,
  writePositionForView,
} from './assembly';
import type { PcAssembly, PcFrameStats, PcLighting, PcNode, PcQualityTier, PcView, Vec3 } from './types';
import { devicePixelRatioCap, initialPcQuality, lightRig } from './quality';
import { createLabelTexture, createPcResources, type PcResources } from './resources';

const noopRaycast: Mesh['raycast'] = () => undefined;
const scratchObject = new Object3D();
const scratchColor = new Color();
const PALETTE = ['#66e3ff', '#a78bfa', '#ff7aa2', '#f7c66b'];

type StageProps = {
  assembly: PcAssembly;
  view: PcView;
  selectedCatalogId: string | null;
  hoveredCatalogId: string | null;
  reducedMotion: boolean;
  rgbSimulation: boolean;
  lighting: PcLighting;
  quality?: PcQualityTier;
  onSelectCatalogId: (catalogId: string | null) => void;
  onHoverCatalogId: (catalogId: string | null) => void;
  onStats: (stats: PcFrameStats) => void;
  onContextLost: () => void;
  keepAwake?: boolean;
};

export function PcStage(props: StageProps) {
  const [tier] = useState<PcQualityTier>(() => props.quality ?? initialPcQuality(window.innerWidth, deviceMemory()));
  const activeTier = props.quality ?? tier;
  const hidden = useDocumentHidden();
  const pose = useMemo(() => cameraForView(props.assembly, props.view), [props.assembly, props.view]);
  const [initialCamera] = useState(() => pose);
  const onStats = props.onStats;
  const handleStats = useCallback((stats: PcFrameStats) => {
    onStats(stats);
  }, [onStats]);

  return (
    <Canvas
      className="h-full w-full touch-none"
      shadows={false}
      dpr={[1, devicePixelRatioCap(activeTier)]}
      frameloop={hidden && !props.keepAwake ? 'never' : 'always'}
      camera={{ position: initialCamera.position, fov: initialCamera.fov, near: 0.05, far: 24 }}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      onPointerMissed={() => props.onSelectCatalogId(null)}
    >
      <color attach="background" args={['#080c16']} />
      <PcWorld {...props} tier={activeTier} pose={pose} onStats={handleStats} />
    </Canvas>
  );
}

function deviceMemory(): number | undefined {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return nav.deviceMemory;
}

function useDocumentHidden(): boolean {
  return useSyncExternalStore(
    (notify) => {
      document.addEventListener('visibilitychange', notify);
      return () => document.removeEventListener('visibilitychange', notify);
    },
    () => document.hidden,
    () => false,
  );
}

function PcWorld(props: StageProps & { tier: PcQualityTier; pose: ReturnType<typeof cameraForView>; onStats: (stats: PcFrameStats) => void }) {
  const { onContextLost } = props;
  const resources = useMemo(() => createPcResources(props.tier), [props.tier]);
  const gl = useThree((state) => state.gl);
  useEffect(() => () => {
    resources.dispose();
  }, [resources]);
  useEffect(() => {
    const renderer = gl;
    return () => {
      window.setTimeout(() => {
        if (!renderer.domElement.isConnected) releaseRenderer(renderer);
      }, 0);
    };
  }, [gl]);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onContextLost]);

  useEffect(() => {
    const shroud = resources.materials.shroud as MeshStandardMaterial;
    const open = props.view === 'cutaway';
    shroud.transparent = open;
    shroud.opacity = open ? 0.14 : 1;
    shroud.depthWrite = !open;
    shroud.needsUpdate = true;
  }, [props.view, resources]);

  useEffect(() => {
    const glow = props.rgbSimulation ? (props.lighting === 'night' ? 2.2 : 1.45) : 0.12;
    for (const id of ['fan-ring-cyan', 'fan-ring-violet', 'fan-ring-rose'] as const) {
      (resources.materials[id] as MeshStandardMaterial).emissiveIntensity = props.reducedMotion ? Math.min(glow, 0.9) : glow;
    }
  }, [props.lighting, props.reducedMotion, props.rgbSimulation, resources]);

  const lights = lightRig(props.tier, props.lighting, props.view);
  const selected = props.selectedCatalogId ? componentBounds(props.assembly, props.selectedCatalogId, props.view) : null;
  const hovered = props.hoveredCatalogId && props.hoveredCatalogId !== props.selectedCatalogId
    ? componentBounds(props.assembly, props.hoveredCatalogId, props.view)
    : null;

  return (
    <>
      <Exposure lighting={props.lighting} />
      {lights.map((light) => {
        if (light.type === 'hemisphere') {
          return <hemisphereLight key={light.id} args={[light.sky, light.ground, light.intensity]} />;
        }
        if (light.type === 'directional') {
          return (
            <directionalLight
              key={light.id}
              position={light.position}
              intensity={light.intensity}
              color={light.color}
              castShadow={light.shadow}
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-near={0.4}
              shadow-camera-far={8}
              shadow-camera-left={-0.9}
              shadow-camera-right={0.9}
              shadow-camera-top={0.9}
              shadow-camera-bottom={-0.9}
              shadow-bias={-0.0004}
            />
          );
        }
        return <pointLight key={light.id} position={light.position} intensity={light.intensity} color={light.color} distance={light.distance} decay={2} />;
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.017, 0]} onClick={() => props.onSelectCatalogId(null)}>
        <circleGeometry args={[0.55, 64]} />
        <meshStandardMaterial color={props.lighting === 'night' ? '#07090f' : '#10151f'} roughness={0.9} metalness={0.04} />
      </mesh>
      {props.assembly.nodes.map((entry) => (
        <ExhibitNode
          key={entry.meshId}
          entry={entry}
          resources={resources}
          view={props.view}
          reducedMotion={props.reducedMotion}
          rgbSimulation={props.rgbSimulation && !props.reducedMotion}
          selected={props.selectedCatalogId === entry.catalogId}
          onSelect={props.onSelectCatalogId}
          onHover={props.onHoverCatalogId}
        />
      ))}
      {selected ? <SelectionCage center={selected.center} size={selected.size} color="#66e3ff" opacity={0.95} /> : null}
      {hovered ? <SelectionCage center={hovered.center} size={hovered.size} color="#a78bfa" opacity={0.55} /> : null}
      <CameraRig pose={props.pose} reducedMotion={props.reducedMotion} />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={0.45}
        maxDistance={8}
        minPolarAngle={0.35}
        maxPolarAngle={1.35}
        enableDamping
        dampingFactor={0.08}
        onStart={() => { cameraMotion.current = false; }}
      />
      <FrameProbe quality={props.tier} onStats={props.onStats} />
    </>
  );
}

const releasedRenderers = new WeakSet<WebGLRenderer>();
const cameraMotion = { current: true };

function releaseRenderer(gl: WebGLRenderer) {
  if (releasedRenderers.has(gl)) return;
  releasedRenderers.add(gl);
  gl.dispose();
}

function Exposure({ lighting }: { lighting: PcLighting }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    gl.toneMapping = ACESFilmicToneMapping;
    gl.toneMappingExposure = lighting === 'night' ? 0.7 : 0.92;
  }, [gl, lighting]);
  return null;
}

function CameraRig({ pose, reducedMotion }: { pose: { position: Vec3; target: Vec3 }; reducedMotion: boolean }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as { target: Vector3; update: () => void } | null;
  const signature = `${pose.position.join(',')}:${pose.target.join(',')}:${reducedMotion ? 1 : 0}`;
  const seen = useRef('');
  useFrame((_, delta) => {
    if (seen.current !== signature) {
      seen.current = signature;
      cameraMotion.current = true;
    }
    if (!cameraMotion.current) return;
    const dx = pose.position[0] - camera.position.x;
    const dy = pose.position[1] - camera.position.y;
    const dz = pose.position[2] - camera.position.z;
    if (reducedMotion || Math.hypot(dx, dy, dz) < 0.004) {
      camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
      if (controls) controls.target.set(pose.target[0], pose.target[1], pose.target[2]);
      controls?.update();
      cameraMotion.current = false;
      return;
    }
    const k = 1 - Math.exp(-delta * 3.4);
    camera.position.x += dx * k;
    camera.position.y += dy * k;
    camera.position.z += dz * k;
    if (controls) {
      controls.target.x += (pose.target[0] - controls.target.x) * k;
      controls.target.y += (pose.target[1] - controls.target.y) * k;
      controls.target.z += (pose.target[2] - controls.target.z) * k;
      controls.update();
    }
  });
  return null;
}

function FrameProbe({ quality, onStats }: { quality: PcQualityTier; onStats: (stats: PcFrameStats) => void }) {
  const gl = useThree((state) => state.gl);
  const samples = useRef({ frames: 0, ms: 0 });
  useFrame((_, delta) => {
    const bucket = samples.current;
    bucket.frames += 1;
    bucket.ms += delta * 1000;
    if (bucket.frames < 20) return;
    const frameMs = bucket.ms / bucket.frames;
    bucket.frames = 0;
    bucket.ms = 0;
    onStats({
      frameMs,
      drawCalls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      quality,
    });
  });
  return null;
}

function SelectionCage({ center, size, color, opacity }: { center: Vec3; size: Vec3; color: string; opacity: number }) {
  const width = size[0];
  const height = size[1];
  const depth = size[2];
  const geometry = useMemo(() => {
    const box = new BoxGeometry(Math.max(width, 0.012) * 1.04, Math.max(height, 0.012) * 1.04, Math.max(depth, 0.012) * 1.04);
    const edges = new EdgesGeometry(box);
    box.dispose();
    return edges;
  }, [width, height, depth]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineSegments geometry={geometry} position={center}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  );
}

function ExhibitNode({
  entry,
  resources,
  view,
  reducedMotion,
  rgbSimulation,
  selected,
  onSelect,
  onHover,
}: {
  entry: PcNode;
  resources: PcResources;
  view: PcView;
  reducedMotion: boolean;
  rgbSimulation: boolean;
  selected: boolean;
  onSelect: (catalogId: string | null) => void;
  onHover: (catalogId: string | null) => void;
}) {
  const ref = useRef<Group>(null);
  const scratch = useRef<Vec3>([0, 0, 0]);
  const placed = useRef(false);
  const visible = visibleInView(entry, view);
  useLayoutEffect(() => {
    const group = ref.current;
    if (!group) return;
    group.rotation.set(entry.rotationRad[0], entry.rotationRad[1], entry.rotationRad[2]);
    if (!placed.current || reducedMotion) {
      writePositionForView(entry, view, scratch.current);
      group.position.set(scratch.current[0], scratch.current[1], scratch.current[2]);
      placed.current = true;
    }
  }, [entry, reducedMotion, view]);
  useFrame((_, delta) => {
    const group = ref.current;
    if (!group) return;
    writePositionForView(entry, view, scratch.current);
    if (reducedMotion) {
      group.position.set(scratch.current[0], scratch.current[1], scratch.current[2]);
      return;
    }
    const k = 1 - Math.exp(-delta * 6);
    group.position.x += (scratch.current[0] - group.position.x) * k;
    group.position.y += (scratch.current[1] - group.position.y) * k;
    group.position.z += (scratch.current[2] - group.position.z) * k;
  });

  const material = resources.materials[entry.materialId];
  const pickable = entry.hitTarget && !(entry.meshId === 'case-shroud' && view === 'cutaway');
  const handlers: PickHandlers = pickable ? {
    onClick: (event) => {
      event.stopPropagation();
      onSelect(entry.catalogId);
    },
    onPointerOver: (event) => {
      event.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHover(entry.catalogId);
    },
    onPointerOut: () => {
      document.body.style.cursor = '';
      onHover(null);
    },
  } : {};
  const showCallout = Boolean(entry.callout)
    && (entry.kind === 'box' || entry.kind === 'sphere')
    && (selected || (view !== 'exterior' && (entry.placeholder || entry.schematic)));

  return (
    <group ref={ref} visible={visible}>
      <NodeBody entry={entry} resources={resources} material={material} pickable={pickable} handlers={handlers} rgbSimulation={rgbSimulation} reducedMotion={reducedMotion} />
      {showCallout && entry.callout ? (
        <Callout text={entry.callout} tone={entry.schematic ? 'schematic' : entry.placeholder ? 'placeholder' : 'part'} offsetY={entry.sizeM[1] / 2 + 0.045} />
      ) : null}
    </group>
  );
}

type PickHandlers = {
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
  onPointerOver?: (event: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: (event: ThreeEvent<PointerEvent>) => void;
};

function NodeBody({
  entry,
  resources,
  material,
  pickable,
  handlers,
  rgbSimulation,
  reducedMotion,
}: {
  entry: PcNode;
  resources: PcResources;
  material: Material;
  pickable: boolean;
  handlers: PickHandlers;
  rgbSimulation: boolean;
  reducedMotion: boolean;
}) {
  const raycast = pickable ? undefined : noopRaycast;
  if (entry.kind === 'box') {
    return (
      <mesh
        geometry={resources.geometries.box}
        material={material}
        name={entry.meshId}
        scale={entry.sizeM}
        receiveShadow={false}
        dispose={null}
        {...(raycast ? { raycast } : {})}
        {...handlers}
      />
    );
  }
  if (entry.kind === 'sphere') {
    return (
      <mesh geometry={resources.geometries.sphere} material={material} scale={entry.sizeM} dispose={null} {...(raycast ? { raycast } : {})} {...handlers} />
    );
  }
  if (entry.kind === 'disc') {
    return (
      <mesh geometry={resources.geometries.disc} material={material} scale={[entry.sizeM[0], entry.sizeM[1], 1]} dispose={null} {...(raycast ? { raycast } : {})} {...handlers} />
    );
  }
  if (entry.kind === 'fan-ring') {
    return (
      <mesh geometry={resources.geometries.torus} material={material} dispose={null} {...(raycast ? { raycast } : {})} {...handlers} />
    );
  }
  if (entry.kind === 'fan-blades') {
    return (
      <SpinningBlades geometry={resources.geometries.blades} material={material} spin={entry.spin ?? 0} rgbSimulation={rgbSimulation} reducedMotion={reducedMotion} />
    );
  }
  if (entry.kind === 'box-instances' && entry.instancePositionsM) {
    return (
      <Instances positions={entry.instancePositionsM} geometry={resources.geometries.box} material={material} scale={entry.sizeM} />
    );
  }
  if (entry.kind === 'cable' && entry.cableSamplesM && entry.cableWidthM && entry.cableThicknessM) {
    return (
      <CableRibbon
        samples={entry.cableSamplesM}
        width={entry.cableWidthM}
        thickness={entry.cableThicknessM}
        geometry={resources.geometries.box}
        material={material}
        rgbSimulation={rgbSimulation}
        {...(raycast ? { raycast } : {})}
        handlers={handlers}
      />
    );
  }
  return null;
}

function SpinningBlades({
  geometry,
  material,
  spin,
  rgbSimulation,
  reducedMotion,
}: {
  geometry: PcResources['geometries']['blades'];
  material: Material;
  spin: number;
  rgbSimulation: boolean;
  reducedMotion: boolean;
}) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!rgbSimulation || reducedMotion || !ref.current) return;
    ref.current.rotation.z += delta * spin;
  });
  return (
    <group ref={ref}>
      <mesh geometry={geometry} material={material} dispose={null} />
    </group>
  );
}

function Instances({
  positions,
  geometry,
  material,
  scale,
}: {
  positions: Vec3[];
  geometry: PcResources['geometries']['box'];
  material: Material;
  scale: Vec3;
}) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    positions.forEach((position, index) => {
      scratchObject.position.set(position[0], position[1], position[2]);
      scratchObject.scale.set(scale[0], scale[1], scale[2]);
      scratchObject.rotation.set(0, 0, 0);
      scratchObject.updateMatrix();
      mesh.setMatrixAt(index, scratchObject.matrix);
    });
    mesh.count = positions.length;
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions, scale]);
  return <instancedMesh ref={ref} args={[geometry, material, positions.length]} dispose={null} />;
}

function CableRibbon({
  samples,
  width,
  thickness,
  geometry,
  material,
  rgbSimulation,
  raycast,
  handlers,
}: {
  samples: Vec3[];
  width: number;
  thickness: number;
  geometry: PcResources['geometries']['box'];
  material: Material;
  rgbSimulation: boolean;
  raycast?: typeof noopRaycast;
  handlers: PickHandlers;
}) {
  const count = Math.max(1, samples.length - 1);
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const direction = new Vector3();
    for (let index = 0; index < count; index += 1) {
      const a = samples[index];
      const b = samples[Math.min(index + 1, samples.length - 1)];
      direction.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const length = Math.max(direction.length(), 0.001);
      scratchObject.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      scratchObject.scale.set(width, thickness, length);
      scratchObject.lookAt(scratchObject.position.x + direction.x, scratchObject.position.y + direction.y, scratchObject.position.z + direction.z);
      scratchObject.updateMatrix();
      mesh.setMatrixAt(index, scratchObject.matrix);
      scratchColor.set(rgbSimulation ? PALETTE[index % PALETTE.length] : '#8d93a0');
      mesh.setColorAt(index, scratchColor);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, rgbSimulation, samples, thickness, width]);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh || !rgbSimulation) return;
    const shift = Math.floor(clock.elapsedTime * 2);
    for (let index = 0; index < count; index += 1) {
      scratchColor.set(PALETTE[(index + shift) % PALETTE.length]);
      mesh.setColorAt(index, scratchColor);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geometry, material, count]} dispose={null} {...(raycast ? { raycast } : {})} {...handlers} />;
}

function Callout({ text, tone, offsetY }: { text: string; tone: 'placeholder' | 'schematic' | 'part'; offsetY: number }) {
  const texture = useMemo(() => createLabelTexture(text, tone), [text, tone]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={[0, offsetY, 0]} scale={[0.2, 0.05, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  );
}
