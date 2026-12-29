'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { historicalUcsdRoomFixture } from '@/lib/sensory-cortex/contracts';
import { pcFocusCameraFromSeed, referenceCameraFromSeed } from './camera';
import { paintEnvironment } from './textures';
import { resolveCameraMode, resolveLightingMotion } from './drivers';
import { disposeRenderer, disposeSceneResources } from './dispose';
import { HistoricalRoomScene } from './RoomMeshes';
import { adaptQualityTierAllowingRecovery, initialQualityTier, qualityTiers, REALTIME_LIGHT_COUNT } from './quality';
import { selectionFromObjectId } from './selection';
import { useLumaRoomStore } from './store';
import type { LumaQualityTier, LumaRoomCanvasProps, LumaRoomSelection } from './types';

export { REALTIME_LIGHT_COUNT };

function useMediaReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function SeededCamera({
  pose,
  snapToken,
  reducedMotion,
}: {
  pose: ReturnType<typeof referenceCameraFromSeed>;
  snapToken: string;
  reducedMotion: boolean;
}) {
  const applied = useRef('');
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, controls }, delta) => {
    const orbit = controls as { target?: THREE.Vector3; update?: () => void } | null;
    if (reducedMotion) {
      if (applied.current === snapToken) return;
      applied.current = snapToken;
      camera.position.set(pose.positionM[0], pose.positionM[1], pose.positionM[2]);
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = pose.fovDeg;
        camera.near = pose.near;
        camera.far = pose.far;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(pose.targetM[0], pose.targetM[1], pose.targetM[2]);
      orbit?.target?.set(pose.targetM[0], pose.targetM[1], pose.targetM[2]);
      orbit?.update?.();
      return;
    }
    const ease = 1 - Math.exp(-delta * 3.4);
    camera.position.x += (pose.positionM[0] - camera.position.x) * ease;
    camera.position.y += (pose.positionM[1] - camera.position.y) * ease;
    camera.position.z += (pose.positionM[2] - camera.position.z) * ease;
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - pose.fovDeg) > 0.05) {
      camera.fov += (pose.fovDeg - camera.fov) * ease;
      camera.updateProjectionMatrix();
    }
    target.set(pose.targetM[0], pose.targetM[1], pose.targetM[2]);
    if (orbit?.target) orbit.target.lerp(target, ease);
    camera.lookAt(orbit?.target ?? target);
    orbit?.update?.();
    applied.current = snapToken;
  });
  return null;
}

function InvalidateOn({ token }: { token: string }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [invalidate, token]);
  return null;
}

function FrameProbe({
  onSample,
}: {
  onSample?: (sample: { averageFrameMs: number; drawCalls: number }) => void;
}) {
  const samples = useRef<number[]>([]);
  const drawCalls = useRef(0);
  const patched = useRef(false);
  useFrame(({ gl }, delta) => {
    if (!patched.current) {
      patched.current = true;
      const render = gl.render.bind(gl);
      gl.render = (scene, camera) => {
        render(scene, camera);
        drawCalls.current = gl.info.render.calls;
      };
    }
    if (!onSample) return;
    const bucket = samples.current;
    bucket.push(delta * 1000);
    if (bucket.length < 12) return;
    const averageFrameMs = bucket.reduce((sum, value) => sum + value, 0) / bucket.length;
    bucket.length = 0;
    onSample({ averageFrameMs, drawCalls: drawCalls.current });
  });
  return null;
}

function ResourceLifecycle() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (event: Event) => {
      event.preventDefault();
      useLumaRoomStore.getState().setWebglStatus('lost');
    };
    canvas.addEventListener('webglcontextlost', onLost);
    useLumaRoomStore.getState().setWebglStatus('ready');
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost);
      disposeSceneResources(scene);
      disposeRenderer(gl);
    };
  }, [gl, scene]);
  return null;
}

function ProceduralEnvironment({ lighting }: { lighting: 'daylight' | 'night' }) {
  const applied = useRef<string | null>(null);
  const held = useRef<{ pmrem: THREE.PMREMGenerator; map: THREE.Texture; target: THREE.WebGLRenderTarget } | null>(null);
  useFrame(({ gl, scene }) => {
    if (applied.current === lighting) return;
    applied.current = lighting;
    held.current?.target.dispose();
    held.current?.map.dispose();
    held.current?.pmrem.dispose();
    const canvas = document.createElement('canvas');
    paintEnvironment(canvas, lighting);
    const map = new THREE.CanvasTexture(canvas);
    map.mapping = THREE.EquirectangularReflectionMapping;
    map.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromEquirectangular(map);
    scene.environment = target.texture;
    scene.environmentIntensity = lighting === 'night' ? 0.28 : 0.62;
    held.current = { pmrem, map, target };
  });
  useEffect(() => () => {
    held.current?.target.dispose();
    held.current?.map.dispose();
    held.current?.pmrem.dispose();
  }, []);
  return null;
}

