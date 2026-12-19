'use client';

import { useEffect, useRef, useState } from 'react';
import { parseGpx, summarizeSegments, type GpxSegment } from '@/src/lib/gpx';

type TerrainGrid = {
  bbox: { south: number; west: number; north: number; east: number };
  cols: number;
  rows: number;
  elevationsM: number[][];
  attribution: string;
};

type Props = {
  title: string;
  fallbackImageSrc: string;
  gpxSrc?: string;
  terrainSrc?: string;
  /** Optional baked OSM lifts/trails GeoJSON (© OpenStreetMap contributors, ODbL). */
  osmSrc?: string;
};

function speedColor(mph: number): [number, number, number] {
  // cyan → green → yellow → red across 0–45 mph
  const t = Math.min(1, Math.max(0, mph / 45));
  const stops: [number, number, number][] = [
    [0.13, 0.83, 0.93],
    [0.2, 0.9, 0.45],
    [0.98, 0.85, 0.2],
    [0.95, 0.25, 0.2],
  ];
  const scaled = t * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(scaled));
  const f = scaled - i;
  return stops[i].map((v, k) => v + (stops[i + 1][k] - v) * f) as [number, number, number];
}

export default function MountainTrack3D({ title, fallbackImageSrc, gpxSrc, terrainSrc, osmSrc }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'fallback' | 'loading' | 'ready' | 'error'>(
    gpxSrc && terrainSrc ? 'loading' : 'fallback',
  );
  const [summary, setSummary] = useState<ReturnType<typeof summarizeSegments> | null>(null);
  const [attribution, setAttribution] = useState('');

  useEffect(() => {
    if (!gpxSrc || !terrainSrc || !mountRef.current) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      try {
        const [THREE, { OrbitControls }, gpxText, terrain] = await Promise.all([
          import('three'),
          import('three/examples/jsm/controls/OrbitControls.js'),
          fetch(gpxSrc).then((r) => {
            if (!r.ok) throw new Error(`GPX ${r.status}`);
            return r.text();
          }),
          fetch(terrainSrc).then((r) => {
            if (!r.ok) throw new Error(`Terrain ${r.status}`);
            return r.json() as Promise<TerrainGrid>;
          }),
        ]);
        if (disposed || !mountRef.current) return;
        const segments: GpxSegment[] = parseGpx(gpxText);
        setSummary(summarizeSegments(segments));
        setAttribution(terrain.attribution);

        const { south, west, north, east } = terrain.bbox;
        const centerLat = (south + north) / 2;
        const centerLon = (west + east) / 2;
        const mPerDegLon = 111320 * Math.cos((centerLat * Math.PI) / 180);
        const mPerDegLat = 110540;
        const flat = terrain.elevationsM.flat();
        const minEle = Math.min(...flat);
        const maxEle = Math.max(...flat);
        const project = (lat: number, lon: number, eleM: number) =>
          new THREE.Vector3((lon - centerLon) * mPerDegLon, eleM - minEle, -(lat - centerLat) * mPerDegLat);
        const demEle = (lat: number, lon: number) => {
          const fx = ((lon - west) / (east - west)) * (terrain.cols - 1);
          const fy = ((north - lat) / (north - south)) * (terrain.rows - 1);
          const x0 = Math.max(0, Math.min(terrain.cols - 2, Math.floor(fx)));
          const y0 = Math.max(0, Math.min(terrain.rows - 2, Math.floor(fy)));
          const tx = Math.min(1, Math.max(0, fx - x0));
          const ty = Math.min(1, Math.max(0, fy - y0));
          const e = terrain.elevationsM;
          return (
            e[y0][x0] * (1 - tx) * (1 - ty) + e[y0][x0 + 1] * tx * (1 - ty) +
            e[y0 + 1][x0] * (1 - tx) * ty + e[y0 + 1][x0 + 1] * tx * ty
          );
        };

        const mount = mountRef.current;
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
        renderer.setSize(mount.clientWidth, 420);
        mount.appendChild(renderer.domElement);
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0a1620);
        const widthM = (east - west) * mPerDegLon;
        const depthM = (north - south) * mPerDegLat;
        const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / 420, 10, 30000);
        camera.position.set(widthM * 0.55, (maxEle - minEle) * 1.6 + 900, depthM * 0.95);
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.target.set(0, (maxEle - minEle) * 0.45, 0);
        controls.enableDamping = true;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.5;
        controls.maxPolarAngle = Math.PI * 0.49;

        // Terrain mesh with elevation/slope vertex colours (snow + shaded rock/forest).
        const geo = new THREE.PlaneGeometry(widthM, depthM, terrain.cols - 1, terrain.rows - 1);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position;
        const colors = new Float32Array(pos.count * 3);
        for (let j = 0; j < terrain.rows; j++) {
          for (let i = 0; i < terrain.cols; i++) {
            const idx = j * terrain.cols + i;
            const ele = terrain.elevationsM[j][i];
            pos.setY(idx, ele - minEle);
            const slope =
              Math.abs(ele - terrain.elevationsM[j][Math.min(terrain.cols - 1, i + 1)]) +
              Math.abs(ele - terrain.elevationsM[Math.min(terrain.rows - 1, j + 1)][i]);
            const snow = Math.min(1, Math.max(0, (ele - minEle) / (maxEle - minEle) + 0.35 - slope / 90));
            colors[idx * 3] = 0.16 + snow * 0.78;
            colors[idx * 3 + 1] = 0.24 + snow * 0.72;
            colors[idx * 3 + 2] = 0.26 + snow * 0.72;
          }
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.computeVertexNormals();
        scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));
        scene.add(new THREE.AmbientLight(0xffffff, 0.75));
        const sun = new THREE.DirectionalLight(0xffffff, 1.6);
        sun.position.set(-widthM, 3000, depthM * 0.4);
        scene.add(sun);

        // Optional baked OSM lifts/trails overlay.
        if (osmSrc) {
          try {
            const osm = await fetch(osmSrc).then((r) => (r.ok ? r.json() : null));
            const features = osm?.features ?? [];
            for (const feature of features) {
              const coords: [number, number][] =
                feature.geometry?.type === 'LineString' ? feature.geometry.coordinates : [];
              if (coords.length < 2) continue;
              const pts = coords.map(([lon, lat]) => project(lat, lon, demEle(lat, lon) + 4));
              const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
              scene.add(
                new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x9fb6c4, transparent: true, opacity: 0.45 })),
              );
            }
          } catch {
            /* overlay is optional */
          }
        }

        // GPX track: runs speed-coloured, lifts dark (Slopes card convention).
        for (const segment of segments) {
          const pts = segment.points.map((p) =>
            project(p.lat, p.lon, Math.max(p.eleM, demEle(p.lat, p.lon)) + 7),
          );
          const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
          if (segment.kind === 'run') {
            const cols = new Float32Array(pts.length * 3);
            segment.points.forEach((p, i) => {
              const [r, g, b] = speedColor((p.speedMps ?? 0) * 2.23694);
              cols[i * 3] = r; cols[i * 3 + 1] = g; cols[i * 3 + 2] = b;
            });
            lineGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
            scene.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ vertexColors: true })));
          } else {
            scene.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x111111 })));
          }
        }

        let raf = 0;
        const tick = () => {
          controls.update();
          renderer.render(scene, camera);
          raf = requestAnimationFrame(tick);
        };
        tick();
        const onResize = () => {
          camera.aspect = mount.clientWidth / 420;
          camera.updateProjectionMatrix();
          renderer.setSize(mount.clientWidth, 420);
        };
        window.addEventListener('resize', onResize);
        setStatus('ready');
        cleanup = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener('resize', onResize);
          controls.dispose();
          renderer.dispose();
          mount.removeChild(renderer.domElement);
        };
      } catch {
        if (!disposed) setStatus('error');
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [gpxSrc, terrainSrc, osmSrc]);

  if (status === 'fallback' || status === 'error') {
    return (
      <figure className="mt-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fallbackImageSrc}
          alt={`Slopes 3D mountain graphic — ${title}`}
          loading="lazy"
          decoding="async"
          className="mx-auto aspect-[9/16] max-h-[520px] w-auto border border-white/10 object-cover"
        />
        <figcaption className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-cyan/60">
          {status === 'error'
            ? 'interactive 3d unavailable — showing slopes graphic'
            : 'interactive 3d unlocks with the slopes gpx export'}
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="mt-5">
      <div ref={mountRef} className="h-[420px] w-full border border-white/10 bg-[#0a1620]" aria-label={`Interactive 3D mountain — ${title}`} />
      <figcaption className="mt-2 font-mono text-[9px] uppercase leading-5 tracking-[0.14em] text-white/40">
        {status === 'loading' ? 'loading terrain + track…' : 'drag to orbit · scroll to zoom · runs coloured by speed, lifts in black'}
        {summary ? (
          <span className="block normal-case tracking-normal text-white/50">
            From GPX: {summary.runs} runs · {summary.downhillMi.toFixed(1)} mi downhill ·{' '}
            {Math.round(summary.netVerticalFt).toLocaleString('en-US')} ft net vertical · top{' '}
            {summary.topSpeedMph.toFixed(1)} mph
          </span>
        ) : null}
        {attribution ? <span className="block normal-case tracking-normal">{attribution}</span> : null}
      </figcaption>
    </figure>
  );
}
