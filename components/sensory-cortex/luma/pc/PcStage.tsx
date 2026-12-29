'use client';

/* WebGL materials, the camera, and the scene environment are mutable three.js objects. */
/* eslint-disable react-hooks/immutability */

import { ContactShadows, Html, OrbitControls, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Object3D,
  PMREMGenerator,
  Sprite,
  TubeGeometry,
  Vector3,
  type Material,
  type Mesh,
  type WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  cameraForView,
  componentBounds,
  visibleInView,
  writePositionForView,
} from './assembly';
import type { PcAssembly, PcFrameStats, PcLighting, PcNode, PcQualityTier, PcView, Vec3 } from './types';
import { adaptPcQualityAllowingRecovery, bloomForTier, devicePixelRatioCap, glassMode, initialPcQuality, lightRig } from './quality';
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
  const [tier, setTier] = useState<PcQualityTier>(() => props.quality ?? initialPcQuality(window.innerWidth, deviceMemory()));
  const activeTier = props.quality ?? tier;
  const hidden = useDocumentHidden();
  const pose = useMemo(
    () => cameraForView(props.assembly, props.view, {
      aspect: typeof window === 'undefined' ? 1.55 : Math.min(1.55, window.innerWidth / Math.max(1, window.innerHeight)),
    }),
    [props.assembly, props.view],
  );
  const [initialCamera] = useState(() => pose);
  const onStats = props.onStats;
  const qualityLocked = props.quality !== undefined;
  const fastWindows = useRef(0);
  const handleStats = useCallback((stats: PcFrameStats) => {
    onStats(stats);
    if (qualityLocked) return;
    setTier((current) => {
      const next = adaptPcQualityAllowingRecovery(current, stats.frameMs, fastWindows.current);
      fastWindows.current = next.fastWindows;
      return next.tier;
    });
  }, [onStats, qualityLocked]);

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
  // Geometry stays mounted when the quality tier changes. Rebuilding it reset mesh scales.
  const resources = useMemo(() => createPcResources('high'), []);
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.018, 0]} onClick={() => props.onSelectCatalogId(null)}>
        <planeGeometry args={[6, 6]} />
        <shadowMaterial opacity={props.tier === 'low' ? 0.28 : 0.45} />
      </mesh>
      {props.tier !== 'low' ? <StudioEnvironment /> : null}
      {props.tier !== 'low' ? (
        <ContactShadows position={[0, -0.017, 0]} opacity={0.55} scale={1.8} blur={2.4} far={0.9} resolution={props.tier === 'high' ? 512 : 256} color="#05070c" />
      ) : null}
      {props.assembly.nodes.map((entry) => (
        <ExhibitNode
          key={entry.meshId}
          entry={entry}
          resources={resources}
          view={props.view}
          reducedMotion={props.reducedMotion}
          rgbSimulation={props.rgbSimulation}
          selected={props.selectedCatalogId === entry.catalogId}
          hovered={props.hoveredCatalogId === entry.catalogId}
          tier={props.tier}
          onSelect={props.onSelectCatalogId}
          onHover={props.onHoverCatalogId}
        />
      ))}
      {selected ? <SelectionCage center={selected.center} size={selected.size} color="#66e3ff" opacity={0.95} /> : null}
      {hovered ? <SelectionCage center={hovered.center} size={hovered.size} color="#a78bfa" opacity={0.55} /> : null}
      {props.view === 'exploded' ? (
        <LeaderLines
          assembly={props.assembly}
          selectedCatalogId={props.selectedCatalogId}
          hoveredCatalogId={props.hoveredCatalogId}
        />
      ) : null}
      <FramedCamera
        assembly={props.assembly}
        view={props.view}
        selectedCatalogId={props.selectedCatalogId}
        reducedMotion={props.reducedMotion}
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={0.45}
        maxDistance={14}
        minPolarAngle={0.35}
        maxPolarAngle={props.view === 'rear' ? 1.52 : 1.35}
        enableDamping
        dampingFactor={0.08}
      />
      <FrameProbe quality={props.tier} onStats={props.onStats} />
      {bloomForTier(props.tier) === 'selective' ? (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom luminanceThreshold={0.86} luminanceSmoothing={0.2} intensity={0.28} mipmapBlur radius={0.32} />
        </EffectComposer>
      ) : null}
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

