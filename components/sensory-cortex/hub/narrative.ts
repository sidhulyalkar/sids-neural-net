import {
  assertContractVersion,
  experiencePolicy,
  type ControlMode,
  type EvidenceStatus,
  type SensoryCatalog,
} from '@/lib/sensory-cortex/contracts';

export const HUB_INSIGHT = 'From signals to sensations.';

/**
 * Repeated visual count of hexagonal panels in the historical UCSD video.
 * The seed does not store this count, and the room is not measured.
 */
export const HISTORICAL_HEX_PANEL_OBSERVATION = 7;

const PRESENCE_LABEL: Record<EvidenceStatus, string> = {
  'owner-reported': 'Owner-reported',
  observed: 'Observed',
  'historical-observed': 'Seen in the historical video',
  'historical-owner-reported': 'Historical, owner-reported',
  'historical-estimated': 'Historical, estimated',
  'current-unmeasured': 'Current home, unmeasured',
  'manufacturer-family-reference': 'Manufacturer family reference',
  'verified-installation': 'Verified installation',
  estimated: 'Estimated',
  simulated: 'Simulated',
  proposed: 'Proposed',
  incoming: 'Incoming',
  unknown: 'Unknown',
};

const CONTROL_LABEL: Record<ControlMode, string> = {
  'direct-programmable-historical': 'Programmable in the historical setup. This site does not send commands.',
  'potential-unverified': 'Control unverified',
  'autonomous-native': 'Autonomous. It is not centrally commanded.',
  passive: 'Passive',
  'input-sensor': 'Input sensor',
  manual: 'Manual',
  unknown: 'Control unknown',
};

const SNAPSHOT_LABEL = {
  'historical-estimated': 'Historical, estimated',
  'current-unmeasured': 'Current home, unmeasured',
} as const;

type ExperiencePolicy = typeof experiencePolicy;

export type HubBranch = {
  id: 'visual' | 'auditory' | 'luma' | 'perceptual';
  index: string;
  name: string;
  sense: string;
  href: string;
  summary: string;
  accent: 'cyan' | 'violet' | 'rose';
};

export type HubDeviceFact = {
  id: string;
  name: string;
  presence: EvidenceStatus;
  presenceLabel: string;
  controlMode: ControlMode;
  controlLabel: string;
  acceptsCentralCommand: boolean;
  inputMechanism: 'unknown' | 'none';
};

export type HubEnvironmentFact = {
  id: string;
  snapshotStatus: keyof typeof SNAPSHOT_LABEL;
  snapshotLabel: string;
  geometryMeasured: boolean;
  publicMediaApproved: boolean;
  evidenceNote: string;
  devices: HubDeviceFact[];
};

export type HubUnknown = {
  id: string;
  topic: string;
  state: string;
};

export type HubParagraph = {
  id: string;
  text: string;
};

export type HubPolicyNotes = {
  contractVersion: string;
  catalogAsOf: string;
  canvasSentence: string;
  exclusionSentence: string;
  physicalIoSentence: string;
  recoverySentence: string;
  reducedMotionSentence: string;
  archiveHref: '/archive' | null;
};

export type SensoryHubModel = {
  byline: string;
  kicker: string;
  title: string;
  insight: string;
  intro: string;
  metaphor: string;
  lumaLead: string;
  homeHref: '/';
  homeLabel: string;
  branches: HubBranch[];
  luma: {
    insight: string;
    entryHref: string;
    entryLabel: string;
    entryDetail: string;
    paragraphs: HubParagraph[];
    ucsd: HubEnvironmentFact;
    home: HubEnvironmentFact;
    hexPanelCount: number;
    panelTallyCaption: string;
    unknownSkuCount: number;
    signalEdgeCount: number;
    powerEdgeCount: number;
    historicalConfigurationVerified: boolean;
    unknowns: HubUnknown[];
  };
  policyNotes: HubPolicyNotes;
};

function yesNo(value: boolean): 'yes' | 'no' {
  return value ? 'yes' : 'no';
}

function requireEnvironment(catalog: SensoryCatalog, id: string) {
  const environment = catalog.environments.find((item) => item.id === id);
  if (!environment) throw new Error(`sensory hub requires environment ${id}`);
  return environment;
}