function Exposure({ lighting }: { lighting: 'daylight' | 'night' }) {
  const applied = useRef<string | null>(null);
  useFrame(({ gl }) => {
    if (applied.current === lighting) return;
    applied.current = lighting;
    gl.toneMappingExposure = lighting === 'night' ? 1.16 : 1.02;
  });
  return null;
}

function RoomLights({
  lighting,
  shadows,
  mapSize,
}: {
  lighting: 'daylight' | 'night';
  shadows: boolean;
  mapSize: number;
}) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const target = useRef<THREE.Object3D>(null);
  useEffect(() => {
    if (!sun.current || !target.current) return;
    sun.current.target = target.current;
  }, [lighting, shadows]);
  const day = lighting === 'daylight';
  return (
    <>
      <hemisphereLight
        args={[day ? '#f4f8ff' : '#2c2a38', day ? '#e4d0b4' : '#241c18', day ? 0.62 : 0.34]}
      />
      <directionalLight
        ref={sun}
        position={[-2.7, 3.3, 0.45]}
        intensity={day ? 3.1 : 0.16}
        color={day ? '#fff3df' : '#b9c0d4'}
        castShadow={shadows && day}
        shadow-mapSize-width={mapSize}
        shadow-mapSize-height={mapSize}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-radius={5}
        shadow-camera-near={0.4}
        shadow-camera-far={9}
        shadow-camera-left={-2.6}
        shadow-camera-right={2.6}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-2.6}
      />
      <object3D ref={target} position={[0.05, 0.8, -0.9]} />
    </>
  );
}