function StudioEnvironment() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.42;
    return () => {
      if (scene.environment === target.texture) scene.environment = null;
      target.texture.dispose();
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function FramedCamera({
  assembly,
  view,
  selectedCatalogId,
  reducedMotion,
}: {
  assembly: PcAssembly;
  view: PcView;
  selectedCatalogId: string | null;
  reducedMotion: boolean;
}) {
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const aspect = width / Math.max(1, height);
  const focus = selectedCatalogId ? componentBounds(assembly, selectedCatalogId, view) : null;
  const pose = useMemo(() => cameraForView(assembly, view, { aspect, focus }), [assembly, view, aspect, focus]);
  return <CameraRig pose={pose} reducedMotion={reducedMotion} />;
}

function leaderAnchor(entry: PcNode): Vec3 {
  if (entry.kind === 'cable' && entry.cableSamplesM && entry.cableSamplesM.length > 0) {
    const mid = entry.cableSamplesM[Math.floor(entry.cableSamplesM.length / 2)];
    return [mid[0], mid[1], mid[2]];
  }
  return [entry.positionM[0], entry.positionM[1], entry.positionM[2]];
}

function LeaderLines({
  assembly,
  selectedCatalogId,
  hoveredCatalogId,
}: {
  assembly: PcAssembly;
  selectedCatalogId: string | null;
  hoveredCatalogId: string | null;
}) {
  const labels = useMemo(() => {
    const seen = new Set<string>();
    const items: Array<{ catalogId: string; label: string; position: Vec3 }> = [];
    const focusId = selectedCatalogId ?? hoveredCatalogId;
    for (const entry of assembly.nodes) {
      if (seen.has(entry.catalogId) || entry.kind === 'fan-blades' || entry.kind === 'box-instances') continue;
      const offset = entry.explodedOffsetM;
      if (Math.hypot(offset[0], offset[1], offset[2]) < 0.04) continue;
      seen.add(entry.catalogId);
      if (entry.catalogId !== focusId) continue;
      const from = leaderAnchor(entry);
      items.push({
        catalogId: entry.catalogId,
        label: entry.callout ?? entry.label,
        position: [from[0] + offset[0], from[1] + offset[1] + entry.sizeM[1] / 2 + 0.05, from[2] + offset[2]],
      });
    }
    return items;
  }, [assembly, hoveredCatalogId, selectedCatalogId]);
  const geometry = useMemo(() => {
    const positions: number[] = [];
    const seen = new Set<string>();
    for (const entry of assembly.nodes) {
      if (seen.has(entry.catalogId) || entry.kind === 'fan-blades' || entry.kind === 'box-instances') continue;
      const offset = entry.explodedOffsetM;
      if (Math.hypot(offset[0], offset[1], offset[2]) < 0.04) continue;
      seen.add(entry.catalogId);
      const from = leaderAnchor(entry);
      positions.push(from[0], from[1], from[2]);
      positions.push(from[0] + offset[0], from[1] + offset[1], from[2] + offset[2]);
    }
    const lines = new BufferGeometry();
    lines.setAttribute('position', new Float32BufferAttribute(positions, 3));
    return lines;
  }, [assembly]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color="#d5deea" transparent opacity={0.72} />
      </lineSegments>
      {labels.map((item) => (
        <Html
          key={item.catalogId}
          position={item.position}
          center
          distanceFactor={1.6}
          style={{ pointerEvents: 'none' }}
          zIndexRange={[20, 0]}
        >
          <span
            data-exploded-label={item.catalogId}
            className="whitespace-nowrap rounded-full border border-white/20 bg-[#080c16]/85 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-[#e8eef8]"
          >
            {item.label}
          </span>
        </Html>
      ))}
    </>
  );
}

function Exposure({ lighting }: { lighting: PcLighting }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    gl.toneMapping = ACESFilmicToneMapping;
    gl.toneMappingExposure = lighting === 'night' ? 0.68 : 0.78;
  }, [gl, lighting]);
  return null;
}

