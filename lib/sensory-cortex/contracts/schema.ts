import { z } from 'zod/v3';
import { MAX_SCENE_TRANSLATION_M, SENSORY_CONTRACT_VERSION, SENSORY_SEED_SCHEMA_VERSION } from './constants';
import { catalogGraphIssues, seedGraphIssues } from './invariants';

const opaqueId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'stable opaque id');

const httpsUrl = z.string().refine((value) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}, 'reference URLs must use https');

/**
 * Evidence and presence statuses.
 * The shorter list in CONTRACTS.md is included. Seed-specific statuses stay distinct
 * so historical observation, an incoming object, and an unmeasured room are not collapsed.
 */
export const EvidenceStatusSchema = z.enum([
  'owner-reported',
  'observed',
  'historical-observed',
  'historical-owner-reported',
  'historical-estimated',
  'current-unmeasured',
  'manufacturer-family-reference',
  'verified-installation',
  'estimated',
  'simulated',
  'proposed',
  'incoming',
  'unknown',
]);

export const ControlModeSchema = z.enum([
  'direct-programmable-historical',
  'potential-unverified',
  'autonomous-native',
  'passive',
  'input-sensor',
  'manual',
  'unknown',
]);

export const InputMechanismSchema = z.enum([
  'unknown',
  'none',
]);

const finiteNumber = z.number().finite();

export const Vec3Schema = z.tuple([finiteNumber, finiteNumber, finiteNumber]).superRefine((value, ctx) => {
  for (const component of value) {
    if (Math.abs(component) > MAX_SCENE_TRANSLATION_M) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `translation exceeds ${MAX_SCENE_TRANSLATION_M} m scene bound`,
      });
    }
  }
});

export const FieldFactSchema = z.object({
  value: z.union([z.string().min(1), z.null()]),
  evidenceIds: z.array(opaqueId),
  status: EvidenceStatusSchema,
}).strict().superRefine((fact, ctx) => {
  if (fact.status === 'unknown' && fact.value !== null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'unknown status cannot carry an asserted value',
    });
  }
  if (fact.value !== null && fact.evidenceIds.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'an asserted value requires evidence ids',
    });
  }
  if (fact.status === 'verified-installation' && fact.evidenceIds.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'verified-installation requires evidence ids',
    });
  }
});

export const ReferenceDocumentSchema = z.object({
  url: httpsUrl,
  documentKind: z.enum([
    'manufacturer-family-reference',
    'character-reference',
    'verified-installed-manual',
  ]),
  provesInstallation: z.boolean(),
  /** SC-00 does not live-fetch URLs. A recorded link is not a checked manual. */
  linkChecked: z.literal(false),
}).strict().superRefine((document, ctx) => {
  if (document.documentKind === 'verified-installed-manual' && !document.provesInstallation) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'verified-installed-manual must prove installation',
    });
  }
  if (document.documentKind !== 'verified-installed-manual' && document.provesInstallation) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'family and character references do not prove installation',
    });
  }
});

export const ControlCapabilitySchema = z.object({
  mode: ControlModeSchema,
  programmaticControl: z.boolean(),
  acceptsCentralCommand: z.boolean(),
  physicalIo: z.literal('disabled'),
  inputMechanism: InputMechanismSchema,
  verificationStatus: EvidenceStatusSchema,
}).strict().superRefine((capability, ctx) => {
  if (capability.mode === 'autonomous-native' && (capability.programmaticControl || capability.acceptsCentralCommand)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'autonomous-native devices cannot be centrally controlled',
    });
  }
  if (capability.programmaticControl !== capability.acceptsCentralCommand) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'programmatic control and central command must agree',
    });
  }
  if (capability.mode !== 'direct-programmable-historical' && capability.acceptsCentralCommand) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'only direct-programmable-historical devices may accept simulation command frames',
    });
  }
});

export const ControlCommandSchema = z.object({
  deviceId: opaqueId,
  channel: z.enum(['physical', 'simulation']),
  kind: z.enum(['set-frame', 'set-color', 'set-brightness', 'gpio-write']),
}).strict();

