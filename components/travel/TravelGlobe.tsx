'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { GlobePin, PinKind } from '@/src/data/travel';

const R = 1;

export function toVector(lat: number, lon: number, r = R): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

/** Pin colours, kept in step with the legend in TravelGlobeSection. */
export const PIN_STYLE: Record<PinKind, { color: string; size: number }> = {
  trip: { color: '#22d3ee', size: 0.012 },
  day: { color: '#e5e7eb', size: 0.0085 },
  home: { color: '#fbbf24', size: 0.015 },
};

function Land() {
  const [positions, setPositions] = useState<Float32Array | null>(null);
  useEffect(() => {
    let alive = true;
    fetch('/globe/land-dots.json')
      .then((r) => r.json())
      .then((doc: { points: number[] }) => {
        const p = doc.points;
        const out = new Float32Array((p.length / 2) * 3);
        for (let i = 0; i < p.length; i += 2) {
          const v = toVector(p[i], p[i + 1], R * 1.001);
          out.set([v.x, v.y, v.z], (i / 2) * 3);
        }
        if (alive) setPositions(out);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  if (!positions) return null;
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#64748b" size={0.0085} sizeAttenuation transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

function Pin({
  pin,
  active,
  onHover,
  onSelect,
}: {
  pin: GlobePin;
  active: boolean;
  onHover: (pin: GlobePin | null) => void;
  onSelect: (pin: GlobePin) => void;
}) {
  const { color, size } = PIN_STYLE[pin.kind];
  const position = useMemo(() => toVector(pin.lat, pin.lon, R * 1.004), [pin.lat, pin.lon]);
  const quaternion = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), position.clone().normalize()),
    [position],
  );
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ring.current || pin.kind !== 'trip') return;
    const t = (clock.elapsedTime * 0.6 + (pin.lat + pin.lon) * 0.01) % 1;
    ring.current.scale.setScalar(1 + t * 1.6);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - t);
  });
  const scale = active ? 1.6 : 1;
  const events = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onHover(pin);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      onHover(null);
      document.body.style.cursor = '';
    },
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelect(pin);
    },
  };
  return (
    <group position={position} quaternion={quaternion} scale={scale}>
      {pin.kind === 'day' ? (
        <mesh {...events}>
          <ringGeometry args={[size * 0.55, size, 24]} />
          <meshBasicMaterial color={color} side={THREE.DoubleSide} />
        </mesh>
      ) : pin.kind === 'home' ? (
        <mesh {...events} rotation={[0, 0, Math.PI / 4]}>
          <planeGeometry args={[size * 1.3, size * 1.3]} />
          <meshBasicMaterial color={color} side={THREE.DoubleSide} />
        </mesh>
      ) : (
        <>
          <mesh {...events}>
            <circleGeometry args={[size, 24]} />
            <meshBasicMaterial color={color} side={THREE.DoubleSide} />
          </mesh>
          <mesh ref={ring}>
            <ringGeometry args={[size, size * 1.25, 32]} />
            <meshBasicMaterial color={color} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </>
      )}
      {/* A larger invisible target so small pins are easy to hit. */}
      <mesh {...events} visible={false}>
        <circleGeometry args={[Math.max(size * 2.6, 0.03), 12]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

/** Turns the camera to face a pin when one is focused from the list. */
function Focus({ target, distance }: { target: THREE.Vector3 | null; distance: number }) {
  const { camera } = useThree();
  useFrame(() => {
    if (!target) return;
    const goal = target.clone().normalize().multiplyScalar(distance);
    camera.position.lerp(goal, 0.08);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function hasWebGL2(): boolean {
  const canvas = document.createElement('canvas');
  try {
    const context = canvas.getContext('webgl2');
    if (!context) return false;
    const usable = !context.isContextLost();
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return usable;
  } catch { return false; }
}

export function TravelGlobe({
  pins,
  focusId,
  onHover,
  onSelect,
}: {
  pins: GlobePin[];
  focusId: string | null;
  onHover: (pin: GlobePin | null) => void;
  onSelect: (pin: GlobePin) => void;
}) {
  // Client-only (loaded with ssr: false), so the media query can be read on first render.
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [graphicsAvailable] = useState(hasWebGL2);
  // The user takes over the camera until a new pin is focused from the list.
  const [takenOverFor, setTakenOverFor] = useState<string | null | undefined>(undefined);
  const interacted = takenOverFor === focusId;
  const setInteracted = () => setTakenOverFor(focusId);
  const [hovered, setHovered] = useState<string | null>(null);
  const focus = pins.find((p) => p.id === focusId);
  const target = useMemo(() => (focus ? toVector(focus.lat, focus.lon) : null), [focus]);
  // Start facing California, where most of the story happens.
  const start = useMemo(() => toVector(30, -118).normalize().multiplyScalar(3.3), []);

  if (!graphicsAvailable) return <div role="status" className="flex h-full w-full items-center justify-center rounded-full border border-white/10 p-8 text-center text-sm text-white/60">
    Interactive globe unavailable. Explore places using the trip list and filters.
  </div>;

  return (
    <Canvas
      camera={{ position: [start.x, start.y, start.z], fov: 40, near: 0.1, far: 20 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => { gl.domElement.dataset.travelGlobeReady = "true"; }}
      onPointerDown={setInteracted}
    >
      {/* The globe stops pointer events, so pins on the far side cannot be hovered through it. */}
      <mesh
        onPointerOver={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <sphereGeometry args={[R, 64, 64]} />
        <meshBasicMaterial color="#05080d" />
      </mesh>
      <mesh>
        <sphereGeometry args={[R * 1.06, 64, 64]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.035} side={THREE.BackSide} />
      </mesh>
      <Land />
      {pins.map((pin) => (
        <Pin
          key={pin.id}
          pin={pin}
          active={hovered === pin.id || focusId === pin.id}
          onHover={(p) => {
            setHovered(p?.id ?? null);
            onHover(p);
          }}
          onSelect={onSelect}
        />
      ))}
      <Focus target={interacted ? null : target} distance={2.9} />
      <OrbitControls
        enablePan={false}
        minDistance={1.6}
        maxDistance={4.2}
        rotateSpeed={0.5}
        zoomSpeed={0.6}
        autoRotate={!reduced && !interacted && !focusId}
        autoRotateSpeed={0.35}
        onStart={setInteracted}
      />
    </Canvas>
  );
}