function requireDevice(catalog: SensoryCatalog, id: string) {
  const device = catalog.devices.find((item) => item.id === id);
  if (!device) throw new Error(`sensory hub requires device ${id}`);
  return device;
}

function toDeviceFact(device: SensoryCatalog['devices'][number]): HubDeviceFact {
  return {
    id: device.id,
    name: device.name,
    presence: device.presence,
    presenceLabel: PRESENCE_LABEL[device.presence],
    controlMode: device.control.mode,
    controlLabel: CONTROL_LABEL[device.control.mode],
    acceptsCentralCommand: device.control.acceptsCentralCommand,
    inputMechanism: device.control.inputMechanism,
  };
}

function toEnvironment(catalog: SensoryCatalog, id: string): HubEnvironmentFact {
  const environment = requireEnvironment(catalog, id);
  return {
    id: environment.id,
    snapshotStatus: environment.snapshotStatus,
    snapshotLabel: SNAPSHOT_LABEL[environment.snapshotStatus],
    geometryMeasured: environment.geometryMeasured,
    publicMediaApproved: environment.publicMediaApproved,
    evidenceNote: environment.evidenceNote,
    devices: environment.deviceIds.map((deviceId) => toDeviceFact(requireDevice(catalog, deviceId))),
  };
}

function ucsdMembership(name: string, included: boolean, id: string): string {
  return included
    ? `${name} is a member of the UCSD room snapshot (${id}).`
    : `${name} is not a member of the UCSD room snapshot (${id}).`;
}

function homeMembership(name: string, included: boolean, id: string): string {
  return included
    ? `${name} is a member of the current-home snapshot (${id}).`
    : `${name} is not a member of the current-home snapshot (${id}).`;
}

function listedOn(name: string, environmentIds: string[]): string {
  if (environmentIds.length === 0) {
    return `${name}: not listed on the UCSD or current-home snapshots.`;
  }
  return `${name}: listed on ${environmentIds.join(' and ')}.`;
}

function autonomousClause(device: SensoryCatalog['devices'][number], environmentIds: string[]): string {
  const command = device.control.acceptsCentralCommand
    ? 'Central command is accepted.'
    : 'Central command is not accepted.';
  const sensing = device.control.inputMechanism === 'unknown'
    ? 'The sensing mechanism is unknown.'
    : `Input mechanism: ${device.control.inputMechanism}.`;
  return `${listedOn(device.name, environmentIds)} ${command} ${sensing}`;
}

function policyNotes(policy: ExperiencePolicy, catalog: SensoryCatalog): HubPolicyNotes {
  const excluded = [
    policy.rawBiosignals === 'forbidden' ? 'raw biosignals' : null,
    policy.privateNetworkConfig === 'forbidden' ? 'private network details' : null,
    policy.unapprovedFootage === 'forbidden' ? 'unapproved footage' : null,
    policy.copyrightedMusic === 'forbidden' ? 'copyrighted music' : null,
  ].filter((item): item is string => item !== null);
  const routes = policy.lazyCanvasRoutes.join(', ');
  const canvasCount = policy.canvasCountPerRoute === 1 ? 'one' : String(policy.canvasCountPerRoute);

  return {
    contractVersion: catalog.contractVersion,
    catalogAsOf: catalog.asOf,
    canvasSentence: `This hub mounts no canvas. The policy names ${canvasCount} lazily loaded canvas, on ${routes} only.`,
    exclusionSentence: excluded.length > 0
      ? `Kept off this public route: ${excluded.join(', ')}.`
      : 'The experience policy lists no extra public-route exclusions.',
    physicalIoSentence: policy.physicalIo === 'disabled'
      ? 'Physical control of hardware is disabled.'
      : `Physical control policy: ${policy.physicalIo}.`,
    recoverySentence: policy.hardwareRecoveryBlocksFrontend
      ? 'Hardware recovery blocks this frontend under the current policy.'
      : 'The original Raspberry Pi image is not on this page. Recovery does not block the hub, and unverified wiring stays out.',
    reducedMotionSentence: 'This hub has no camera and no animated lighting, so reduced motion does not remove any of its content. On Luma, reduced motion snaps the camera and starts with animated lighting stopped.',
    archiveHref: policy.preservedRoutes.includes('/archive') ? '/archive' : null,
  };
}