export const TransformSchema = z.object({
  translationM: Vec3Schema,
  rotationRad: Vec3Schema,
  approximation: z.boolean(),
}).strict();

export const EvidenceRecordSchema = z.object({
  id: opaqueId,
  sourceKind: z.enum([
    'owner-statement',
    'historical-video',
    'manufacturer-page',
    'character-page',
    'none',
  ]),
  publicationStatus: z.enum(['not-approved', 'link-only', 'approved']),
  timeOffset: z.null(),
  note: z.string(),
  evidenceStatus: EvidenceStatusSchema,
}).strict();

export const SignalEdgeSchema = z.object({
  id: opaqueId,
  fromDeviceId: opaqueId,
  toDeviceId: opaqueId,
  transport: z.enum(['analog-audio', 'digital', 'optical', 'network', 'unknown']),
  direction: z.enum(['forward', 'bidirectional', 'unknown']),
  certainty: EvidenceStatusSchema,
  evidenceIds: z.array(opaqueId),
}).strict();

export const PowerEdgeSchema = z.object({
  id: opaqueId,
  fromDeviceId: opaqueId,
  toDeviceId: opaqueId,
  voltageVolts: finiteNumber.nullable(),
  currentAmps: finiteNumber.nullable(),
  certainty: EvidenceStatusSchema,
  evidenceIds: z.array(opaqueId),
}).strict();

const dimensionFact = z.object({
  value: z.object({
    depthMm: finiteNumber.positive(),
    widthMm: finiteNumber.positive(),
    heightMm: finiteNumber.positive(),
  }).strict().nullable(),
  evidenceIds: z.array(opaqueId),
  status: EvidenceStatusSchema,
}).strict().superRefine((fact, ctx) => {
  if (fact.status === 'unknown' && fact.value !== null) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'unknown status cannot carry an asserted value' });
  }
  if (fact.value !== null && fact.evidenceIds.length === 0) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'an asserted value requires evidence ids' });
  }
});

export const ManufacturerFamilyEnvelopeSchema = z.object({
  depthMm: finiteNumber.positive(),
  widthMm: finiteNumber.positive(),
  heightMm: finiteNumber.positive(),
  axisOrder: z.literal('unverified'),
  status: z.literal('manufacturer-family-reference'),
  provesInstallation: z.literal(false),
  evidenceIds: z.array(opaqueId).min(1),
}).strict();

export const ComponentNodeSchema = z.object({
  id: opaqueId,
  parentId: opaqueId,
  name: z.string().min(1),
  role: z.string().min(1),
  evidenceStatus: EvidenceStatusSchema,
  exactSku: FieldFactSchema,
  installedDimensionsMm: dimensionFact,
  manufacturerFamilyEnvelopeMm: ManufacturerFamilyEnvelopeSchema.nullable(),
  references: z.array(ReferenceDocumentSchema),
  verificationNeeded: z.array(z.string().min(1)).min(1),
  notes: z.string(),
  localTransform: TransformSchema.nullable(),
}).strict();

export const CatalogDeviceSchema = z.object({
  id: opaqueId,
  name: z.string().min(1),
  presence: EvidenceStatusSchema,
  control: ControlCapabilitySchema,
}).strict();

export const EnvironmentSnapshotSchema = z.object({
  id: opaqueId,
  snapshotStatus: z.enum(['historical-estimated', 'current-unmeasured']),
  geometryMeasured: z.literal(false),
  publicMediaApproved: z.literal(false),
  evidenceNote: z.string().min(1),
  deviceIds: z.array(opaqueId),
}).strict();

