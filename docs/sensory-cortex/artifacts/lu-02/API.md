# LU-02 component API for LU-03

Contract version: `sensory-cortex.v1`

Import the exhibit from `@/components/sensory-cortex/luma/pc`. Pure helpers (`buildPcAssembly`, `cameraForView`, `positionForView`, `selectionFromMesh`) do not import Three.js. `PcExhibit` is a client component and loads one canvas with `ssr: false`.

## Mount

```tsx
<PcExhibit
  catalog={catalog}
  view={view}
  onViewChange={setView}
  selectedCatalogId={selectedId}
  onSelectCatalogId={setSelectedId}
  onHoverCatalogId={setHoveredId}
  reducedMotion={reduced}
  rgbSimulation={rgb}
  lighting={lighting}
/>
```

`catalog` must come from `projectSeedCatalog`. Any other `contractVersion` throws. The exhibit does not edit the catalog: `exactSku`, `installedDimensionsMm`, `localTransform`, and `parentId` stay as projected.

Omit `view` and `selectedCatalogId` to let the exhibit keep that state. Pass them to control it. `initialView` and `initialSelectedCatalogId` apply only to uncontrolled state.

## Selection

`onSelectCatalogId` receives a catalog component id (`gpu`, `board`, `front-fans`, …) or `null` when the selection clears. Mesh ids such as `front-fans-ring-2` are internal. `selectionFromMesh(assembly, meshId)` maps a mesh back to `{ catalogId, meshId }`.

Hover uses `onHoverCatalogId` the same way. The accessible list is inside the exhibit: arrow keys move the selection, Escape clears it, and every part has a button. The canvas click path reports the same catalog id.

## Views

`exterior`, `cutaway`, and `exploded`. Cutaway hides the tempered glass. Exploded positions are `positionM + explodedOffsetM` and are computed by `positionForView`. They are not written to `localTransform` and they are not installed geometry.

`viewBlend` and `VIEW_TRANSITION_MS` (720) describe the scripted transition. Reduced motion snaps. Passing `reducedMotion` overrides the `prefers-reduced-motion` query. RGB spin and color cycling stop when reduced motion is on; the rings keep a steady glow.

## Coordinates

Right-handed, Y-up, meters, +Z toward the viewer at the front. The case origin is the center of the bottom face. Feet may extend slightly below y = 0. The Corsair family envelope is presentation scale only: `caseFrame.axisOrder` is `unverified`, `provesInstallation` is false, and `copiedToInstalledDimensions` is false. Width, height, and depth are mapped to X, Y, and Z as an exhibit convention, not a measured axis order.

Unknown catalog ids become neutral labeled placeholders. SSD and HDD are schematics, not mounted drives. Lucas is an original blank figure (`provenance: 'original-procedural'`).

## Budget and teardown

`PC_GPU_BUDGET` follows `renderBudgetPolicy`: device pixel ratio at most 1.5, at most 4 realtime lights, selective bloom on the high tier only. Quality starts from the viewport and steps down when a frame exceeds 34 ms. It does not step back up. Shared geometries stay mounted when the tier changes; only pixel ratio, bloom, and the contact shadow change. Unmount disposes geometries, materials, and textures through a bag that is safe to dispose twice, and disposes the renderer after the canvas leaves the document. Hiding the tab sets the frame loop to `never`.

A lost WebGL context leaves the component list in place and offers Retry.

## Dev harness

`/sensory-cortex/luma/dev/pc` is unlinked and `noindex`. Query keys: `view`, `select` (catalog id), `lighting=night`, `motion=reduce`, `present=1`, `quality`, `capture=1`. `present=1` keeps the frame loop running when a headless browser reports the document as hidden. `capture=1` hides the Next.js dev indicator and the site camera-signals control for screenshots. Selecting a catalog id eases the camera to that part's presentation bounds. LU-03 should mount `PcExhibit` on the public Luma page and may delete this harness.
