# LU-01 scene API

Contract version: `sensory-cortex.v1`. Scene API marker: `lu-01.scene`.

Import from `@/components/sensory-cortex/luma/scene`. LU-03 mounts one lazily loaded canvas on `/sensory-cortex/luma` and can ignore the Zustand harness store.

## Canvas

```tsx
import dynamic from 'next/dynamic';
import type { LumaRoomSelection } from '@/components/sensory-cortex/luma/scene';

const LumaRoomCanvas = dynamic(
  () => import('@/components/sensory-cortex/luma/scene').then((mod) => mod.LumaRoomCanvas),
  { ssr: false },
);

function onSelect(selection: LumaRoomSelection | null) {
  if (selection?.pcAnchor === 'historical-pc') {
    // Open the historical tower. Internals belong to LU-02.
  }
}
```

`LumaRoomCanvas` props:

| Prop | Role |
|---|---|
| `lighting` | `'daylight'` or `'night'`. Warm neutral materials by day. Emissive panels, strip, fans, and the galaxy carry the color at night. |
| `reducedMotion` | Snaps the camera and stops animated lighting. Overrides `prefers-reduced-motion` when set. |
| `paused` | Stops animated lighting without forcing the camera to snap. |
| `quality` | `'auto'`, `'high'`, `'medium'`, or `'low'`. DPR never exceeds `renderBudgetPolicy.maxDevicePixelRatio` (1.5). Auto drops a tier when average frame time stays above 34 ms. |
| `selectedObjectId` | Controlled highlight. Omit it and the canvas tracks selection itself. |
| `onSelect` | Fires for mesh clicks, empty clicks, and arrow-key moves. |
| `onFrameSample` | `{ averageFrameMs, drawCalls }` about twice a second while the loop is running. |

The historical PC selection is `{ objectId: 'pc-exterior', deviceId: 'historical-pc', pcAnchor: 'historical-pc' }`. Other objects set `pcAnchor` to `null`.

Keyboard: the canvas is one tab stop. Arrow keys move through fixture object ids. Escape clears the selection. The dev harness also renders a matching button list so the same objects exist without WebGL.

## Poses

`historicalUcsdRoomFixture` is not mutated. Its camera position and object transforms stay null.

`buildEstimatedHistoricalRoom()` returns a schema-valid copy. Every object is `placementStatus: 'estimated'` with `transform.approximation: true`. `pixelCount` stays null. `geometryMeasured` stays false. The home light bar is absent.

`referenceCameraFromSeed(fixture.camera.seed)` is a separate estimated overview (`label: 'estimated'`, `approximation: true`). The seed is `20261206`. Reduced motion snaps to that pose. Orbit, when enabled, stays inside distance and angle limits. There is no auto-rotating camera.

Silhouette sizes in the meshes are composition estimates. They are not installed dimensions, monitor models, or a pixel count. LED bulbs are an `InstancedMesh` of path samples (`LED_REPRESENTATION === 'instanced'`). The sample budget changes with the quality tier and is not `led.pixelCount`.

Object origins are the anchor translations:

- Displays, speakers, keyboard, hex cluster, galaxy body, and the PC exterior use the visual center.
- The desk origin is the center of the top.
- Chair and bed origins are on the floor.
- The strip origin is the first path sample, at the start of the back-wall run.
- The PC exterior origin is not the LU-02 bottom-face case origin. This tower is `historical-pc`, not `pc-01`.

Rotations are Euler XYZ radians, Y-up, +Z toward the neutral camera.

## Lights and devices

The scene keeps two realtime lights: one hemisphere and one directional. That is under the cap of four. Selective bloom runs only on the high tier at night while motion is playing.

The perimeter strip pattern is a local stand-in. It is not a recovered protocol. `perimeterStripSample` is not applied to the galaxy.

The galaxy projector calls `galaxySelfDrivenSample(index, elapsedSeconds, motion)` only. That function has no command argument. Do not send it a lighting frame. `evaluateDeviceCommand` already rejects `set-frame` for `galaxy-light`. The light bar is not in this room.

## Lifecycle

The dev route loads this module with `next/dynamic` and `ssr: false`. On unmount the canvas disposes geometries, materials, textures, and the renderer. `disposeSceneResources` and `disposeRenderer` are safe to call twice. A hidden document pauses the frame loop. WebGL context loss leaves the HTML object list in place.
