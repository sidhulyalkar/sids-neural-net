import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Vector3 } from 'three';
import type { Vec3 } from './types';

export type RibbonFrame = {
  point: Vec3;
  tangent: Vec3;
  side: Vec3;
  normal: Vec3;
};

function asVec(vector: Vector3): Vec3 {
  return [vector.x, vector.y, vector.z];
}

/** Smooth centripetal spline through the authored cable controls. */
export function sampleSpline(points: Vec3[], count: number): Vec3[] {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(point[0], point[1], point[2])), false, 'centripetal');
  return curve.getPoints(Math.max(2, count) - 1).map(asVec);
}

function tangentAt(samples: Vec3[], index: number): Vector3 {
  const previous = samples[Math.max(0, index - 1)];
  const next = samples[Math.min(samples.length - 1, index + 1)];
  const tangent = new Vector3(next[0] - previous[0], next[1] - previous[1], next[2] - previous[2]);
  if (tangent.lengthSq() < 1e-10) tangent.set(0, 1, 0);
  return tangent.normalize();
}

function initialSide(tangent: Vector3, face: number): { side: Vector3; normal: Vector3 } {
  const glass = new Vector3(face < 0 ? -1 : 1, 0, 0);
  const normal = glass.clone().addScaledVector(tangent, -glass.dot(tangent));
  if (normal.lengthSq() < 1e-8) normal.set(0, 1, 0).addScaledVector(tangent, -tangent.y);
  normal.normalize();
  if (normal.dot(glass) < 0) normal.negate();
  const side = new Vector3().crossVectors(normal, tangent);
  if (side.lengthSq() < 1e-8) side.set(0, 0, 1);
  side.normalize();
  normal.crossVectors(tangent, side).normalize();
  return { side, normal };
}

/**
 * Parallel-transport the ribbon frame.
 * The width axis stays continuous, so strands remain parallel and never reverse.
 */
export function ribbonFrames(samples: Vec3[], face: number): RibbonFrame[] {
  const frames: RibbonFrame[] = [];
  let previousTangent: Vector3 | null = null;
  let side = new Vector3();
  let normal = new Vector3();
  for (let index = 0; index < samples.length; index += 1) {
    const tangent = tangentAt(samples, index);
    if (!previousTangent) {
      ({ side, normal } = initialSide(tangent, face));
    } else {
      const axis = new Vector3().crossVectors(previousTangent, tangent);
      const axisLength = axis.length();
      if (axisLength > 1e-6) {
        const angle = Math.atan2(axisLength, previousTangent.dot(tangent));
        side.applyAxisAngle(axis.multiplyScalar(1 / axisLength), angle);
      }
      side.addScaledVector(tangent, -side.dot(tangent));
      if (side.lengthSq() < 1e-8) side.crossVectors(normal, tangent);
      side.normalize();
      const previousSide = new Vector3(frames[frames.length - 1].side[0], frames[frames.length - 1].side[1], frames[frames.length - 1].side[2]);
      if (side.dot(previousSide) < 0) side.negate();

      // Ease the wide face back toward the glass without reversing the width axis.
      const glass = new Vector3(face < 0 ? -1 : 1, 0, 0);
      const facing = glass.clone().addScaledVector(tangent, -glass.dot(tangent));
      if (facing.lengthSq() > 1e-6) {
        facing.normalize();
        if (facing.dot(glass) < 0) facing.negate();
        const facingSide = new Vector3().crossVectors(facing, tangent);
        if (facingSide.lengthSq() > 1e-6) {
          facingSide.normalize();
          if (facingSide.dot(side) < 0) facingSide.negate();
          side.multiplyScalar(0.88).addScaledVector(facingSide, 0.12);
          side.addScaledVector(tangent, -side.dot(tangent)).normalize();
          if (side.dot(previousSide) < 0) side.negate();
        }
      }
      normal.crossVectors(tangent, side).normalize();
      if (normal.dot(glass) < 0) {
        side.negate();
        normal.negate();
        if (side.dot(previousSide) < 0) {
          side.negate();
          normal.negate();
        }
      }
    }
    frames.push({
      point: samples[index],
      tangent: asVec(tangent),
      side: asVec(side),
      normal: asVec(normal),
    });
    previousTangent = tangent.clone();
  }
  return frames;
}

/** One continuous flat ribbon. UV.x runs along the cable and UV.y runs across the strands. */
export function buildRibbonGeometry(samples: Vec3[], width: number, thickness: number, face: number): BufferGeometry {
  const frames = ribbonFrames(samples, face);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const halfWidth = width / 2;
  const halfThick = thickness / 2;

  frames.forEach((frame, index) => {
    const along = frames.length <= 1 ? 0 : index / (frames.length - 1);
    const point = new Vector3(frame.point[0], frame.point[1], frame.point[2]);
    const side = new Vector3(frame.side[0], frame.side[1], frame.side[2]);
    const normal = new Vector3(frame.normal[0], frame.normal[1], frame.normal[2]);
    const corners = [
      point.clone().addScaledVector(side, -halfWidth).addScaledVector(normal, halfThick),
      point.clone().addScaledVector(side, halfWidth).addScaledVector(normal, halfThick),
      point.clone().addScaledVector(side, -halfWidth).addScaledVector(normal, -halfThick),
      point.clone().addScaledVector(side, halfWidth).addScaledVector(normal, -halfThick),
    ];
    corners.forEach((corner, cornerIndex) => {
      positions.push(corner.x, corner.y, corner.z);
      uvs.push(along, cornerIndex % 2 === 0 ? 0 : 1);
    });
    normals.push(normal.x, normal.y, normal.z, normal.x, normal.y, normal.z);
    normals.push(-normal.x, -normal.y, -normal.z, -normal.x, -normal.y, -normal.z);
  });

  for (let index = 0; index < frames.length - 1; index += 1) {
    const a = index * 4;
    const b = a + 4;
    // Front face, back face, and the two long edges.
    indices.push(a, b, a + 1, a + 1, b, b + 1);
    indices.push(a + 2, a + 3, b + 2, a + 3, b + 3, b + 2);
    indices.push(a, a + 2, b, a + 2, b + 2, b);
    indices.push(a + 1, b + 1, a + 3, a + 3, b + 1, b + 3);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}