export const SensoryCatalogSchema = z.object({
  contractVersion: z.literal(SENSORY_CONTRACT_VERSION),
  seedSchemaVersion: z.literal(SENSORY_SEED_SCHEMA_VERSION),
  asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  exhibitRootId: opaqueId,
  exhibitName: z.string().min(1),
  historicalConfigurationVerified: z.literal(false),
  environments: z.array(EnvironmentSnapshotSchema).min(1),
  components: z.array(ComponentNodeSchema).min(1),
  devices: z.array(CatalogDeviceSchema).min(1),
  evidence: z.array(EvidenceRecordSchema),
  signalEdges: z.array(SignalEdgeSchema),
  powerEdges: z.array(PowerEdgeSchema),
}).strict().superRefine((catalog, ctx) => {
  for (const issue of catalogGraphIssues(catalog)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: issue.path, message: issue.message });
  }
});

const seedPartSchema = z.object({
  id: opaqueId,
  parentId: opaqueId,
  name: z.string().min(1),
  role: z.string().min(1),
  status: EvidenceStatusSchema,
  exactSku: z.string().min(1).nullable(),
  referenceUrls: z.array(httpsUrl),
  verificationNeeded: z.array(z.string().min(1)).min(1),
  notes: z.string(),
}).strict();

const seedDeviceSchema = z.object({
  id: opaqueId,
  name: z.string().min(1),
  control: ControlModeSchema,
  status: EvidenceStatusSchema,
}).strict();

const seedEnvironmentSchema = z.object({
  id: opaqueId,
  status: z.enum(['historical-estimated', 'current-unmeasured']),
  geometryMeasured: z.boolean(),
  publicMediaApproved: z.boolean(),
  evidence: z.string().min(1),
  devices: z.array(opaqueId),
}).strict();

export const SensorySeedSchema = z.object({
  schemaVersion: z.literal(SENSORY_SEED_SCHEMA_VERSION),
  asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  environments: z.array(seedEnvironmentSchema).min(1),
  pc: z.object({
    id: opaqueId,
    name: z.string().min(1),
    status: EvidenceStatusSchema,
    historicalConfigurationVerified: z.boolean(),
    parts: z.array(seedPartSchema).min(1),
  }).strict(),
  devices: z.array(seedDeviceSchema).min(1),
}).strict().superRefine((seed, ctx) => {
  for (const issue of seedGraphIssues(seed)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: issue.path, message: issue.message });
  }
});

export const SceneObjectSchema = z.object({
  id: opaqueId,
  kind: z.enum([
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
  ]),
  placementStatus: z.enum(['historical-observed', 'estimated', 'unknown', 'measured']),
  count: z.number().int().positive().nullable(),
  countStatus: EvidenceStatusSchema,
  transform: TransformSchema.nullable(),
  deviceId: opaqueId.nullable(),
}).strict().superRefine((object, ctx) => {
  if ((object.placementStatus === 'unknown' || object.placementStatus === 'historical-observed') && object.transform !== null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'unmeasured placement cannot carry a numeric transform',
    });
  }
  if (object.placementStatus === 'measured' && (object.transform === null || object.transform.approximation)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'measured placement requires a non-approximate transform',
    });
  }
  if (object.transform && object.placementStatus === 'estimated' && !object.transform.approximation) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'estimated placement must mark the transform as an approximation',
    });
  }
  if (object.count === null && object.countStatus === 'verified-installation') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'verified count requires a value',
    });
  }
  if (object.count !== null && object.countStatus === 'unknown') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'unknown count cannot carry a value',
    });
  }
});

export const RoomSceneFixtureSchema = z.object({
  contractVersion: z.literal(SENSORY_CONTRACT_VERSION),
  environmentId: opaqueId,
  units: z.literal('meters'),
  handedness: z.literal('right'),
  upAxis: z.literal('Y'),
  frontAxis: z.literal('+Z'),
  geometryMeasured: z.boolean(),
  origin: z.enum(['unmeasured', 'floor-center']),
  camera: z.object({
    name: z.string().min(1),
    seed: z.number().int().nonnegative(),
    positionM: Vec3Schema.nullable(),
    targetM: Vec3Schema.nullable(),
  }).strict(),
  led: z.object({
    representation: z.literal('instanced-mesh'),
    pixelCount: z.number().int().positive().nullable(),
    pixelCountStatus: z.literal('unknown'),
  }).strict().superRefine((led, ctx) => {
    if (led.pixelCount !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'unknown pixel count cannot carry a value',
      });
    }
  }),
  objects: z.array(SceneObjectSchema),
}).strict().superRefine((scene, ctx) => {
  const ids = new Set<string>();
  scene.objects.forEach((object, index) => {
    if (ids.has(object.id)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['objects', index, 'id'], message: `duplicate scene object id ${object.id}` });
    }
    ids.add(object.id);
    if (!scene.geometryMeasured && object.placementStatus === 'measured') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['objects', index, 'placementStatus'],
        message: 'unmeasured scene cannot contain a measured object',
      });
    }
  });
  if (!scene.geometryMeasured && scene.origin !== 'unmeasured') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['origin'],
      message: 'unmeasured scene origin must stay unmeasured',
    });
  }
});

