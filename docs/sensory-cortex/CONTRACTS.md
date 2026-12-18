# Shared contracts and rendering boundaries

## Data model
Seed JSON is v1 evidence/parts input, not final runtime schema. Foundation agent owns versioned Zod schema and migrations before parallel work begins. Stable opaque IDs, never index-based. Separate DeviceSpec (product family, exact SKU nullable, dimensions mm, documentation), DeviceInstance (specId, parentId, environmentId, local transform, installed state), EnvironmentSnapshot (version, immutable evidence set, root units), SpatialAnchor (surface, ports, transform), EvidenceRecord (id, source kind, owner-approved publication status, time offsets, note), FieldFact<T> (value, evidenceIds, status), SignalEdge (from port to port, transport, direction, certainty), PowerEdge (separate typed voltage/current), ControlCapability (native audio response, programmatic control, verification status, input mechanism), EffectDefinition (id, version, parameters, algorithm provenance), LightingFrame (monotonic timeMs, deviceId, linear RGB or explicit sRGB, brightness limit), Experiment (fixture id, seed, algorithm version, parameters, measurements), LayoutDraft (base snapshot id/version, transform overrides).
Evidence statuses: owner-reported, observed, manufacturer-family-reference, verified-installation, estimated, simulated, proposed, unknown. A vendor page supports model specs only; cannot prove installation. Every exact numerical installed fact has evidence or remains null. Parent-child references acyclic and unique; distinguish containment from signal and power edges. Units SI internally (meters, radians, seconds, volts, amps), model asset units explicit; UI can display inches. Public serialization allowlist; no private source paths, credentials, SSIDs, IPs, serial numbers, raw audio/EEG or address.

## Spatial / asset contract
Right-handed Y-up Three.js, +Z facing viewer at neutral front; document root origin, units, mesh local origin, front direction and bounds. Case origin center on bottom face, child positions case-local; room objects anchored to desk/floor/wall. Case envelope manufacturer 520 x 245 x 520 mm (depth/width/height verify ordering); nominal geometry only, actual placement unmeasured. Use model registry keyed by specId, with placeholder, LOD, bounds, source/license and anchor ports. Preserve names/selectable IDs separately from mesh names. Each child has selectable hit proxy, outline, visibility group and explosion vector. Imported glTF assets require rights/provenance, scale check and texture budgets; create original procedural geometry when rights or exact SKU are missing.

## Runtime
Server components own metadata, story and static inventory; client boundary owns canvas/editor. Pure DSP modules receive timestamped feature input (sourceId, clock domain, frame index, quality, sample rate, bands, rms, onset) and output deterministic features/lighting; no React/Three dependencies. Separate low-rate UI store from typed-array/ref frame state. Renderer consumes shared simulation frame; autonomous devices get approximate simulation, never command frames. Fixed simulation clock/seed, pause/seek/reset reproducible; bounded buffers; handle missing/out-of-order data. Frame time is a different quantity from end-to-end audio/light latency. Source adapter stop/dispose idempotent; track streams/workers/context/RAF per route. Respect visibility change, route exit and permission denial.
Control states: direct-programmable-historical, potential-unverified, autonomous-native, passive, input-sensor, manual, unknown; proposed devices not installed. Autonomous galaxy and light bar have no programmatic control in our model. Distinguish native reaction from shared signal and mark microphone mechanism unknown until checked.

## Testing contracts
Reject duplicate IDs, dangling parents/edges, cycles, invalid enums, NaN, malformed URLs, unknown exact SKU claims, unsafe public fields, oversized import, impossible transform bounds; verify no autonomous device can receive a physical control command. Seed fixtures are read-only; proposed editor state isolated. Browser assertions for selection/back/deep-link/keyboard/fallback/resize/pause/permission teardown. Visual fixture cameras and fixed random seed. Commit schema version and migration before dependent branches.

## Implemented module (SC-00)

Import the public API from `@/lib/sensory-cortex/contracts`.

| Export | Role |
|---|---|
| `SENSORY_CONTRACT_VERSION` (`sensory-cortex.v1`) | Reject any other document version via `assertContractVersion`. |
| `SENSORY_SEED_SCHEMA_VERSION` (`1`) | `schemaVersion` on `data/sensory-cortex/seed.json`. |
| `SensorySeedSchema`, `parseSensorySeed` | Validate the seed, including hierarchy, https URLs, and the autonomous-device rule. |
| `projectSeedCatalog`, `SensoryCatalogSchema` | Map a valid seed into the shared catalog. Installed SKU, installed dimensions, transforms, signal edges, and power edges stay empty or unknown. |
| `AUTONOMOUS_DEVICE_IDS` | `galaxy-light` and `light-bar`. |
| `evaluateControlCommand`, `evaluateDeviceCommand` | Physical I/O and GPIO writes are refused. Simulation command frames are refused for autonomous and unverified devices. |
| `historicalUcsdRoomFixture`, `RoomSceneFixtureSchema` | Deterministic historical scene with null poses, instanced-LED representation, and pixel count unknown. |
| `renderBudgetPolicy`, `experiencePolicy` | DPR cap 1.5, instanced LEDs, at most 4 realtime lights, one lazy canvas on `/sensory-cortex/luma`. |
| `publicDocumentIssues` | Rejects serials, network identifiers, raw biosignals, GPIO fields, and the private source-media token. |

Seed statuses `historical-observed`, `historical-owner-reported`, `historical-estimated`, `current-unmeasured`, and `incoming` stay in the evidence enum so those claims are not collapsed into a generic unknown. A manufacturer URL is a `manufacturer-family-reference` with `provesInstallation: false`. The Smash Bros. character page is a `character-reference`. `verified-installed-manual` is a separate kind and is unused by the seed projection. The Corsair 5000X family envelope is stored only as `manufacturerFamilyEnvelopeMm` with `axisOrder: 'unverified'`; `installedDimensionsMm` is null. Seed v1 rejects `geometryMeasured: true`, `publicMediaApproved: true`, and `historicalConfigurationVerified: true`. Changing those flags requires a contract version bump owned by SC-00.