function CameraRig({ pose, reducedMotion }: { pose: { position: Vec3; target: Vec3; fov: number }; reducedMotion: boolean }) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const controls = useThree((state) => state.controls) as { target: Vector3; update: () => void } | null;
  const signature = `${pose.position.join(',')}:${pose.target.join(',')}:${pose.fov}:${reducedMotion ? 1 : 0}`;
  const seen = useRef('');
  const framedOnce = useRef(false);
  useEffect(() => {
    const canvas = gl.domElement;
    const release = () => {
      cameraMotion.current = false;
    };
    canvas.addEventListener('pointerdown', release);
    canvas.addEventListener('wheel', release, { passive: true });
    return () => {
      canvas.removeEventListener('pointerdown', release);
      canvas.removeEventListener('wheel', release);
    };
  }, [gl]);
  useFrame((_, delta) => {
    if (seen.current !== signature) {
      seen.current = signature;
      cameraMotion.current = true;
    }
    if ('fov' in camera && camera.fov !== pose.fov) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
    if (!cameraMotion.current) return;
    const dx = pose.position[0] - camera.position.x;
    const dy = pose.position[1] - camera.position.y;
    const dz = pose.position[2] - camera.position.z;
    const snap = reducedMotion || !framedOnce.current || Math.hypot(dx, dy, dz) < 0.004;
    if (snap) {
      camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
      if (controls) {
        controls.target.set(pose.target[0], pose.target[1], pose.target[2]);
        controls.update();
      } else {
        camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
        return;
      }
      framedOnce.current = true;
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
    } else {
      camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
    }
  });
  return null;
}