export const RenderBudgetSchema = z.object({
  contractVersion: z.literal(SENSORY_CONTRACT_VERSION),
  maxDevicePixelRatio: z.number().positive().max(1.5),
  ledMesh: z.literal('instanced'),
  maxRealtimeLights: z.number().int().nonnegative().max(4),
  bloom: z.enum(['off', 'selective']),
  textureBudgetBytes: z.number().int().positive().nullable(),
  note: z.string().min(1),
}).strict();

export const ExperiencePolicySchema = z.object({
  contractVersion: z.literal(SENSORY_CONTRACT_VERSION),
  canvasCountPerRoute: z.literal(1),
  lazyCanvasRoutes: z.tuple([z.literal('/sensory-cortex/luma')]),
  preservedRoutes: z.tuple([
    z.literal('/photography'),
    z.literal('/rotation'),
    z.literal('/perceptual-cortex'),
    z.literal('/archive'),
  ]),
  reducedMotionCamera: z.literal('snap'),
  reducedMotionLighting: z.literal('stopped'),
  htmlFallbackRequired: z.literal(true),
  physicalIo: z.literal('disabled'),
  rawBiosignals: z.literal('forbidden'),
  privateNetworkConfig: z.literal('forbidden'),
  unapprovedFootage: z.literal('forbidden'),
  copyrightedMusic: z.literal('forbidden'),
  hardwareRecoveryBlocksFrontend: z.literal(false),
}).strict();

export const renderBudgetPolicy = {
  contractVersion: SENSORY_CONTRACT_VERSION,
  maxDevicePixelRatio: 1.5,
  ledMesh: 'instanced' as const,
  maxRealtimeLights: 4,
  bloom: 'selective' as const,
  textureBudgetBytes: null,
  note: 'Policy cap for the Luma canvas. Not a measured frame time or a count of physical pixels.',
};

export const experiencePolicy = {
  contractVersion: SENSORY_CONTRACT_VERSION,
  canvasCountPerRoute: 1 as const,
  lazyCanvasRoutes: ['/sensory-cortex/luma'] as const,
  preservedRoutes: ['/photography', '/rotation', '/perceptual-cortex', '/archive'] as const,
  reducedMotionCamera: 'snap' as const,
  reducedMotionLighting: 'stopped' as const,
  htmlFallbackRequired: true as const,
  physicalIo: 'disabled' as const,
  rawBiosignals: 'forbidden' as const,
  privateNetworkConfig: 'forbidden' as const,
  unapprovedFootage: 'forbidden' as const,
  copyrightedMusic: 'forbidden' as const,
  hardwareRecoveryBlocksFrontend: false as const,
};

export type EvidenceStatus = z.infer<typeof EvidenceStatusSchema>;
export type ControlMode = z.infer<typeof ControlModeSchema>;
export type ControlCapability = z.infer<typeof ControlCapabilitySchema>;
export type ControlCommand = z.infer<typeof ControlCommandSchema>;
export type SensorySeed = z.infer<typeof SensorySeedSchema>;
export type SensoryCatalog = z.infer<typeof SensoryCatalogSchema>;
export type RoomSceneFixture = z.infer<typeof RoomSceneFixtureSchema>;
export type ComponentNode = z.infer<typeof ComponentNodeSchema>;