export function LumaRoomCanvas({
  lighting,
  reducedMotion,
  paused,
  quality = 'auto',
  cameraFocus = 'overview',
  selectedObjectId,
  onSelect,
  onFrameSample,
  className,
}: LumaRoomCanvasProps) {
  const storeLighting = useLumaRoomStore((state) => state.lighting);
  const storeReduced = useLumaRoomStore((state) => state.reducedMotion);
  const storePaused = useLumaRoomStore((state) => state.paused);
  const storeSelected = useLumaRoomStore((state) => state.selectedObjectId);
  const mediaReduced = useMediaReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [autoTier, setAutoTier] = useState<LumaQualityTier>(() =>
    initialQualityTier({
      width: typeof window === 'undefined' ? 1280 : window.innerWidth,
      hardwareConcurrency: typeof navigator === 'undefined' ? undefined : navigator.hardwareConcurrency,
      deviceMemory: typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
    }),
  );

  const resolvedLighting = lighting ?? storeLighting;
  const resolvedReduced = reducedMotion ?? (storeReduced || mediaReduced);
  const resolvedPaused = paused ?? storePaused;
  const resolvedSelected = selectedObjectId !== undefined ? selectedObjectId : storeSelected;
  const tier = quality === 'auto' ? autoTier : quality;
  const tierConfig = qualityTiers[tier];
  const motion = resolveLightingMotion(resolvedReduced, resolvedPaused);
  const cameraMode = resolveCameraMode(resolvedReduced);
  const [canvasAspect, setCanvasAspect] = useState(() =>
    typeof window === 'undefined' ? 1.55 : window.innerWidth / Math.max(1, window.innerHeight),
  );
  const pose = useMemo(
    () => (cameraFocus === 'pc'
      ? pcFocusCameraFromSeed(historicalUcsdRoomFixture.camera.seed, canvasAspect)
      : referenceCameraFromSeed(historicalUcsdRoomFixture.camera.seed, canvasAspect)),
    [cameraFocus, canvasAspect],
  );
  const snapToken = `${cameraFocus}-${resolvedReduced ? 'snap' : 'orbit'}-${pose.seed}-${canvasAspect.toFixed(3)}`;
  const fastWindows = useRef(0);

  useEffect(() => {
    const onChange = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  const commit = useCallback((objectId: string | null) => {
    const selection: LumaRoomSelection | null = selectionFromObjectId(objectId);
    onSelect?.(selection);
    if (selectedObjectId === undefined) useLumaRoomStore.getState().select(objectId);
  }, [onSelect, selectedObjectId]);

  const onSample = useCallback((sample: { averageFrameMs: number; drawCalls: number }) => {
    onFrameSample?.(sample);
    if (quality !== 'auto') return;
    setAutoTier((current) => {
      const next = adaptQualityTierAllowingRecovery(current, sample.averageFrameMs, fastWindows.current);
      fastWindows.current = next.fastWindows;
      return next.tier;
    });
  }, [onFrameSample, quality]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const ids = estimatedIds();
    const index = resolvedSelected ? ids.indexOf(resolvedSelected) : -1;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      commit(ids[(index + 1) % ids.length] ?? ids[0]);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      commit(ids[(index - 1 + ids.length) % ids.length] ?? ids[0]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      commit(null);
    }
  };

  const bloom = tierConfig.bloom === 'selective' && resolvedLighting === 'night' && !hidden;
  const frameloop = hidden || motion === 'stopped' ? 'demand' : 'always';

  return (
    <div
      className={className}
      role="application"
      tabIndex={0}
      data-luma-room-canvas="historical-ucsd"
      aria-label="Estimated historical UCSD room. Arrow keys move between objects. Escape clears the selection."
      onKeyDown={onKeyDown}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 320 }}
    >
      <Canvas
        dpr={tierConfig.dpr}
        shadows={tier !== 'low'}
        frameloop={frameloop}
        camera={{ position: [...pose.positionM], fov: pose.fovDeg, near: pose.near, far: pose.far }}
        gl={{
          antialias: tierConfig.antialias,
          alpha: false,
          powerPreference: 'high-performance',
          failIfMajorPerformanceCaveat: false,
        }}
        onPointerMissed={() => commit(null)}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.shadowMap.type = THREE.PCFShadowMap;
        }}
      >
        <color attach="background" args={[resolvedLighting === 'night' ? '#14110f' : '#d7d0c6']} />
        <fog attach="fog" args={[resolvedLighting === 'night' ? '#14110f' : '#ddd6cc', resolvedLighting === 'night' ? 4.2 : 7.5, resolvedLighting === 'night' ? 9 : 16]} />
        <Exposure lighting={resolvedLighting} />
        <ProceduralEnvironment lighting={resolvedLighting} />
        <RoomLights lighting={resolvedLighting} shadows={tier !== 'low'} mapSize={tierConfig.shadowMap || 256} />
        {tier !== 'low' && resolvedLighting === 'daylight' ? (
          <ContactShadows position={[0.08, 0.001, -0.7]} opacity={0.32} scale={7} blur={2.6} far={1.6} resolution={256} color="#3a2c22" />
        ) : null}
        <HistoricalRoomScene
          lighting={resolvedLighting}
          motion={motion}
          tier={tier}
          selectedObjectId={resolvedSelected}
          onSelect={commit}
        />
        <CanvasAspect onAspect={setCanvasAspect} />
        <SeededCamera pose={pose} snapToken={snapToken} reducedMotion={resolvedReduced || cameraFocus === 'overview'} />
        <OrbitControls
          makeDefault
          target={[pose.targetM[0], pose.targetM[1], pose.targetM[2]]}
          enablePan={false}
          enableDamping={cameraMode === 'orbit'}
          enabled={cameraMode === 'orbit' && cameraFocus === 'overview'}
          autoRotate={false}
          minDistance={cameraFocus === 'pc' ? 0.7 : 1.35}
          maxDistance={cameraFocus === 'pc' ? 8 : 8.5}
          minPolarAngle={cameraFocus === 'pc' ? 0.7 : 0.95}
          maxPolarAngle={cameraFocus === 'pc' ? 1.52 : 1.42}
          minAzimuthAngle={cameraFocus === 'pc' ? -1.15 : -0.7}
          maxAzimuthAngle={cameraFocus === 'pc' ? 1.15 : 0.55}
        />
        {bloom ? (
          <EffectComposer multisampling={0}>
            <Bloom luminanceThreshold={0.68} mipmapBlur intensity={0.42} radius={0.42} />
          </EffectComposer>
        ) : null}
        <InvalidateOn token={`${resolvedLighting}:${motion}:${resolvedSelected ?? ''}:${tier}:${snapToken}`} />
        <FrameProbe onSample={onSample} />
        <ResourceLifecycle />
      </Canvas>
    </div>
  );
}

function CanvasAspect({ onAspect }: { onAspect: (aspect: number) => void }) {
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  useEffect(() => {
    onAspect(width / Math.max(1, height));
  }, [height, onAspect, width]);
  return null;
}

function estimatedIds(): string[] {
  return [
    'hex-panels',
    'perimeter-led-strip',
    'landscape-display',
    'portrait-display',
    'compact-speakers',
    'desk',
    'pc-exterior',
    'galaxy-projection',
    'keyboard',
    'chair',
    'bed',
    'under-desk-cables',
  ];
}