function FrameProbe({ quality, onStats }: { quality: PcQualityTier; onStats: (stats: PcFrameStats) => void }) {
  const gl = useThree((state) => state.gl);
  const samples = useRef({ frames: 0, ms: 0, calls: 0, triangles: 0 });
  useEffect(() => {
    gl.info.autoReset = false;
    return () => {
      gl.info.autoReset = true;
    };
  }, [gl]);
  useFrame((_, delta) => {
    const bucket = samples.current;
    bucket.frames += 1;
    bucket.ms += delta * 1000;
    bucket.calls = gl.info.render.calls;
    bucket.triangles = gl.info.render.triangles;
    gl.info.reset();
    if (bucket.frames < 8) return;
    const frameMs = bucket.ms / bucket.frames;
    const drawCalls = bucket.calls;
    const triangles = bucket.triangles;
    bucket.frames = 0;
    bucket.ms = 0;
    onStats({ frameMs, drawCalls, triangles, quality });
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
  hovered,
  tier,
  onSelect,
  onHover,
}: {
  entry: PcNode;
  resources: PcResources;
  view: PcView;
  reducedMotion: boolean;
  rgbSimulation: boolean;
  selected: boolean;
  hovered: boolean;
  tier: PcQualityTier;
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
  const showCallout = Boolean(entry.hoverLabel || entry.callout) && (selected || hovered) && (entry.kind === 'box' || entry.kind === 'sphere' || entry.kind === 'cable' || Boolean(entry.hoverLabel));

  return (
    <group ref={ref} visible={visible}>
      <NodeBody entry={entry} resources={resources} material={entry.meshId === 'rear-tray-face' ? resources.trayPanel : entry.materialId === 'glass' && glassMode(tier) === 'alpha' ? resources.glassAlpha : material} pickable={pickable} handlers={handlers} rgbSimulation={rgbSimulation} reducedMotion={reducedMotion} tier={tier} highlighted={hovered || selected} />
      {showCallout && (entry.hoverLabel || entry.callout) ? (
        <Callout text={entry.hoverLabel ?? entry.callout ?? ''} tone={entry.schematic ? 'schematic' : entry.placeholder ? 'placeholder' : 'part'} offsetY={entry.sizeM[1] / 2 + 0.07} anchor={cableAnchor(entry)} />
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
  tier,
  highlighted,
}: {
  entry: PcNode;
  resources: PcResources;
  material: Material;
  pickable: boolean;
  handlers: PickHandlers;
  rgbSimulation: boolean;
  reducedMotion: boolean;
  tier: PcQualityTier;
  highlighted: boolean;
}) {
  const raycast = pickable ? undefined : noopRaycast;
  if (entry.kind === 'box' && tier !== 'low') {
    const radius = Math.min(0.008, entry.sizeM[0], entry.sizeM[1], entry.sizeM[2]) * 0.42;
    return (
      <RoundedBox
        args={[entry.sizeM[0], entry.sizeM[1], entry.sizeM[2]]}
        radius={Math.max(0.0012, radius)}
        smoothness={2}
        bevelSegments={2}
        material={material}
        name={entry.meshId}
        castShadow
        receiveShadow
        {...(raycast ? { raycast } : {})}
        {...handlers}
      />
    );
  }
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
    if (!entry.ribbon) {
      return (
        <CableTube
          samples={entry.cableSamplesM}
          radius={Math.max(entry.cableWidthM, entry.cableThicknessM) * 0.52}
          color={entry.sleeveColor ?? '#2a3038'}
          highlighted={highlighted}
          {...(raycast ? { raycast } : {})}
          handlers={handlers}
        />
      );
    }
    return (
      <CableRibbon
        samples={entry.cableSamplesM}
        width={entry.cableWidthM}
        thickness={entry.cableThicknessM}
        geometry={resources.geometries.box}
        material={material}
        rgbSimulation={rgbSimulation}
        reducedMotion={reducedMotion}
        ribbon
        strandCount={entry.strandCount ?? 24}
        highlighted={highlighted}
        face={entry.rearOnly ? 1 : -1}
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

function CableTube({
  samples,
  radius,
  color,
  highlighted,
  raycast,
  handlers,
}: {
  samples: Vec3[];
  radius: number;
  color: string;
  highlighted: boolean;
  raycast?: typeof noopRaycast;
  handlers: PickHandlers;
}) {
  const geometry = useMemo(() => {
    const curve = new CatmullRomCurve3(samples.map((point) => new Vector3(point[0], point[1], point[2])));
    return new TubeGeometry(curve, Math.max(28, samples.length), radius, 10, false);
  }, [radius, samples]);
  const material = useMemo(() => new MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.02,
    emissive: '#6d7c8c',
    emissiveIntensity: 0.02,
  }), [color]);
  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);
  useFrame(() => {
    material.emissiveIntensity = highlighted ? 0.55 : 0.03;
    material.color.set(highlighted ? '#e4edf6' : color);
  });
  return <mesh geometry={geometry} material={material} {...(raycast ? { raycast } : {})} {...handlers} />;
}

function cableAnchor(entry: PcNode): Vec3 | null {
  if (entry.kind !== 'cable' || !entry.cableSamplesM?.length) return null;
  const mid = entry.cableSamplesM[Math.floor(entry.cableSamplesM.length / 2)];
  return [mid[0], mid[1] + 0.03, mid[2]];
}

function ribbonBasis(tangent: Vector3, face: number, side: Vector3, normal: Vector3) {
  // Keep the wide face toward the glass. Do not flip the frame when the curve turns.
  normal.set(face < 0 ? -0.92 : face, face < 0 ? 0.08 : 0, face < 0 ? 0.28 : 0);
  normal.normalize();
  side.crossVectors(normal, tangent);
  if (side.lengthSq() < 1e-6) {
    side.crossVectors(new Vector3(0, 1, 0), tangent);
    if (side.lengthSq() < 1e-6) side.set(0, 0, 1);
  }
  side.normalize();
  if (side.y < 0) side.negate();
  normal.crossVectors(tangent, side).normalize();
}

function CableRibbon({
  samples,
  width,
  thickness,
  geometry,
  material,
  rgbSimulation,
  reducedMotion,
  ribbon,
  strandCount,
  highlighted,
  face,
  raycast,
  handlers,
}: {
  samples: Vec3[];
  width: number;
  thickness: number;
  geometry: PcResources['geometries']['box'];
  material: Material;
  rgbSimulation: boolean;
  reducedMotion: boolean;
  ribbon: boolean;
  strandCount: number;
  highlighted: boolean;
  face: number;
  raycast?: typeof noopRaycast;
  handlers: PickHandlers;
}) {
  const segments = Math.max(1, samples.length - 1);
  const strands = Math.max(1, strandCount);
  const count = segments * strands;
  const ref = useRef<InstancedMesh>(null);
  const flow = useMemo(() => ({ value: 0 }), []);
  const lit = useMemo(() => ({ value: 0 }), []);
  const glow = useMemo(() => ({ value: 0 }), []);
  const ribbonMaterial = useMemo(() => {
    if (!ribbon) return null;
    const next = new MeshStandardMaterial({
      color: '#f4f7fb',
      roughness: 0.28,
      metalness: 0.02,
      transparent: false,
      opacity: 1,
      emissive: '#9ecbff',
      emissiveIntensity: 0.2,
      depthWrite: true,
    });
    next.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = flow;
      shader.uniforms.uLit = lit;
      shader.uniforms.uGlow = glow;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aAlong;\nattribute float aStrand;\nvarying float vAlong;\nvarying float vStrand;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = aAlong;\nvStrand = aStrand;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uLit;\nuniform float uGlow;\nvarying float vAlong;\nvarying float vStrand;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float wave = fract(vAlong * 1.7 - uTime * 0.26 + vStrand * 0.018);
          vec3 rainbow = 0.52 + 0.48 * cos(6.28318 * (wave + vec3(0.0, 0.33, 0.67)));
          rainbow = pow(rainbow, vec3(0.78));
          vec3 idle = vec3(0.62, 0.66, 0.72);
          vec3 litColor = mix(idle, rainbow, uLit);
          diffuseColor.rgb = litColor;
          totalEmissiveRadiance += litColor * (0.7 + uLit * (2.15 + uGlow * 0.55));
        `);
    };
    next.customProgramCacheKey = () => 'strimer-ribbon';
    return next;
  }, [flow, glow, lit, ribbon]);
  const sleeveMaterial = useMemo(() => {
    if (ribbon) return null;
    const source = material as MeshStandardMaterial;
    const next = source.clone();
    next.color = new Color('#8b95a1');
    next.roughness = 0.5;
    next.metalness = 0.16;
    next.emissive = new Color('#c5d0dc');
    next.emissiveIntensity = 0.12;
    next.vertexColors = false;
    return next;
  }, [material, ribbon]);
  const ribbonGeometry = useMemo(() => {
    if (!ribbon) return geometry;
    const next = geometry.clone();
    const along = new Float32Array(count);
    const strand = new Float32Array(count);
    for (let strandIndex = 0; strandIndex < strands; strandIndex += 1) {
      for (let index = 0; index < segments; index += 1) {
        const slot = strandIndex * segments + index;
        along[slot] = segments <= 1 ? 0 : index / (segments - 1);
        strand[slot] = strands <= 1 ? 0 : strandIndex / (strands - 1);
      }
    }
    next.setAttribute('aAlong', new InstancedBufferAttribute(along, 1));
    next.setAttribute('aStrand', new InstancedBufferAttribute(strand, 1));
    return next;
  }, [count, geometry, ribbon, segments, strands]);
  useEffect(() => () => {
    ribbonMaterial?.dispose();
    sleeveMaterial?.dispose();
    if (ribbon) ribbonGeometry.dispose();
  }, [ribbon, ribbonGeometry, ribbonMaterial, sleeveMaterial]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const tangent = new Vector3();
    const side = new Vector3();
    const normal = new Vector3();
    const basis = new Matrix4();
    const carried = new Vector3();
    let hasCarry = false;
    const frames: Array<{ side: Vector3; normal: Vector3; tangent: Vector3; length: number; mid: Vector3 }> = [];
    for (let index = 0; index < segments; index += 1) {
      const a = samples[index];
      const b = samples[Math.min(index + 1, samples.length - 1)];
      tangent.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const length = Math.max(tangent.length(), 0.001);
      tangent.multiplyScalar(1 / length);
      if (!hasCarry) {
        ribbonBasis(tangent, face, side, normal);
        carried.copy(side);
        hasCarry = true;
      } else {
        side.copy(carried).addScaledVector(tangent, -carried.dot(tangent));
        if (side.lengthSq() < 1e-6) ribbonBasis(tangent, face, side, normal);
        else side.normalize();
        if (side.dot(carried) < 0) side.negate();
        normal.crossVectors(tangent, side).normalize();
        carried.copy(side);
      }
      frames.push({
        side: side.clone(),
        normal: normal.clone(),
        tangent: tangent.clone(),
        length,
        mid: new Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2),
      });
    }
    for (let strandIndex = 0; strandIndex < strands; strandIndex += 1) {
      const angle = strands <= 1 ? 0 : (strandIndex / strands) * Math.PI * 2;
        const lateral = ribbon
          ? (strandIndex - (strands - 1) / 2) * (width / strands)
          : strands <= 1 ? 0 : Math.cos(angle) * width * 0.18;
        const lift = ribbon ? 0.0004 : strands <= 1 ? 0 : Math.sin(angle) * thickness * 0.18;
      for (let index = 0; index < segments; index += 1) {
        const frame = frames[index];
        const slot = strandIndex * segments + index;
        const strandWidth = ribbon ? (width / strands) * 0.9 : strands <= 1 ? width : Math.max(width * 0.55, thickness * 0.55);
        const strandThick = ribbon ? thickness : strands <= 1 ? thickness : Math.max(thickness * 0.55, width * 0.55);
        scratchObject.position.set(
          frame.mid.x + frame.side.x * lateral + frame.normal.x * lift,
          frame.mid.y + frame.side.y * lateral + frame.normal.y * lift,
          frame.mid.z + frame.side.z * lateral + frame.normal.z * lift,
        );
        basis.makeBasis(frame.side, frame.normal, frame.tangent);
        scratchObject.quaternion.setFromRotationMatrix(basis);
        scratchObject.scale.set(strandWidth, strandThick, frame.length * 1.45);
        scratchObject.updateMatrix();
        mesh.setMatrixAt(slot, scratchObject.matrix);
        if (!ribbon) {
          scratchColor.set(highlighted ? '#f4f7fb' : '#ffffff');
          mesh.setColorAt(slot, scratchColor);
        }
      }
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, face, highlighted, ribbon, samples, segments, strands, thickness, width]);
  useFrame(({ clock }) => {
    flow.value = reducedMotion || !rgbSimulation ? 0 : clock.elapsedTime;
    lit.value = rgbSimulation ? 1 : 0;
    glow.value = highlighted ? 1 : 0;
    if (sleeveMaterial) sleeveMaterial.emissiveIntensity = highlighted ? 0.42 : 0.04;
  });
  const drawMaterial = ribbonMaterial ?? sleeveMaterial ?? material;
  return (
    <group>
      {ribbon ? (
        <CableSheath samples={samples} width={width} thickness={thickness} face={face} geometry={geometry} />
      ) : null}
      <instancedMesh ref={ref} args={[ribbonGeometry, drawMaterial, count]} dispose={null} {...(raycast ? { raycast } : {})} {...handlers} />
    </group>
  );
}

function CableSheath({
  samples,
  width,
  thickness,
  face,
  geometry,
}: {
  samples: Vec3[];
  width: number;
  thickness: number;
  face: number;
  geometry: PcResources['geometries']['box'];
}) {
  const segments = Math.max(1, samples.length - 1);
  const ref = useRef<InstancedMesh>(null);
  const material = useMemo(() => new MeshStandardMaterial({
    color: '#d5e4f2',
    roughness: 0.22,
    metalness: 0.02,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    emissive: '#8eb6d8',
    emissiveIntensity: 0.18,
  }), []);
  useEffect(() => () => material.dispose(), [material]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const tangent = new Vector3();
    const side = new Vector3();
    const normal = new Vector3();
    const basis = new Matrix4();
    const carried = new Vector3();
    let hasCarry = false;
    for (let index = 0; index < segments; index += 1) {
      const a = samples[index];
      const b = samples[Math.min(index + 1, samples.length - 1)];
      tangent.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const length = Math.max(tangent.length(), 0.001);
      tangent.multiplyScalar(1 / length);
      if (!hasCarry) {
        ribbonBasis(tangent, face, side, normal);
        carried.copy(side);
        hasCarry = true;
      } else {
        side.copy(carried).addScaledVector(tangent, -carried.dot(tangent));
        if (side.lengthSq() < 1e-6) ribbonBasis(tangent, face, side, normal);
        else side.normalize();
        if (side.dot(carried) < 0) side.negate();
        normal.crossVectors(tangent, side).normalize();
        carried.copy(side);
      }
      scratchObject.position.set(
        (a[0] + b[0]) / 2 - normal.x * thickness * 0.55,
        (a[1] + b[1]) / 2 - normal.y * thickness * 0.55,
        (a[2] + b[2]) / 2 - normal.z * thickness * 0.55,
      );
      basis.makeBasis(side, normal, tangent);
      scratchObject.quaternion.setFromRotationMatrix(basis);
      scratchObject.scale.set(width * 1.06, thickness * 0.45, length * 1.45);
      scratchObject.updateMatrix();
      mesh.setMatrixAt(index, scratchObject.matrix);
    }
    mesh.count = segments;
    mesh.instanceMatrix.needsUpdate = true;
  }, [face, samples, segments, thickness, width]);
  return <instancedMesh ref={ref} args={[geometry, material, segments]} dispose={null} raycast={noopRaycast} />;
}

function Callout({ text, tone, offsetY, anchor }: { text: string; tone: 'placeholder' | 'schematic' | 'part'; offsetY: number; anchor?: Vec3 | null }) {
  const texture = useMemo(() => createLabelTexture(text, tone), [text, tone]);
  const sprite = useRef<Sprite>(null);
  const world = useMemo(() => new Vector3(), []);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame(({ camera }) => {
    const node = sprite.current;
    if (!node) return;
    node.getWorldPosition(world);
    const distance = camera.position.distanceTo(world);
    const width = Math.min(0.26, Math.max(0.14, distance * 0.16));
    node.scale.set(width, width * 0.25, 1);
  });
  const position: Vec3 = anchor ?? [0, offsetY, 0];
  return (
    <sprite ref={sprite} position={position} scale={[0.2, 0.05, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  );
}
