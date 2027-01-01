import * as T from 'three/src/Three.Core.js';
import type { FieldAnimal } from '@/lib/world/wildlens/fieldRoster';
import { GeometryBatch } from './worldGeometry';

type P = [number, number, number];
const sides = [-1, 1];
const ink = '#211e21',
  ivory = '#eee4cf',
  gold = '#d99935';

/** Original vertex-colour studies of the public archive. +X is the nose.
 * Each animal is baked separately so eyes, toes and plumage share one draw. */
export function fieldGeometry(animal: FieldAnimal, coarse = false) {
  const { family: f, id, body: b, accent: a } = animal;
  const batch = new GeometryBatch();
  const sphere = new T.SphereGeometry(1, coarse ? 6 : 12, coarse ? 4 : 8);
  const bones = new Map<number, T.CylinderGeometry>();
  const v = (p: P) => new T.Vector3(...p);
  function oval(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tilt = 0,
    yaw = 0,
    roll = 0,
  ) {
    batch.add(sphere, color, v([x, y, z]), v([w, h, d]), new T.Euler(roll, yaw, tilt));
  }
  function bone(color: string, from: P, to: P, radius: number, tip = radius) {
    const delta = v(to).sub(v(from));
    const taper = Math.round((20 * tip) / radius) / 20;
    if (!bones.has(taper)) bones.set(taper, new T.CylinderGeometry(taper, 1, 1, coarse ? 5 : 8));
    const turn = new T.Quaternion().setFromUnitVectors(v([0, 1, 0]), delta.clone().normalize());
    batch.add(
      bones.get(taper)!,
      color,
      v(from).lerp(v(to), 0.5),
      v([radius, delta.length(), radius]),
      new T.Euler().setFromQuaternion(turn),
    );
  }
  function line(color: string, path: P[], r: number, end: number) {
    const radius = (i: number) => r + ((end - r) * i) / (path.length - 1);
    for (let i = 1; i < path.length; i++) bone(color, path[i - 1], path[i], radius(i - 1), radius(i));
  }
  function eyes(x: number, y: number, z: number, r: number, iris = ink) {
    for (const s of sides) {
      oval(iris, x, y, s * z, r, r, 0.72 * r);
      if (!coarse) {
        oval(ink, x + 0.15 * r, y, s * (z + 0.51 * r), r * 0.58, r * 0.66, r * 0.33);
        oval(ivory, x + 0.26 * r, y + 0.28 * r, s * (z + 0.81 * r), r * 0.15, r * 0.15, r * 0.12);
      }
    }
  }
  if (f === 'bear' || f === 'deer' || f === 'fox' || f === 'rodent') {
    const bear = f === 'bear',
      deer = f === 'deer',
      fox = f === 'fox',
      chip = f === 'rodent';
    const elk = id === 'elk',
      goat = id === 'mountain-goat',
      grizzly = id === 'grizzly-bear';
    const y = deer ? 0.57 : bear ? 0.37 : chip ? 0.23 : 0.32,
      depth = deer ? 0.14 : bear ? 0.225 : 0.13;
    const neck = deer ? 0.34 : bear ? 0.04 : chip ? 0.12 : 0.14;
    const head = y + neck,
      x = deer ? 0.47 : 0.41,
      r = bear ? 0.15 : deer ? 0.099 : chip ? 0.145 : 0.12;
    oval(b, -0.04, y, 0, 0.435, depth * 1.12, depth, -0.04);
    oval(b, -0.29, y + 0.01, 0, 0.21, depth * 1.04, depth);
    oval(
      elk ? '#634631' : b,
      0.28,
      y + neck * 0.4,
      0,
      0.15 + neck * 0.24,
      depth * 0.97,
      depth * 0.92,
      deer ? 1.04 : 0.4,
    );
    if (grizzly) oval('#927150', 0.15, y + 0.158, 0, 0.18, 0.13, 0.19, 0.26);
    if (deer) oval(a, -0.421, y + 0.03, 0, 0.09, 0.114, 0.114);
    bone(elk ? '#59412e' : b, [0.2, y, 0], [x, head, 0], depth * 0.98, r * 0.77);
    oval(b, x, head, 0, r * 1.15, r, r * 0.94);
    const snout = chip ? 0.1 : bear ? 0.18 : 0.21;
    bone(
      bear ? a : goat ? '#c6bca6' : b,
      [x + 0.04, head - 0.013, 0],
      [x + snout, head - 0.066, 0],
      r * 0.7,
      r * (fox ? 0.23 : 0.4),
    );
    oval(ink, x + snout, head - 0.054, 0, 0.028, 0.026, r * 0.39);
    if (bear) {
      oval(b, 0.044, y + 0.103, 0, 0.26, 0.16, 0.202);
      for (const s of sides) oval('#42312a', x + 0.04, head + 0.04, 0.109 * s, 0.067, 0.027, 0.024, -0.23);
    }
    eyes(x + r * 0.62, head + 0.024, r * 0.77, chip ? 0.029 : 0.016, fox ? '#c49447' : ink);
    for (const s of sides) {
      const ear: P = [x - 0.046, head + r * 0.74, s * r * 0.58];
      if (bear || chip) {
        oval(b, ...ear, 0.05, 0.061, 0.045);
        oval('#523f34', ear[0] + 0.023, ear[1] + 0.012, ear[2] + s * 0.019, 0.032, 0.038, 0.022);
      } else {
        const length = id === 'mule-deer' ? 0.185 : goat ? 0.077 : 0.116;
        bone(b, ear, [ear[0] - 0.04, ear[1] + length, ear[2] + s * 0.066], 0.052, fox ? 0.002 : 0.017);
        bone(
          '#ac8876',
          [ear[0] + 0.035, ear[1], ear[2]],
          [ear[0], ear[1] + length * 0.84, ear[2] + s * 0.06],
          0.022,
          0.004,
        );
      }
      if (goat)
        line(
          '#403831',
          [
            [x, head + 0.06, 0.034 * s],
            [x - 0.02, head + 0.18, 0.04 * s],
            [x - 0.07, head + 0.24, 0.043 * s],
          ],
          0.022,
          0.004,
        );
      if (elk) {
        line(
          '#b59a70',
          [
            [x, head + 0.05, s * 0.05],
            [x - 0.09, head + 0.25, s * 0.16],
            [x - 0.32, head + 0.41, s * 0.24],
          ],
          0.022,
          0.007,
        );
        for (let j = 0; j < 4; j++)
          bone(
            '#d5bd8e',
            [x - 0.08 - j * 0.06, head + 0.24 + j * 0.043, s * (0.15 + j * 0.02)],
            [x + 0.01 - j * 0.075, head + 0.38 + j * 0.045, s * (0.17 + j * 0.02)],
            0.013,
            0.002,
          );
      }
      for (const k of sides) {
        const hip = 0.25 * k - 0.05,
          foot = hip + s * 0.05,
          z = s * depth * 0.6,
          w = deer ? 0.041 : bear ? 0.086 : 0.039;
        oval(b, hip, y - 0.07, z, w * 1.36, y * 0.36, w);
        line(
          fox ? ink : b,
          [
            [hip, y * 0.8, z],
            [hip - (k === 1 ? 0.035 : -0.045), y * 0.46, z],
            [foot, 0.04, z],
          ],
          w,
          w * 0.52,
        );
        oval(deer || fox ? ink : b, foot + 0.018, 0.032, z, w * 0.93, 0.034, w * 0.64);
      }
      if (chip)
        for (let j = 0; j < 3; j++)
          oval(j === 1 ? ivory : ink, -0.1, y + 0.086 + 0.026 * j, s * (0.108 - 0.021 * j), 0.29, 0.013, 0.014);
      if (fox) oval(ivory, x + 0.047, head - 0.056, 0.08 * s, 0.077, 0.043, 0.033, -0.37);
    }
    if (fox || chip) {
      const tip: P = [-0.91, chip ? 0.48 : 0.155, 0.16];
      line(
        b,
        [
          [-0.34, y, 0],
          [-0.58, y + 0.054, 0.11],
          [-0.78, tip[1], 0.16],
        ],
        0.05,
        0.101,
      );
      oval(b, -0.58, y + 0.054, 0.11, 0.09, 0.088, 0.084);
      oval(b, -0.78, tip[1], 0.16, 0.079, 0.098, 0.097);
      bone(id === 'red-fox' ? ivory : ink, [-0.78, tip[1], 0.16], tip, 0.103, 0.016);
      if (id === 'gray-fox')
        line(
          ink,
          [
            [-0.28, y + 0.142, 0],
            [-0.58, y + 0.13, 0.11],
            [-0.8, 0.24, 0.16],
          ],
          0.025,
          0.015,
        );
    } else if (deer) bone(goat ? ivory : ink, [-0.435, y + 0.11, 0], [-0.51, y - 0.04, 0], 0.034, 0.015);
  } else if (
    [
      'raptor',
      'turkey',
      'song',
      'wader',
      'pelican',
      'gull',
      'shore',
      'duck',
      'diver',
      'toucan',
      'raven',
    ].includes(f)
  ) {
    const wader = f === 'wader',
      pelican = f === 'pelican',
      raptor = f === 'raptor',
      duck = f === 'duck',
      shore = f === 'shore';
    const egret = id === 'great-egret' || id === 'snowy-egret',
      night = id === 'black-crowned-night-heron';
    const goose = id === 'canada-goose',
      eagle = id === 'bald-eagle',
      turkey = f === 'turkey',
      toucan = f === 'toucan';
    const long = wader || goose || f === 'diver',
      y = wader && !night ? 0.57 : shore ? 0.4 : duck || pelican ? 0.22 : 0.3;
    const hy = y + (long && !night ? 0.56 : turkey ? 0.39 : raptor ? 0.32 : 0.23);
    const hx = long ? 0.35 : pelican ? 0.299 : 0.25,
      r = long && !night ? 0.098 : shore ? 0.086 : raptor ? 0.122 : 0.137;
    const head =
      eagle || egret
        ? ivory
        : duck || night || id === 'house-finch' || id === 'red-masked-parakeet'
          ? a
          : turkey
            ? '#716977'
            : b;
    const belly =
      egret ||
      (shore && id === 'killdeer') ||
      f === 'gull' ||
      id === 'black-phoebe' ||
      id === 'california-scrub-jay'
        ? ivory
        : b;
    const bill = toucan
      ? 0.405
      : pelican
        ? 0.45
        : wader || shore || f === 'diver'
          ? 0.29
          : f === 'gull'
            ? 0.175
            : duck
              ? 0.18
              : raptor
                ? 0.093
                : f === 'raven'
                  ? 0.17
                  : 0.101;
    const beak =
      toucan || id === 'black-oystercatcher'
        ? a
        : raptor || pelican || (duck && !goose) || f === 'gull' || (egret && id !== 'snowy-egret')
          ? gold
          : ink;
    oval(belly, 0, y, 0, 0.34, 0.17, 0.166, 0.23);
    const neckColor = goose ? ink : turkey ? a : egret ? ivory : id === 'great-blue-heron' ? a : b;
    if (long && !night) {
      // A tucked S in the fishing birds, a forward rake in swimming birds.
      const curve = new T.CatmullRomCurve3([
        v([0.14, y + 0.02, 0]),
        v([0.225, y + 0.155, 0]),
        v([wader ? 0.144 : 0.25, hy - 0.19, 0]),
        v([wader ? 0.18 : 0.29, hy - 0.065, 0]),
        v([hx, hy, 0]),
      ]);
      const steps = coarse ? 8 : 18;
      const neck = new T.TubeGeometry(curve, steps, 1, coarse ? 6 : 12);
      const surface = neck.getAttribute('position');
      for (let i = 0; i < surface.count; i++) {
        const t = neck.getAttribute('uv').getX(i);
        const center = curve.getPointAt(t);
        const radius = (goose ? 0.093 : 0.078) - 0.036 * t;
        const point = new T.Vector3().fromBufferAttribute(surface, i).lerp(center, 1 - radius);
        surface.setXYZ(i, point.x, point.y, point.z);
      }
      batch.add(neck, neckColor, v([0, 0, 0]), v([1, 1, 1]));
      neck.dispose();
    } else {
      const neck: P[] = [
        [0.14, y + 0.02, 0],
        [0.22, y + 0.145, 0],
        [night ? 0.127 : 0.222, hy - 0.112, 0],
        [hx, hy, 0],
      ];
      line(neckColor, neck, night ? 0.085 : 0.115, turkey ? 0.039 : night ? 0.044 : 0.086);
    }
    oval(head, hx, hy, 0, r * 1.12, r, r);
    if (id === 'great-kiskadee') oval(a, 0.163, y - 0.01, 0, 0.18, 0.14, 0.164, 0.45);
    if (night || id === 'great-kiskadee') oval(ink, hx, hy + 0.074, 0, r * 1.12, 0.067, r * 0.97);
    if (id === 'great-blue-heron') {
      for (const side of sides)
        bone(
          ink,
          [hx + 0.036, hy + 0.063, side * 0.065],
          [hx - 0.24, hy + 0.026, side * 0.048],
          0.019,
          0.002,
        );
    }
    if (id === 'northern-cardinal') bone(b, [hx, hy + 0.09, 0], [hx - 0.14, hy + 0.217, 0], 0.066, 0.003);
    if (id === 'killdeer')
      for (let j = 0; j < 2; j++) oval(ink, 0.19 + 0.042 * j, y + 0.06 * j, 0, 0.09, 0.022, 0.16, -0.45);
    for (let i = -2; i <= 2; i++) {
      const tail = turkey ? 0.73 : f === 'song' || f === 'raven' ? 0.32 : 0.226;
      const spread = turkey ? 0.17 : f === 'raven' ? 0.05 : 0.035;
      oval(
        eagle ? ivory : id === 'red-tailed-hawk' ? a : b,
        -0.24 - tail * 0.44,
        y + (turkey ? 0.277 : 0.013),
        i * spread,
        0.09 + tail * 0.41,
        turkey ? 0.074 : 0.027,
        turkey ? 0.109 : 0.041,
        turkey ? -0.76 : 0.06,
        i * spread,
      );
    }
    for (const s of sides) {
      const z = s * 0.147;
      oval(b, -0.068, y + 0.042, z, 0.29, 0.127, 0.065, 0.17);
      if (!coarse)
        for (let j = 0; j < 6; j++) {
          const barred = id === 'red-shouldered-hawk' || id === 'zebra-dove' || id === 'house-finch';
          oval(
            barred && j % 2 ? a : egret ? '#d3d5d0' : id === 'red-shouldered-hawk' ? a : '#393839',
            -0.207 + j * 0.039,
            y + 0.089 - j * 0.026,
            z * 1.35,
            0.145 - j * 0.008,
            0.014,
            0.009,
            0.18,
          );
        }
      if (goose || toucan || id === 'great-kiskadee')
        oval(ivory, hx - 0.012, hy - 0.035, 0.108 * s, 0.104, 0.042, 0.03, -0.23);
      const foot = 0.04 * s - 0.012;
      line(
        raptor ? gold : ink,
        [
          [0, y - 0.08, 0.074 * s],
          [-0.05, y * 0.49, 0.08 * s],
          [foot, 0.024, 0.09 * s],
        ],
        raptor ? 0.027 : 0.017,
        0.013,
      );
      for (let j = -1; j <= 1; j++)
        bone(
          id === 'snowy-egret' || raptor ? gold : duck ? '#d27626' : ink,
          [foot, 0.022, 0.09 * s],
          [foot + 0.1, 0.009, 0.09 * s + j * 0.042],
          0.014,
          0.006,
        );
    }
    eyes(hx + r * 0.54, hy + 0.018, r * 0.846, 0.018, raptor || night ? gold : ink);
    const tip = hx + r * 0.76 + bill;
    bone(
      beak,
      [hx + r * 0.68, hy - 0.01, 0],
      [tip, hy - 0.035, 0],
      toucan
        ? 0.104
        : pelican
          ? 0.046
          : duck
            ? 0.051
            : f === 'raven'
              ? 0.059
              : shore || wader
                ? 0.033
                : 0.044,
      toucan ? 0.041 : duck ? 0.031 : 0.004,
    );
    if (duck) oval(beak, tip - 0.073, hy - 0.025, 0, 0.093, 0.022, 0.066);
    if (pelican) {
      oval(a, tip - 0.243, hy - 0.085, 0, 0.24, 0.072, 0.064, 0.175);
      bone(gold, [hx + 0.054, hy, 0], [tip, hy - 0.035, 0], 0.032, 0.014);
    }
    if (raptor) {
      oval(eagle ? ivory : b, 0.17, hy - 0.085, 0, 0.112, 0.116, 0.107, -0.28);
      for (const s of sides)
        bone(
          eagle ? ivory : b,
          [hx + 0.024, hy + 0.04, 0.095 * s],
          [hx + 0.105, hy + 0.032, 0.085 * s],
          0.02,
          0.013,
        );
    }
    if (id === 'western-gull') oval(ivory, hx, hy, 0, r * 1.125, r * 1.014, r * 1.01);
    if (id === 'mallard') {
      oval(ivory, 0.236, hy - 0.098, 0, 0.117, 0.025, 0.116, -0.24);
      for (const side of sides) {
        oval(ivory, -0.13, y + 0.052, side * 0.201, 0.13, 0.054, 0.016, 0.16);
        oval('#374885', -0.13, y + 0.052, side * 0.207, 0.128, 0.039, 0.017, 0.16);
      }
    }
    if (id === 'red-masked-parakeet')
      bone('#e3ce9c', [hx + 0.109, hy, 0], [hx + 0.19, hy - 0.092, 0], 0.058, 0.009);
    if (id === 'zebra-dove')
      for (let i = 0; i < 5; i++)
        oval('#e9d6bd', 0.175, y + 0.055 + i * 0.014, 0, 0.092, 0.005, 0.153, -0.31);
    if (f === 'diver')
      bone(ink, [tip - 0.025, hy - 0.033, 0], [tip, hy - 0.065, 0], 0.014, 0.002);
    if (raptor || toucan)
      bone(toucan ? ink : beak, [tip - 0.034, hy - 0.018, 0], [tip, hy - 0.102, 0], 0.035, 0.003);
  } else if (f === 'croc' || f === 'lizard' || f === 'newt' || f === 'frog' || f === 'turtle') {
    const croc = f === 'croc',
      frog = f === 'frog',
      turtle = f === 'turtle',
      sea = id === 'green-sea-turtle';
    const gecko = id === 'gold-dust-day-gecko',
      basilisk = id === 'green-basilisk',
      bull = id === 'american-bullfrog';
    const width = turtle ? 0.32 : frog ? 0.23 : croc ? 0.158 : 0.133;
    const y = turtle ? 0.16 : frog ? 0.2 : 0.124,
      x = turtle ? 0.44 : frog ? 0.21 : 0.36;
    oval(b, 0, y, 0, turtle ? 0.42 : 0.347, width * 0.69, width);
    oval(f === 'newt' ? a : turtle ? '#c8b47e' : '#cebf87', 0, y * 0.64, 0, 0.31, 0.067, width * 0.94);
    oval(
      b,
      x,
      y + (frog ? 0.083 : 0.032),
      0,
      frog ? 0.22 : 0.159,
      frog ? 0.154 : 0.093,
      frog ? 0.233 : width * 0.57,
    );
    if (croc) {
      const broad = id === 'american-alligator';
      bone(b, [x + 0.04, y + 0.03, 0], [0.83, y + 0.028, 0], 0.095, broad ? 0.074 : 0.031);
      oval(b, 0.64, y + 0.031, 0, 0.237, 0.049, broad ? 0.108 : 0.064);
      oval(a, 0.63, y - 0.014, 0, 0.222, 0.031, broad ? 0.103 : 0.053);
      for (let j = 0; j < 10; j++)
        bone('#30392e', [-0.36 + 0.073 * j, 0.202, 0], [-0.395 + 0.073 * j, 0.259, 0], 0.042, 0.004);
    }
    if (!turtle && !frog) {
      let p: P = [-0.176, y, 0];
      for (let i = 0; i < 12; i++) {
        const q: P = [
          -0.24 - i * (gecko ? 0.048 : 0.071),
          0.026 + 0.083 * (1 - i / 12),
          0.16 * Math.sin(i * 0.34),
        ];
        const tailColor = f === 'lizard' && !gecko && i % 3 === 1 ? a : b;
        bone(tailColor, p, q, 0.104 * (1 - i / 12), 0.104 * (1 - (i + 1) / 12) + 0.005);
        p = q;
      }
    }
    if (turtle)
      for (let i = -2; i <= 2; i++)
        for (const side of [-1, 0, 1]) {
          const height = 0.37 - (i * i + side * side * 2) * 0.018;
          oval(
            side === 0 ? '#74613e' : '#857242',
            i * 0.133,
            height,
            side * 0.148,
            0.099,
            0.033,
            0.088,
            -i * 0.14,
            0,
            side * 0.38,
          );
        }
    if (f === 'lizard')
      for (let i = 0; i < 12; i++) {
        const x0 = -0.32 + i * 0.052;
        if (gecko) oval(i % 2 ? a : gold, x0, 0.21, 0.04 * Math.cos(i), 0.022, 0.012, 0.017);
        else
          bone(
            a,
            [x0, 0.197, 0],
            [x0 - 0.048, 0.226 + (basilisk ? 0.145 : 0.052) * Math.sin(i * 0.24), 0],
            0.031,
            0.003,
          );
      }
    if (basilisk) oval(a, 0.255, 0.254, 0, 0.126, 0.087, 0.018, -0.68);
    const eyeY = y + (frog ? 0.192 : 0.085),
      eyeZ = frog ? 0.15 : width * 0.43;
    eyes(x + 0.048, eyeY, eyeZ, frog ? 0.057 : 0.019, id === 'red-eyed-tree-frog' ? a : gold);
    for (const s of sides) {
      if (id === 'red-eared-slider') oval(a, x - 0.04, y + 0.061, s * 0.14, 0.051, 0.021, 0.015);
      if (bull) oval('#887040', x - 0.081, y + 0.13, s * 0.201, 0.054, 0.051, 0.016);
      if (croc) oval(ink, 0.797, y + 0.085, s * 0.029, 0.014, 0.006, 0.011);
      const limb = id === 'strawberry-poison-frog' ? a : b;
      for (const k of sides) {
        const start = 0.174 * k,
          elbow: P = [start - k * 0.09, y * 0.61, s * (width + 0.095)],
          toe: P = [start + k * 0.135, 0.028, s * (width + 0.19)];
        if (sea) {
          oval(b, start, 0.12, s * 0.33, k > 0 ? 0.312 : 0.153, 0.043, 0.092, 0, s * (k > 0 ? 1.08 : 0.65));
          continue;
        }
        line(limb, [[start, y, s * width * 0.64], elbow, toe], frog && k < 0 ? 0.115 : 0.062, 0.028);
        if (!coarse)
          for (let i = -1; i <= 1; i++) {
            const end: P = [toe[0] + 0.057 + i * 0.041, 0.012, toe[2] + s * (0.067 - 0.012 * i)];
            bone(limb, toe, end, 0.013, 0.007);
            if (frog || gecko) oval(id === 'red-eyed-tree-frog' ? gold : limb, ...end, 0.019, 0.011, 0.019);
          }
      }
    }
  } else if (f === 'snake' || f === 'millipede' || f === 'caterpillar' || f === 'slug') {
    const snake = f === 'snake',
      slug = f === 'slug',
      lemon = id === 'sea-lemon',
      banana = id === 'banana-slug';
    const n = snake ? 38 : slug ? 14 : 21;
    for (let j = 0; j < n; j++) {
      const t = j / (n - 1),
        x = t - 0.5,
        z = (snake ? 0.21 : 0.052) * Math.sin(8 * t);
      const r = snake
        ? 0.019 + 0.026 * Math.sqrt(t)
        : lemon
          ? 0.245
          : slug
            ? 0.109
            : f === 'millipede'
              ? 0.053
              : 0.091;
      const y = r * 0.8;
      oval(b, x, y, z, 1.3 / n, y, r);
      if (slug && j > 0 && j < n - 1) oval(b, x, y, z, 0.14, y * 1.02, r);
      if (snake || f === 'caterpillar')
        oval(
          snake ? (j % 3 === 1 ? a : b) : t > 0.28 && t < 0.7 ? a : b,
          x,
          1.8 * y,
          z,
          0.72 / n,
          r * 0.36,
          r * 0.71,
        );
      for (const s of sides) {
        if (f === 'millipede') {
          oval(a, x, y * 1.51, z + s * r * 0.67, 0.014, 0.014, 0.012);
          bone('#87603d', [x, y, z], [x - 0.032, 0.006, z + s * 0.084], 0.008, 0.004);
        }
        if (slug && !banana && !lemon)
          bone(
            j % 3 === 0 ? a : b,
            [x, y, z + s * 0.063],
            [x - 0.1, y + 0.14 + 0.09 * Math.sin(t * 3), z + s * 0.15],
            0.034,
            0.004,
          );
        if (f === 'caterpillar')
          bone(j % 3 ? a : b, [x, y, z], [x - 0.023, 0.182, z + s * 0.081], 0.012, 0.002);
      }
    }
    if (lemon)
      for (let i = 0; i < 8; i++)
        bone(a, [-0.26, 0.33, 0], [-0.26 + 0.084 * Math.cos(i), 0.49, 0.084 * Math.sin(i)], 0.035, 0.012);
    if (snake) {
      oval(b, 0.54, 0.056, 0.21, 0.081, 0.043, 0.055);
      for (const s of sides) oval(ink, 0.562, 0.073, 0.21 + 0.042 * s, 0.009, 0.009, 0.009);
    }
    if (slug || f === 'millipede')
      for (const s of sides)
        bone(
          a,
          [0.46, 0.105, 0.04 + s * 0.04],
          [0.64, banana ? 0.247 : 0.16, 0.044 + s * 0.117],
          0.018,
          0.008,
        );
  } else if (f === 'ray') {
    // One continuous disc. Thin the margins and sweep them back into the whip.
    const disc = new T.SphereGeometry(1, coarse ? 12 : 32, coarse ? 6 : 16);
    const surface = disc.getAttribute('position');
    for (let i = 0; i < surface.count; i++) {
      const x = surface.getX(i),
        y = surface.getY(i),
        z = surface.getZ(i);
      const edge = Math.abs(z);
      surface.setXYZ(
        i,
        x * (0.42 - 0.13 * edge) - 0.065 * z * z,
        y * (0.062 - 0.05 * edge) + 0.026 * z * z,
        z * 0.46,
      );
    }
    disc.computeVertexNormals();
    batch.add(disc, b, v([0, 0, 0]), v([1, 1, 1]));
    disc.dispose();
    oval(a, 0.02, -0.034, 0, 0.29, 0.032, 0.184);
    line(
      b,
      [
        [-0.26, 0, 0],
        [-0.47, 0.003, 0],
        [-0.77, 0.018, 0.035],
        [-1.12, 0.026, 0],
      ],
      0.033,
      0.002,
    );
    for (const side of sides) {
      oval(b, 0.206, 0.045, side * 0.078, 0.052, 0.027, 0.028);
      oval(ink, 0.22, 0.062, side * 0.087, 0.015, 0.009, 0.012);
      oval('#634e45', 0.16, 0.054, side * 0.082, 0.022, 0.006, 0.014);
    }
  } else if (f === 'whale') {
    const hump = id === 'humpback-whale';
    oval(b, 0.035, 0, 0, 0.419, 0.104, 0.115);
    oval(a, 0.083, -0.04, 0, 0.348, 0.073, 0.109);
    bone(b, [-0.12, 0, 0], [-0.68, 0.052, 0], 0.096, 0.022);
    for (const s of sides) {
      const reach = hump ? 0.356 : 0.204;
      oval(
        hump ? ivory : b,
        0.02,
        -0.034,
        reach * 0.63 * s,
        reach * 0.73,
        0.022,
        0.058,
        0,
        s * 1.15,
        s * 0.18,
      );
      // Broad roots and swept tips leave a notch behind the peduncle.
      oval(b, -0.69, 0.05, s * 0.093, 0.128, 0.017, 0.077, 0, s * 1.18);
      oval(b, -0.743, 0.052, s * 0.18, 0.099, 0.012, 0.039, 0, s * 0.89);
      if (hump)
        for (let i = 0; i < 6; i++)
          oval(a, 0.29 + 0.025 * i, 0.071 - i * 0.006, s * 0.043, 0.011, 0.01, 0.012);
      oval(ink, 0.226, -0.008, s * 0.102, 0.012, 0.009, 0.009);
    }
    bone(b, [-0.22, 0.048, 0], [-0.29, hump ? 0.154 : 0.104, 0], 0.043, 0.004);
  } else if (f === 'butterfly') {
    oval(ink, 0, 0, 0, 0.255, 0.042, 0.045);
    for (const s of sides) {
      bone(ink, [0.18, 0.016, 0], [0.35, 0.069, 0.091 * s], 0.009, 0.004);
      for (const k of sides) {
        const x = k * 0.175,
          z = s * (k > 0 ? 0.314 : 0.229);
        oval(a, x, 0.087, z, 0.222, 0.023, 0.273, 0, k * s * 0.45, -s * 0.22);
        oval(b, x, 0.105, z, 0.197, 0.017, 0.222, 0, k * s * 0.45, -s * 0.22);
        if (id === 'tiger-butterfly')
          for (let j = -1; j <= 1; j++)
            oval(ink, x + j * 0.073, 0.145, z + s * 0.105, 0.034, 0.019, 0.059, 0, k * s * 0.28);
        for (let j = -2; j <= 2; j++)
          bone(a, [x * 0.24, 0.064, s * 0.104], [x + 0.078 * j, 0.159, z + s * 0.173], 0.011, 0.005);
        for (let j = -2; j <= 2; j++)
          oval(
            id === 'monarch' ? ivory : '#f6ca81',
            x + 0.056 * j,
            0.16,
            z + s * (0.235 - 0.016 * j * j),
            0.016,
            0.014,
            0.018,
          );
      }
    }
  } else if (f === 'spider' || f === 'crab') {
    const crab = f === 'crab';
    oval(b, 0, 0.157, 0, 0.193, 0.103, crab ? 0.234 : 0.121);
    if (!crab) oval('#382927', -0.197, 0.16, 0, 0.157, 0.132, 0.144);
    for (const s of sides) {
      for (let j = 0; j < 4; j++) {
        const x = (j - 1.5) * 0.153;
        line(
          j % 2 ? b : a,
          [
            [x * 0.38, 0.14, 0.086 * s],
            [x, 0.24, s * 0.285],
            [x * 1.34, 0.091, s * 0.421],
            [x * 1.48, 0.008, s * 0.486],
          ],
          0.044,
          0.009,
        );
      }
      if (crab) {
        bone(a, [0.08, 0.15, 0.134 * s], [0.335, 0.125, 0.214 * s], 0.046, 0.07);
        for (const k of sides)
          bone(b, [0.309, 0.134, 0.213 * s], [0.454, 0.139 + 0.049 * k, 0.193 * s], 0.045, 0.006);
      }
    }
    eyes(0.166, 0.195, 0.081, 0.023);
  } else if (f === 'chiton' || f === 'mussel' || f === 'sail') {
    oval(b, 0, 0.066, 0, 0.48, 0.083, 0.253);
    if (f === 'chiton')
      for (let i = 0; i < 8; i++)
        oval(i % 2 ? a : '#766350', i * 0.096 - 0.34, 0.119, 0, 0.099, 0.066, 0.192, -0.16);
    if (f === 'sail') oval(a, 0, 0.178, 0, 0.32, 0.158, 0.013, 0.13, 0.41);
    if (f === 'mussel')
      for (let i = -2; i <= 2; i++) {
        oval(b, 0, 0.125, i * 0.147, 0.275, 0.118, 0.079, i * 0.11, 0.18 * i);
        oval(a, 0, 0.231, i * 0.147, 0.119, 0.013, 0.028, i * 0.11, 0.18 * i);
      }
  } else {
    const oct = f === 'octopus',
      star = f === 'star',
      urchin = f === 'urchin',
      thin = id === 'brittle-star';
    oval(b, 0, 0.099, 0, oct ? 0.174 : 0.148, urchin ? 0.155 : 0.097, 0.148);
    if (oct) {
      oval(b, -0.117, 0.225, 0, 0.141, 0.193, 0.127, -0.49);
      eyes(0.065, 0.193, 0.083, 0.032, gold);
    }
    const count = oct ? 8 : star ? 5 : urchin ? 88 : 36;
    for (let j = 0; j < count; j++) {
      const angle = j * (urchin ? 2.4 : (Math.PI * 2) / count);
      const point = (r: number, h: number, t = 0): P => [r * Math.cos(angle + t), h, r * Math.sin(angle + t)];
      if (urchin) {
        const h = j / count;
        bone(j % 4 ? b : a, [0, 0.12, 0], point(0.45 * Math.sqrt(1 - h * h), 0.12 + 0.47 * h), 0.014, 0.001);
      } else if (star || oct) {
        const curve = oct ? 0.77 * Math.sin(j * 4) : thin ? 0.42 : 0;
        line(
          b,
          [
            point(0.05, 0.095),
            point(0.247, 0.064, curve * 0.36),
            point(0.403, 0.034, curve),
            point(0.5, 0.022, curve * 0.72),
          ],
          thin ? 0.033 : oct ? 0.068 : 0.103,
          0.009,
        );
        if (!coarse)
          for (let k = 0; k < 5; k++)
            oval(a, ...point(0.128 + k * 0.045, 0.17 - k * 0.021, curve * k * 0.128), 0.012, 0.012, 0.012);
      } else {
        const r = j % 2 ? 0.23 : 0.157;
        line(
          id === 'starburst-anemone' && j % 3 === 0 ? ivory : j % 2 ? a : b,
          [point(0.091, 0.086), point(r, 0.187), point(r + 0.056, 0.258 + 0.049 * Math.cos(j), 0.21)],
          0.026,
          0.013,
        );
      }
    }
  }
  const g = batch.finish();
  sphere.dispose();
  bones.forEach((mesh) => mesh.dispose());
  g.computeBoundingBox();
  const box = g.boundingBox!,
    size = box.getSize(new T.Vector3()),
    center = box.getCenter(new T.Vector3());
  const scale = animal.span / Math.max(size.x, size.y, size.z);
  g.translate(-center.x, -box.min.y, -center.z);
  g.scale(scale, scale, scale);
  // Vertex colours follow the surface rather than adding outline sprites or
  // textures. Darken the dorsal coat, leave eyes and the pale belly intact.
  const pos = g.getAttribute('position'),
    colors = g.getAttribute('color');
  const height = size.y * scale;
  const fur = f === 'fox' || f === 'rodent' || f === 'bear' || f === 'deer';
  const wings = f === 'butterfly' || f === 'ray' || animal.id === 'green-sea-turtle';
  const tail = f === 'croc' || f === 'lizard' || f === 'newt' || f === 'whale';
  const bird = [
    'song',
    'turkey',
    'pelican',
    'gull',
    'shore',
    'wader',
    'diver',
    'raven',
    'duck',
    'toucan',
    'raptor',
  ].includes(f);
  const pose = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i),
      u = x / animal.span,
      v = y / height;
    if (fur || bird) {
      const speckle = Math.sin(153 * u + v * 107) * Math.cos(z * 91 + v * 50);
      const tone = 1.12 - 0.27 * v + 0.065 * speckle;
      colors.setXYZ(i, colors.getX(i) * tone, colors.getY(i) * tone, colors.getZ(i) * tone);
      // Shoulder-to-neck blend keeps the feet planted during a glance.
      const w = T.MathUtils.smoothstep(u, 0.015, 0.19) * T.MathUtils.smoothstep(v, 0.38, 0.69);
      const angle = w * (bird ? 0.34 : 0.19),
        pivot = x - animal.span * 0.15;
      pose[3 * i] = pivot * (Math.cos(angle) - 1) + z * Math.sin(angle);
      pose[3 * i + 2] = -pivot * Math.sin(angle) + z * (Math.cos(angle) - 1);
    } else if (wings) {
      const angle = f === 'butterfly' ? 0.78 : 0.32;
      const radius = Math.max(0, Math.abs(z) - animal.span * 0.065);
      pose[3 * i + 1] = radius * Math.sin(angle);
      pose[3 * i + 2] = Math.sign(z) * radius * (Math.cos(angle) - 1);
    } else if (tail) {
      const w = T.MathUtils.smoothstep(-u, 0.06, 0.5);
      pose[3 * i + (f === 'whale' ? 1 : 2)] = animal.span * w * 0.093;
    } else if (f === 'snake' || f === 'octopus' || f === 'anemone') {
      pose[3 * i + 2] = 0.032 * animal.span * Math.sin(u * 11) * v;
    }
  }
  g.morphTargetsRelative = true;
  g.morphAttributes.position = [new T.Float32BufferAttribute(pose, 3)];
  // Raycasting rejects hits outside the cached box before testing posed
  // triangles. Include both endpoints of the linear morph, especially wings.
  const endpoint = new T.Vector3();
  for (let i = 0; i < pos.count; i++) {
    endpoint.set(pos.getX(i) + pose[3*i], pos.getY(i) + pose[3*i+1], pos.getZ(i) + pose[3*i+2]);
    box.expandByPoint(endpoint);
  }
  g.computeBoundingSphere();
  delete g.userData.cameraParts;
  return g;
}