function assertPolicy(policy: ExperiencePolicy) {
  assertContractVersion(policy.contractVersion);
  assertContractVersion(experiencePolicy.contractVersion);
  if (JSON.stringify(policy) !== JSON.stringify(experiencePolicy)) {
    throw new Error('sensory hub narrative only renders the canonical experiencePolicy');
  }
}

/**
 * Build the hub view model from the shared catalog and experience policy.
 * Device names, statuses, and route targets come from those contracts.
 * Spec sentences that the seed does not store are explicit about that gap.
 */
export function buildSensoryHubModel(catalog: SensoryCatalog, policy: ExperiencePolicy): SensoryHubModel {
  assertContractVersion(catalog.contractVersion);
  assertPolicy(policy);
  if (catalog.contractVersion !== policy.contractVersion) {
    throw new Error(`catalog ${catalog.contractVersion} does not match experience policy ${policy.contractVersion}`);
  }

  const ucsd = toEnvironment(catalog, 'ucsd-v1');
  const home = toEnvironment(catalog, 'home-v2');
  const neurosky = requireDevice(catalog, 'neurosky');
  const pi = requireDevice(catalog, 'raspberry-pi');
  const strip = requireDevice(catalog, 'perimeter-led');
  const nanoleaf = requireDevice(catalog, 'nanoleaf-wall');
  const galaxy = requireDevice(catalog, 'galaxy-light');
  const lightBar = requireDevice(catalog, 'light-bar');
  const historicalPc = requireDevice(catalog, 'historical-pc');
  const monitorMain = requireDevice(catalog, 'monitor-main');
  const monitorPortrait = requireDevice(catalog, 'monitor-portrait');
  const speakers = requireDevice(catalog, 'pebble-pair');

  const onUcsd = (id: string) => ucsd.devices.some((device) => device.id === id);
  const onHome = (id: string) => home.devices.some((device) => device.id === id);
  const environmentsFor = (deviceId: string) => (
    [onUcsd(deviceId) ? ucsd.id : null, onHome(deviceId) ? home.id : null]
      .filter((environmentId): environmentId is string => environmentId !== null)
  );

  const branches: HubBranch[] = [
    {
      id: 'visual',
      index: '01',
      name: 'Visual',
      sense: 'Imagery and motion',
      href: '/photography',
      summary: 'Field imagery and motion studies. Visual Cortex stays at /photography.',
      accent: 'cyan',
    },
    {
      id: 'auditory',
      index: '02',
      name: 'Rotation',
      sense: 'Listening',
      href: '/rotation',
      summary: 'Gesture, a Spotify embed, and authored beat grids. Song audio is not hosted here.',
      accent: 'violet',
    },
    {
      id: 'luma',
      index: '03',
      name: 'Luma',
      sense: 'Physical room',
      href: '/sensory-cortex/luma',
      summary: 'The UC San Diego experiment: an estimated historical room and a separate current home.',
      accent: 'rose',
    },
    {
      id: 'perceptual',
      index: '04',
      name: 'Perceptual Cortex',
      sense: 'Signal artwork',
      href: '/perceptual-cortex',
      summary: 'Movement, touch, and rhythm. It keeps its own canvas and its own permissions.',
      accent: 'rose',
    },
  ];

  for (const branch of branches) {
    const allowed = branch.href === policy.lazyCanvasRoutes[0]
      ? policy.lazyCanvasRoutes.some((route) => route === branch.href)
      : policy.preservedRoutes.some((route) => route === branch.href);
    if (!allowed) throw new Error(`hub branch ${branch.href} is outside experiencePolicy`);
  }

  const unknownSkuCount = catalog.components.filter(
    (component) => component.exactSku.value === null && component.exactSku.status === 'unknown',
  ).length;
  const physicalControl = policy.physicalIo === 'disabled'
    ? 'Physical control of hardware is disabled.'
    : `Physical control policy: ${policy.physicalIo}.`;

  const paragraphs: HubParagraph[] = [
    {
      id: 'origin',
      text: `At UC San Diego I experimented with attention and meditation values from ${neurosky.name}, using proprietary eSense features, and with a Raspberry Pi audio visualizer modified from the DancyPi lineage so lighting could follow music. eSense is not a direct measurement of mind state. The original parameter changes are not in this catalog, so they are not described here. The catalog lanes below are stricter than that memory, and where they disagree, the disagreement stays.`,
    },
    {
      id: 'neurosky',
      text: `${neurosky.name} is recorded as ${PRESENCE_LABEL[neurosky.presence]}, control “${CONTROL_LABEL[neurosky.control.mode]}”. ${ucsdMembership(neurosky.name, onUcsd(neurosky.id), ucsd.id)} ${homeMembership(neurosky.name, onHome(neurosky.id), home.id)}`,
    },
    {
      id: 'pi',
      text: `${pi.name} is recorded as ${PRESENCE_LABEL[pi.presence]}, control “${CONTROL_LABEL[pi.control.mode]}”. ${ucsdMembership(pi.name, onUcsd(pi.id), ucsd.id)} ${homeMembership(pi.name, onHome(pi.id), home.id)} The DancyPi-lineage visualizer is the owner-described historical software.`,
    },
    {
      id: 'strip',
      text: `${strip.name} is recorded as ${PRESENCE_LABEL[strip.presence]}, control “${CONTROL_LABEL[strip.control.mode]}”. ${ucsdMembership(strip.name, onUcsd(strip.id), ucsd.id)} ${physicalControl}`,
    },
    {
      id: 'path',
      text: `The owner-described listening path ran from computer playback through an analog splitter toward the speakers and an audio input, then ${pi.name} and ${strip.name}. The exact audio interface, wiring, and power are unconfirmed. The catalog records ${catalog.signalEdges.length} signal routes and ${catalog.powerEdges.length} power routes, so that path is not a verified connection.`,
    },
    {
      id: 'video',
      text: `The UCSD room snapshot (${ucsd.id}) is “${ucsd.snapshotLabel}”. Its evidence note reads “${ucsd.evidenceNote}”. Geometry measured: ${yesNo(ucsd.geometryMeasured)}. Public media approved: ${yesNo(ucsd.publicMediaApproved)}. A repeated visual observation counts ${HISTORICAL_HEX_PANEL_OBSERVATION} hexagonal panels on ${nanoleaf.name}, described as a Y arrangement. That count is not a measured plan. ${monitorMain.name} and ${monitorPortrait.name} have no recorded brand or resolution. Room notes describe an illuminated tower; the catalog device is ${historicalPc.name}, a different record from ${catalog.exhibitName}.`,
    },
    {
      id: 'home',
      text: `The current-home snapshot (${home.id}) is “${home.snapshotLabel}”. Its evidence note reads “${home.evidenceNote}”. The current home and the UCSD room are not interchangeable. Historical configuration verified: ${catalog.historicalConfigurationVerified ? 'yes' : 'no'}.`,
    },
    {
      id: 'autonomous',
      text: `${autonomousClause(galaxy, environmentsFor(galaxy.id))} ${autonomousClause(lightBar, environmentsFor(lightBar.id))} A shared musical stimulus is not the same thing as one controller.`,
    },
  ];

  const unknowns: HubUnknown[] = [
    {
      id: 'room-geometry',
      topic: 'Room dimensions, desk height, and poses',
      state: ucsd.geometryMeasured ? 'Geometry is marked measured.' : 'Unknown. Geometry measured: no.',
    },
    {
      id: 'monitors',
      topic: 'Monitor models and resolutions',
      state: `Unknown. The snapshot names “${monitorMain.name}” and “${monitorPortrait.name}” only.`,
    },
    {
      id: 'led-pixel-count',
      topic: 'LED pixel count',
      state: 'Unknown. No pixel count is published.',
    },
    {
      id: 'strip-power',
      topic: 'Strip voltage and power',
      state: 'Unknown. Wiring and power instructions are omitted.',
    },
    {
      id: 'speaker-model',
      topic: 'Speaker generation',
      state: `Unresolved in the catalog name “${speakers.name}”.`,
    },
    {
      id: 'exact-skus',
      topic: 'Exact component SKUs',
      state: `${unknownSkuCount} of ${catalog.components.length} catalog components have an unknown exact SKU. Family reference pages are not installed proof.`,
    },
    {
      id: 'signal-path',
      topic: 'Audio interface, wiring, and power',
      state: `Unconfirmed. The catalog has ${catalog.signalEdges.length} signal routes and ${catalog.powerEdges.length} power routes. No pin map or power diagram is published.`,
    },
    {
      id: 'neurosky-membership',
      topic: neurosky.name,
      state: onUcsd(neurosky.id)
        ? `Listed on ${ucsd.id}.`
        : `In the device catalog as ${PRESENCE_LABEL[neurosky.presence]}, but not listed on ${ucsd.id}.`,
    },
    {
      id: 'pi-membership',
      topic: pi.name,
      state: `${onUcsd(pi.id) ? 'Listed' : 'Not listed'} on ${ucsd.id}. ${onHome(pi.id) ? 'Listed' : 'Not listed'} on ${home.id}.`,
    },
    {
      id: 'autonomous-sensing',
      topic: 'Autonomous lights',
      state: `${galaxy.name} sensing is ${galaxy.control.inputMechanism}; central command ${galaxy.control.acceptsCentralCommand ? 'accepted' : 'not accepted'}. ${lightBar.name} sensing is ${lightBar.control.inputMechanism}; central command ${lightBar.control.acceptsCentralCommand ? 'accepted' : 'not accepted'}.`,
    },
    {
      id: 'historical-video',
      topic: 'Historical video',
      state: ucsd.publicMediaApproved
        ? 'Public media is approved on the UCSD snapshot.'
        : `Not approved for public playback. ${ucsd.evidenceNote}`,
    },
    {
      id: 'panel-count',
      topic: 'Hexagonal panels',
      state: `${HISTORICAL_HEX_PANEL_OBSERVATION} is a repeated visual count for ${nanoleaf.name}, described as a Y arrangement. The catalog does not store the count, and geometry is not measured.`,
    },
    {
      id: 'historical-pc',
      topic: 'Historical tower versus current PC',
      state: catalog.historicalConfigurationVerified
        ? `${catalog.exhibitName} is marked as the verified historical configuration.`
        : `${historicalPc.name} (${historicalPc.id}) and ${catalog.exhibitName} (${catalog.exhibitRootId}) are different records. Historical configuration verified: no.`,
    },
  ];

  return {
    byline: 'Sidharth Hulyalkar',
    kicker: 'Personal sensory archive',
    title: 'Sensory Cortex',
    insight: HUB_INSIGHT,
    intro: 'Visual Cortex expands into this hub: a personal archive of how I work with light, sound, and computation.',
    metaphor: 'The name is a portfolio metaphor. It is not a claim about Sid\'s measured neural anatomy.',
    lumaLead: 'Luma is the flagship physical environment, from a UC San Diego audiovisual experiment. The record below keeps the estimate and the gaps in view.',
    homeHref: '/',
    homeLabel: 'Neural atlas',
    branches,
    luma: {
      insight: 'An estimated UC San Diego room, kept separate from the current home.',
      entryHref: '/sensory-cortex/luma',
      entryLabel: 'Enter Luma',
      entryDetail: 'Open the engineering inventory',
      paragraphs,
      ucsd,
      home,
      hexPanelCount: HISTORICAL_HEX_PANEL_OBSERVATION,
      panelTallyCaption: `${HISTORICAL_HEX_PANEL_OBSERVATION} outlines stand for a repeated count of hexagonal panels on ${nanoleaf.name}. The notes describe a Y arrangement. This row is not their position, and the room is not measured.`,
      unknownSkuCount,
      signalEdgeCount: catalog.signalEdges.length,
      powerEdgeCount: catalog.powerEdges.length,
      historicalConfigurationVerified: catalog.historicalConfigurationVerified,
      unknowns,
    },
    policyNotes: policyNotes(policy, catalog),
  };
}
