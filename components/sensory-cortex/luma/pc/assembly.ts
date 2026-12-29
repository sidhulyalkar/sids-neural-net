import { assertContractVersion } from '@/lib/sensory-cortex/contracts';
import type { SensoryCatalog } from '@/lib/sensory-cortex/contracts';
import rearRouting from './rear-routing.json';
import type { PcAssembly, PcCameraPose, PcCaseFrame, PcMaterialId, PcMeshKind, PcNode, ScaleSource, Vec3, MeshProvenance, PcView } from './types';

const MM = 0.001;

const NOTES: Record<string, string> = {
  case: 'Corsair 5000X-family envelope used as presentation scale only. Axis order is unverified. This is not an installed measurement.',
  gpu: 'RTX 3070 Ti family silhouette. Board partner, SKU, and dimensions are unknown. Not a Founders Edition model.',
  board: 'ASUS ROG Strix B450-F family board. GAMING versus GAMING II, revision, and BIOS are unknown.',
  cpu: 'Owner-reported Ryzen. The exact installed processor name is unverified.',
  ram: 'Corsair Vengeance group. Module count, capacity per module, speed, slots, and RGB are unknown.',
  ssd: 'Schematic only. Manufacturer, interface, and mount are unknown.',
  hdd: 'Schematic only. Manufacturer, interface, and mount are unknown.',
  wifi: 'TP-Link PCIe card. Model, hardware revision, and slot are unknown.',
  'rgb-cables': 'Lian Li Strimer family (generation unverified). Generation, connector count, and controller are unverified. The visible route is illustrative.',
  lucas: 'Original generic placeholder. Not a game model and not a licensed figure.',
  'front-fans': 'Three front rings from the historical observation. Fan SKU, orientation, and the current configuration are unknown.',
  psu: 'Neutral placeholder. Brand, model, and wattage are unknown.',
  cooler: 'Neutral placeholder. Model and cooling type are unknown.',
};

function vec(value?: Vec3): Vec3 {
  return value ? [value[0], value[1], value[2]] : [0, 0, 0];
}

type NodeInit = {
  meshId: string;
  catalogId: string;
  label: string;
  callout?: string | null;
  kind?: PcMeshKind;
  materialId: PcMaterialId;
  positionM?: Vec3;
  rotationRad?: Vec3;
  sizeM: Vec3;
  explodedOffsetM?: Vec3;
  placeholder?: boolean;
  schematic?: boolean;
  scaleSource?: ScaleSource;
  provenance?: MeshProvenance;
  hideInCutaway?: boolean;
  hideInRear?: boolean;
  rearOnly?: boolean;
  hoverLabel?: string | null;
  hitTarget?: boolean;
  instancePositionsM?: Vec3[];
  cableSamplesM?: Vec3[];
  cableWidthM?: number;
  cableThicknessM?: number;
  strandCount?: number;
  ribbon?: boolean;
  sleeveColor?: string;
  spin?: number;
};

function node(init: NodeInit): PcNode {
  return {
    meshId: init.meshId,
    catalogId: init.catalogId,
    label: init.label,
    callout: init.callout ?? null,
    kind: init.kind ?? 'box',
    materialId: init.materialId,
    positionM: vec(init.positionM),
    rotationRad: vec(init.rotationRad),
    sizeM: [init.sizeM[0], init.sizeM[1], init.sizeM[2]],
    explodedOffsetM: vec(init.explodedOffsetM),
    placeholder: init.placeholder ?? false,
    schematic: init.schematic ?? false,
    scaleSource: init.scaleSource ?? 'illustrative-placeholder',
    provenance: init.provenance ?? 'catalog-family',
    hideInCutaway: init.hideInCutaway ?? false,
    hideInRear: init.hideInRear ?? false,
    rearOnly: init.rearOnly ?? false,
    hoverLabel: init.hoverLabel ?? null,
    hitTarget: init.hitTarget ?? true,
    instancePositionsM: init.instancePositionsM,
    cableSamplesM: init.cableSamplesM,
    cableWidthM: init.cableWidthM,
    cableThicknessM: init.cableThicknessM,
    strandCount: init.strandCount,
    ribbon: init.ribbon ?? false,
    sleeveColor: init.sleeveColor,
    spin: init.spin,
  };
}

function add(nodes: PcNode[], present: Set<string>, init: NodeInit) {
  if (!present.has(init.catalogId)) return;
  nodes.push(node(init));
}

function polyline(points: Vec3[], segments: number): Vec3[] {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    const dz = points[i][2] - points[i - 1][2];
    const length = Math.hypot(dx, dy, dz);
    lengths.push(length);
    total += length;
  }
  const samples: Vec3[] = [];
  const count = Math.max(2, segments);
  for (let step = 0; step < count; step += 1) {
    const distance = total * (step / (count - 1));
    let walked = 0;
    let index = 0;
    while (index < lengths.length - 1 && walked + lengths[index] < distance) {
      walked += lengths[index];
      index += 1;
    }
    const span = lengths[index] || 1;
    const t = span === 0 ? 0 : (distance - walked) / span;
    const a = points[index];
    const b = points[index + 1];
    samples.push([
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ]);
  }
  return samples;
}

/**
 * Build the modular PC exhibit from a sensory-cortex.v1 catalog.
 * Poses here are presentation geometry. They are not written back to the catalog.
 */
export function buildPcAssembly(catalog: SensoryCatalog): PcAssembly {
  assertContractVersion(catalog.contractVersion);
  if (catalog.components.length === 0) {
    throw new Error('pc exhibit requires at least one catalog component');
  }

  const present = new Set(catalog.components.map((component) => component.id));
  const enclosure = catalog.components.find((component) => component.id === 'case');
  const envelope = enclosure?.manufacturerFamilyEnvelopeMm ?? null;
  const nodes: PcNode[] = [];
  let caseFrame: PcCaseFrame | null = null;

  if (enclosure && envelope) {
    const W = envelope.widthMm * MM;
    const H = envelope.heightMm * MM;
    const D = envelope.depthMm * MM;
    caseFrame = {
      widthM: W,
      heightM: H,
      depthM: D,
      bottomFaceYM: 0,
      centerXM: 0,
      centerZM: 0,
      presentationAxes: 'width-x-height-y-depth-z',
      axisOrder: 'unverified',
      provesInstallation: false,
      scaleSource: 'manufacturer-family-envelope',
      copiedToInstalledDimensions: false,
      note: NOTES.case,
    };
    pushCase(nodes, present, W, H, D);
    pushInterior(nodes, present, W, H, D);
  } else if (enclosure) {
    add(nodes, present, {
      meshId: 'case',
      catalogId: 'case',
      label: enclosure.name,
      callout: 'Case — envelope unknown',
      materialId: 'placeholder',
      positionM: [0, 0.2, 0],
      sizeM: [0.2, 0.4, 0.4],
      placeholder: true,
      scaleSource: 'illustrative-placeholder',
      provenance: 'neutral-placeholder',
    });
  }

  const known = new Set(nodes.map((entry) => entry.catalogId));
  let unknownIndex = 0;
  for (const component of catalog.components) {
    if (known.has(component.id)) continue;
    const column = unknownIndex % 4;
    const row = Math.floor(unknownIndex / 4);
    add(nodes, present, {
      meshId: component.id,
      catalogId: component.id,
      label: component.name,
      callout: `${component.name} — placeholder`,
      materialId: 'placeholder',
      positionM: [0.28 + column * 0.12, 0.06 + row * 0.1, 0],
      sizeM: [0.08, 0.05, 0.1],
      explodedOffsetM: [0.06, 0.04, 0],
      placeholder: true,
      provenance: 'neutral-placeholder',
    });
    unknownIndex += 1;
  }

  const meshIds = new Set<string>();
  for (const entry of nodes) {
    if (meshIds.has(entry.meshId)) {
      throw new Error(`duplicate pc mesh id ${entry.meshId}`);
    }
    meshIds.add(entry.meshId);
  }

  const notesByCatalogId: Record<string, string> = {};
  for (const component of catalog.components) {
    notesByCatalogId[component.id] = NOTES[component.id]
      ?? `${component.name} is not in the part library. Shown as a neutral placeholder.`;
  }

  return {
    contractVersion: 'sensory-cortex.v1',
    exhibitRootId: catalog.exhibitRootId,
    origin: 'bottom-face-center',
    units: 'meters',
    handedness: 'right',
    upAxis: 'Y',
    frontAxis: '+Z',
    caseFrame,
    nodes,
    catalogIds: catalog.components.map((component) => component.id),
    notesByCatalogId,
    presentationHostNote: 'Visual nesting inside the case is presentation only. Catalog parentId values are left unchanged.',
  };
}

function pushCase(nodes: PcNode[], present: Set<string>, W: number, H: number, D: number) {
  const panel = 0.008;
  const shell = 'manufacturer-family-envelope' as const;
  const frontZ = 0.4;
  const glassX = -0.4;

  add(nodes, present, {
    meshId: 'case-bottom',
    catalogId: 'case',
    label: 'Case shell',
    materialId: 'shell',
    positionM: [0, panel / 2, 0],
    sizeM: [W, panel, D],
    scaleSource: shell,
    hitTarget: true,
  });
  add(nodes, present, {
    meshId: 'case-top',
    catalogId: 'case',
    label: 'Top cover',
    materialId: 'shell',
    positionM: [0, H - panel / 2, -0.006],
    sizeM: [W - 0.006, panel, D - 0.028],
    explodedOffsetM: [0, 0.34, 0],
    scaleSource: shell,
  });
  add(nodes, present, {
    meshId: 'case-top-mesh',
    catalogId: 'case',
    label: 'Top vent',
    materialId: 'mesh',
    positionM: [0, H - 0.001, -0.04],
    sizeM: [W * 0.62, 0.003, D * 0.42],
    explodedOffsetM: [0, 0.34, 0],
    scaleSource: shell,
    hitTarget: false,
  });
  add(nodes, present, {
    meshId: 'case-right',
    catalogId: 'case',
    label: 'Right panel',
    materialId: 'shell',
    positionM: [W / 2 - panel / 2, H / 2, 0],
    sizeM: [panel, H - 0.016, D - 0.02],
    explodedOffsetM: [0.52, 0, 0],
    scaleSource: shell,
    hideInRear: true,
  });
  add(nodes, present, {
    meshId: 'case-tray',
    catalogId: 'case',
    label: 'Motherboard tray',
    materialId: 'tray',
    positionM: [W / 2 - 0.024, H * 0.56, -0.01],
    sizeM: [0.004, H * 0.62, D * 0.5],
    scaleSource: shell,
    hitTarget: false,
    hideInRear: true,
  });
  add(nodes, present, {
    meshId: 'case-rear',
    catalogId: 'case',
    label: 'Rear panel',
    materialId: 'shell',
    positionM: [0, H / 2, -D / 2 + panel / 2],
    sizeM: [W - 0.012, H - 0.02, panel],
    explodedOffsetM: [0, 0, -0.34],
    scaleSource: shell,
  });
  add(nodes, present, {
    meshId: 'case-rear-vent',
    catalogId: 'case',
    label: 'Rear opening',
    materialId: 'front',
    positionM: [0.01, H * 0.62, -D / 2 + panel + 0.001],
    sizeM: [0.09, 0.11, 0.004],
    explodedOffsetM: [0, 0, -0.34],
    scaleSource: shell,
    hitTarget: false,
  });
  add(nodes, present, {
    meshId: 'case-shroud',
    catalogId: 'case',
    label: 'PSU shroud',
    materialId: 'shroud',
    positionM: [0.008, 0.148, 0.03],
    sizeM: [W - 0.05, 0.01, D * 0.58],
    explodedOffsetM: [0, -0.2, 0.08],
    scaleSource: shell,
  });

  const lip = 0.014;
  const lips: Array<[string, Vec3, Vec3]> = [
    ['case-front-lip-left', [-W / 2 + lip / 2, H / 2, D / 2 - lip / 2], [lip, H, lip]],
    ['case-front-lip-right', [W / 2 - lip / 2, H / 2, D / 2 - lip / 2], [lip, H, lip]],
    ['case-front-lip-top', [0, H - lip / 2, D / 2 - lip / 2], [W, lip, lip]],
    ['case-front-lip-bottom', [0, lip / 2, D / 2 - lip / 2], [W, lip, lip]],
  ];
  for (const [meshId, positionM, sizeM] of lips) {
    add(nodes, present, {
      meshId,
      catalogId: 'case',
      label: 'Front frame',
      materialId: 'shell-edge',
      positionM,
      sizeM,
      explodedOffsetM: [0, 0, frontZ],
      scaleSource: shell,
    });
  }

  add(nodes, present, {
    meshId: 'case-front-plate',
    catalogId: 'case',
    label: 'Front intake',
    materialId: 'front',
    positionM: [0, H * 0.52, D / 2 - 0.03],
    sizeM: [W - 0.036, H - 0.05, 0.006],
    explodedOffsetM: [0, 0, frontZ],
    scaleSource: shell,
    hitTarget: false,
  });

  add(nodes, present, {
    meshId: 'case-glass',
    catalogId: 'case',
    label: 'Tempered glass',
    materialId: 'glass',
    positionM: [-W / 2 + 0.006, H / 2, 0],
    sizeM: [0.005, H - 0.046, D - 0.06],
    explodedOffsetM: [glassX, 0, 0],
    scaleSource: shell,
    hideInCutaway: true,
    hideInRear: true,
    hitTarget: false,
  });

  const glassXPos = -W / 2 + 0.006;
  const glassCenterY = H / 2;
  const glassHeight = H - 0.046;
  const glassDepth = D - 0.06;
  const gaskets: Array<[string, Vec3, Vec3]> = [
    ['case-gasket-top', [glassXPos, glassCenterY + glassHeight / 2 - 0.006, 0], [0.009, 0.012, glassDepth]],
    ['case-gasket-bottom', [glassXPos, glassCenterY - glassHeight / 2 + 0.006, 0], [0.009, 0.012, glassDepth]],
    ['case-gasket-front', [glassXPos, glassCenterY, glassDepth / 2 - 0.006], [0.009, glassHeight - 0.02, 0.012]],
    ['case-gasket-rear', [glassXPos, glassCenterY, -glassDepth / 2 + 0.006], [0.009, glassHeight - 0.02, 0.012]],
  ];
  for (const [meshId, positionM, sizeM] of gaskets) {
    add(nodes, present, {
      meshId,
      catalogId: 'case',
      label: 'Glass gasket',
      materialId: 'gasket',
      positionM,
      sizeM,
      explodedOffsetM: [glassX, 0, 0],
      scaleSource: shell,
      hideInCutaway: true,
      hitTarget: false,
    });
  }

  const footY = -0.008;
  const footInsetX = W / 2 - 0.028;
  const footInsetZ = D / 2 - 0.05;
  add(nodes, present, {
    meshId: 'case-feet',
    catalogId: 'case',
    label: 'Feet',
    kind: 'box-instances',
    materialId: 'foot',
    sizeM: [0.032, 0.016, 0.046],
    scaleSource: shell,
    hitTarget: false,
    instancePositionsM: [
      [-footInsetX, footY, footInsetZ],
      [footInsetX, footY, footInsetZ],
      [-footInsetX, footY, -footInsetZ],
      [footInsetX, footY, -footInsetZ],
    ],
  });

  add(nodes, present, {
    meshId: 'case-power',
    catalogId: 'case',
    label: 'Top control',
    kind: 'disc',
    materialId: 'front',
    positionM: [0, H + 0.001, D / 2 - 0.05],
    rotationRad: [-Math.PI / 2, 0, 0],
    sizeM: [0.016, 0.016, 0.004],
    explodedOffsetM: [0, 0.34, 0],
    scaleSource: shell,
    hitTarget: false,
  });
}

function pushRearRouting(nodes: PcNode[], present: Set<string>, W: number, H: number, D: number) {
  add(nodes, present, {
    meshId: 'rear-tray-face',
    catalogId: 'case',
    label: 'Motherboard tray',
    materialId: 'tray',
    positionM: [W / 2 - 0.018, H / 2, 0],
    sizeM: [0.004, H - 0.036, D - 0.036],
    scaleSource: 'manufacturer-family-envelope',
    rearOnly: true,
    hitTarget: false,
  });
  for (const bundle of rearRouting.bundles) {
    if (bundle.kind === 'cable' && bundle.points) {
      add(nodes, present, {
        meshId: bundle.id,
        catalogId: bundle.catalogId,
        label: bundle.label,
        callout: bundle.label,
        hoverLabel: bundle.label,
        kind: 'cable',
        materialId: 'front',
        sizeM: [bundle.widthM ?? 0.012, 0.08, 0.12],
        cableWidthM: bundle.widthM,
        cableThicknessM: bundle.thicknessM,
        strandCount: 1,
        ribbon: false,
        sleeveColor: bundle.sleeveColor,
        cableSamplesM: polyline(bundle.points as Vec3[], 36),
        rearOnly: true,
      });
      continue;
    }
    add(nodes, present, {
      meshId: bundle.id,
      catalogId: bundle.catalogId,
      label: bundle.label,
      callout: bundle.hitTarget === false ? null : bundle.label,
      hoverLabel: bundle.hitTarget === false ? null : bundle.label,
      kind: (bundle.kind as PcMeshKind | undefined) ?? 'box',
      materialId: (bundle.materialId as PcMaterialId | undefined) ?? 'tray',
      positionM: bundle.positionM as Vec3,
      rotationRad: (bundle.rotationRad as Vec3 | undefined) ?? [0, 0, 0],
      sizeM: bundle.sizeM as Vec3,
      rearOnly: true,
      hitTarget: bundle.hitTarget !== false,
    });
  }
}

function pushInterior(nodes: PcNode[], present: Set<string>, W: number, H: number, D: number) {
  const boardX = W / 2 - 0.042;
  const boardY = H * 0.56;
  const boardZ = -D * 0.02;
  const boardSize: Vec3 = [0.006, Math.min(0.3, H * 0.6), Math.min(0.23, D * 0.46)];

  add(nodes, present, {
    meshId: 'board',
    catalogId: 'board',
    label: 'Motherboard',
    callout: 'B450-F family',
    materialId: 'pcb',
    positionM: [boardX, boardY, boardZ],
    sizeM: boardSize,
    explodedOffsetM: [0.7, 0.02, 0],
    scaleSource: 'illustrative-form-factor',
  });
  add(nodes, present, {
    meshId: 'board-io',
    catalogId: 'board',
    label: 'Rear I/O area',
    materialId: 'tray',
    positionM: [boardX - 0.006, boardY + boardSize[1] * 0.28, boardZ - boardSize[2] * 0.42],
    sizeM: [0.01, 0.04, 0.012],
    explodedOffsetM: [0.7, 0.02, 0],
    scaleSource: 'illustrative-placeholder',
    hitTarget: false,
  });

  const cpuPosition: Vec3 = [boardX - 0.006, boardY + 0.02, boardZ - 0.02];
  add(nodes, present, {
    meshId: 'cpu',
    catalogId: 'cpu',
    label: 'CPU',
    callout: 'Ryzen — name unverified',
    materialId: 'ihs',
    positionM: cpuPosition,
    sizeM: [0.005, 0.036, 0.036],
    explodedOffsetM: [0.86, 0.02, 0],
    scaleSource: 'illustrative-placeholder',
  });
  add(nodes, present, {
    meshId: 'cooler',
    catalogId: 'cooler',
    label: 'CPU cooler',
    callout: 'Cooler — model unknown',
    materialId: 'placeholder',
    positionM: [cpuPosition[0] - 0.012, cpuPosition[1], cpuPosition[2]],
    sizeM: [0.012, 0.058, 0.058],
    explodedOffsetM: [0.7, 0.28, 0],
    placeholder: true,
    provenance: 'neutral-placeholder',
  });
  for (let fin = 0; fin < 4; fin += 1) {
    add(nodes, present, {
      meshId: `cooler-fin-${fin + 1}`,
      catalogId: 'cooler',
      label: 'Cooler fins',
      materialId: 'cooler',
      positionM: [cpuPosition[0] - 0.026 - fin * 0.008, cpuPosition[1], cpuPosition[2]],
      sizeM: [0.003, 0.052, 0.052],
      explodedOffsetM: [0.7, 0.28, 0],
      placeholder: true,
      provenance: 'neutral-placeholder',
      hitTarget: false,
    });
  }

  add(nodes, present, {
    meshId: 'ram',
    catalogId: 'ram',
    label: 'Memory group',
    callout: 'Vengeance — population unverified',
    materialId: 'memory',
    positionM: [boardX - 0.012, boardY + 0.07, boardZ + 0.06],
    sizeM: [0.016, 0.034, 0.1],
    explodedOffsetM: [0.7, 0.02, 0.2],
    scaleSource: 'illustrative-placeholder',
  });

  add(nodes, present, {
    meshId: 'gpu',
    catalogId: 'gpu',
    label: 'GPU',
    callout: 'RTX 3070 Ti family',
    materialId: 'gpu-shroud',
    positionM: [0.012, 0.185, 0.02],
    sizeM: [Math.min(0.13, W * 0.55), 0.04, Math.min(0.26, D * 0.52)],
    explodedOffsetM: [0, -0.08, 0.44],
    scaleSource: 'illustrative-placeholder',
  });
  add(nodes, present, {
    meshId: 'gpu-accent',
    catalogId: 'gpu',
    label: 'GPU edge',
    materialId: 'gpu-accent',
    positionM: [0.012, 0.207, 0.02],
    sizeM: [Math.min(0.11, W * 0.48), 0.004, Math.min(0.22, D * 0.44)],
    explodedOffsetM: [0, -0.08, 0.44],
    hitTarget: false,
    scaleSource: 'illustrative-placeholder',
  });

  add(nodes, present, {
    meshId: 'wifi',
    catalogId: 'wifi',
    label: 'Wi-Fi card',
    callout: 'TP-Link — model unknown',
    materialId: 'wifi',
    positionM: [boardX - 0.01, boardY + 0.09, boardZ - boardSize[2] * 0.28],
    sizeM: [0.01, 0.016, 0.06],
    explodedOffsetM: [0.7, 0.02, -0.2],
    scaleSource: 'illustrative-placeholder',
  });

  add(nodes, present, {
    meshId: 'psu',
    catalogId: 'psu',
    label: 'Power supply',
    callout: 'PSU — unknown',
    materialId: 'placeholder',
    positionM: [0.02, 0.07, -D * 0.22],
    sizeM: [0.14, 0.078, 0.15],
    explodedOffsetM: [0.02, -0.36, -0.04],
    placeholder: true,
    provenance: 'neutral-placeholder',
  });

  add(nodes, present, {
    meshId: 'ssd',
    catalogId: 'ssd',
    label: 'SSD schematic',
    callout: 'SSD — mount unknown',
    materialId: 'schematic',
    positionM: [-0.06, 0.25, -0.14],
    sizeM: [0.004, 0.07, 0.09],
    explodedOffsetM: [-0.64, 0.06, -0.16],
    schematic: true,
    placeholder: true,
    provenance: 'neutral-placeholder',
    scaleSource: 'schematic',
  });
  add(nodes, present, {
    meshId: 'hdd',
    catalogId: 'hdd',
    label: 'HDD schematic',
    callout: 'HDD — mount unknown',
    materialId: 'schematic',
    positionM: [0.02, 0.24, -D * 0.3],
    sizeM: [0.09, 0.055, 0.004],
    explodedOffsetM: [-0.64, 0.06, 0.18],
    schematic: true,
    placeholder: true,
    provenance: 'neutral-placeholder',
    scaleSource: 'schematic',
  });

  const cableOffset: Vec3 = [0.28, 0.62, -0.06];
  add(nodes, present, {
    meshId: 'rgb-cables-board',
    catalogId: 'rgb-cables',
    label: '24-pin motherboard cable',
    callout: 'Lian Li Strimer family (generation unverified)',
    hoverLabel: '24-pin motherboard cable',
    kind: 'cable',
    materialId: 'cable',
    sizeM: [0.028, 0.3, 0.22],
    explodedOffsetM: cableOffset,
    cableWidthM: 0.04,
    cableThicknessM: 0.0032,
    strandCount: 24,
    ribbon: true,
    hideInRear: true,
    cableSamplesM: polyline([
      [0.072, 0.338, 0.158],
      [0.062, 0.356, 0.14],
      [0.052, 0.362, 0.112],
      [0.048, 0.344, 0.084],
      [0.05, 0.32, 0.072],
      [0.056, 0.302, 0.09],
      [0.062, 0.292, 0.108],
    ], 48),
  });
  add(nodes, present, {
    meshId: 'rgb-cables-gpu',
    catalogId: 'rgb-cables',
    label: 'GPU power cable',
    callout: 'GPU power cable — connector unverified',
    hoverLabel: 'GPU power cable',
    kind: 'cable',
    materialId: 'cable',
    sizeM: [0.024, 0.1, 0.2],
    explodedOffsetM: cableOffset,
    cableWidthM: 0.022,
    cableThicknessM: 0.003,
    strandCount: 10,
    ribbon: true,
    hideInRear: true,
    cableSamplesM: polyline([
      [-0.004, 0.144, 0.152],
      [-0.014, 0.164, 0.158],
      [-0.018, 0.186, 0.136],
      [-0.012, 0.206, 0.104],
      [0.0, 0.218, 0.072],
      [0.014, 0.216, 0.042],
    ], 36),
  });
  pushRearRouting(nodes, present, W, H, D);

  const fanYs = [0.28, 0.5, 0.72].map((t) => 0.02 + t * (H - 0.06));
  const fanColors: PcMaterialId[] = ['fan-ring-cyan', 'fan-ring-violet', 'fan-ring-rose'];
  fanYs.forEach((y, index) => {
    add(nodes, present, {
      meshId: `front-fans-ring-${index + 1}`,
      catalogId: 'front-fans',
      label: `Front fan ring ${index + 1}`,
      kind: 'fan-ring',
      materialId: fanColors[index],
      positionM: [0, y, D / 2 - 0.014],
      sizeM: [0.096, 0.096, 0.012],
      explodedOffsetM: [0, 0, 0.4],
      scaleSource: 'illustrative-placeholder',
    });
    add(nodes, present, {
      meshId: `front-fans-blades-${index + 1}`,
      catalogId: 'front-fans',
      label: `Front fan blades ${index + 1}`,
      kind: 'fan-blades',
      materialId: 'fan-blade',
      positionM: [0, y, D / 2 - 0.02],
      sizeM: [0.078, 0.078, 0.008],
      explodedOffsetM: [0, 0, 0.4],
      hitTarget: false,
      spin: 1.1 + index * 0.35,
    });
  });

  const figureX = -0.02;
  const figureZ = D * 0.18;
  const standY = 0.158;
  add(nodes, present, {
    meshId: 'lucas-plinth',
    catalogId: 'lucas',
    label: 'Lucas placeholder',
    callout: 'Lucas — original placeholder',
    materialId: 'keepsake-plinth',
    positionM: [figureX, standY, figureZ],
    sizeM: [0.046, 0.01, 0.046],
    explodedOffsetM: [-0.22, 0.42, 0.22],
    placeholder: true,
    provenance: 'original-procedural',
    scaleSource: 'original-placeholder',
  });
  add(nodes, present, {
    meshId: 'lucas-body',
    catalogId: 'lucas',
    label: 'Lucas body',
    kind: 'sphere',
    materialId: 'keepsake',
    positionM: [figureX, standY + 0.055, figureZ],
    sizeM: [0.036, 0.056, 0.026],
    explodedOffsetM: [-0.22, 0.42, 0.22],
    placeholder: true,
    provenance: 'original-procedural',
    scaleSource: 'original-placeholder',
    hitTarget: false,
  });
  add(nodes, present, {
    meshId: 'lucas-head',
    catalogId: 'lucas',
    label: 'Lucas head',
    kind: 'sphere',
    materialId: 'keepsake',
    positionM: [figureX, standY + 0.1, figureZ],
    sizeM: [0.03, 0.03, 0.03],
    explodedOffsetM: [-0.22, 0.42, 0.22],
    placeholder: true,
    provenance: 'original-procedural',
    scaleSource: 'original-placeholder',
    hitTarget: false,
  });
}

export function writePositionForView(entry: PcNode, view: PcView, out: Vec3): Vec3 {
  out[0] = entry.positionM[0];
  out[1] = entry.positionM[1];
  out[2] = entry.positionM[2];
  if (view === 'exploded') {
    out[0] += entry.explodedOffsetM[0];
    out[1] += entry.explodedOffsetM[1];
    out[2] += entry.explodedOffsetM[2];
  }
  return out;
}

export function positionForView(entry: PcNode, view: PcView): Vec3 {
  return writePositionForView(entry, view, [0, 0, 0]);
}

export function visibleInView(entry: PcNode, view: PcView): boolean {
  if (entry.rearOnly && view !== 'rear') return false;
  if (view === 'cutaway' && entry.hideInCutaway) return false;
  if (view === 'rear' && entry.hideInRear) return false;
  return true;
}

export function selectionFromMesh(assembly: PcAssembly, meshId: string): { catalogId: string; meshId: string } | null {
  const entry = assembly.nodes.find((candidate) => candidate.meshId === meshId);
  if (!entry) return null;
  return { catalogId: entry.catalogId, meshId: entry.meshId };
}

function expandBounds(min: Vec3, max: Vec3, center: Vec3, size: Vec3) {
  min[0] = Math.min(min[0], center[0] - size[0] / 2);
  min[1] = Math.min(min[1], center[1] - size[1] / 2);
  min[2] = Math.min(min[2], center[2] - size[2] / 2);
  max[0] = Math.max(max[0], center[0] + size[0] / 2);
  max[1] = Math.max(max[1], center[1] + size[1] / 2);
  max[2] = Math.max(max[2], center[2] + size[2] / 2);
}

export function componentBounds(assembly: PcAssembly, catalogId: string, view: PcView): { center: Vec3; size: Vec3 } | null {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  let found = false;
  for (const entry of assembly.nodes) {
    if (entry.catalogId !== catalogId || !visibleInView(entry, view)) continue;
    found = true;
    contribute(entry, view, min, max);
  }
  if (!found) return null;
  return {
    center: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
    size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
  };
}

function contribute(entry: PcNode, view: PcView, min: Vec3, max: Vec3) {
  const origin = positionForView(entry, view);
  if (entry.kind === 'box-instances' && entry.instancePositionsM) {
    for (const center of entry.instancePositionsM) {
      expandBounds(min, max, [
        center[0] + origin[0],
        center[1] + origin[1],
        center[2] + origin[2],
      ], entry.sizeM);
    }
    return;
  }
  if (entry.kind === 'cable' && entry.cableSamplesM) {
    const pad = entry.cableWidthM ?? 0.02;
    for (const sample of entry.cableSamplesM) {
      expandBounds(min, max, [
        sample[0] + origin[0],
        sample[1] + origin[1],
        sample[2] + origin[2],
      ], [pad, pad, pad]);
    }
    return;
  }
  expandBounds(min, max, origin, entry.sizeM);
}

export function boundsForView(assembly: PcAssembly, view: PcView): { min: Vec3; max: Vec3; center: Vec3; radius: number } {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const entry of assembly.nodes) {
    if (!visibleInView(entry, view)) continue;
    if (view === 'rear' && entry.meshId !== 'rear-tray-face') continue;
    contribute(entry, view, min, max);
  }
  if (!Number.isFinite(min[0])) {
    return { min: [-0.2, 0, -0.2], max: [0.2, 0.4, 0.2], center: [0, 0.2, 0], radius: 0.4 };
  }
  const center: Vec3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const radius = Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2;
  return { min, max, center, radius };
}

const VIEW_DIRECTION: Record<PcView, Vec3> = {
  exterior: [-0.9, 0.34, 0.7],
  cutaway: [-1.02, 0.28, 0.38],
  exploded: [0.78, 0.4, 0.86],
  rear: [1, 0.18, 0.02],
};

/** Narrow canvases look more front-on so the exploded spread fits without shrinking the parts. */
const PORTRAIT_EXPLODED_DIRECTION: Vec3 = [0.06, 0.28, 1];

function paddedFocusSize(size: Vec3): Vec3 {
  return [
    Math.max(0.34, size[0] + 0.22),
    Math.max(0.28, size[1] + 0.2),
    Math.max(0.34, size[2] + 0.22),
  ];
}

function normalize(value: Vec3): Vec3 {
  const length = Math.hypot(value[0], value[1], value[2]) || 1;
  return [value[0] / length, value[1] / length, value[2] / length];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/** Distance that fits an axis-aligned box into the vertical and horizontal field of view. */
export function fitDistance(center: Vec3, size: Vec3, direction: Vec3, fovDeg: number, aspect: number, margin: number): number {
  const forward = normalize([-direction[0], -direction[1], -direction[2]]);
  let worldUp: Vec3 = [0, 1, 0];
  let right = cross(forward, worldUp);
  if (Math.hypot(right[0], right[1], right[2]) < 1e-4) {
    worldUp = [0, 0, 1];
    right = cross(forward, worldUp);
  }
  right = normalize(right);
  const camUp = normalize(cross(right, forward));
  let halfW = 0.001;
  let halfH = 0.001;
  for (const sx of [-0.5, 0.5]) {
    for (const sy of [-0.5, 0.5]) {
      for (const sz of [-0.5, 0.5]) {
        const point: Vec3 = [sx * size[0], sy * size[1], sz * size[2]];
        halfW = Math.max(halfW, Math.abs(dot(point, right)));
        halfH = Math.max(halfH, Math.abs(dot(point, camUp)));
      }
    }
  }
  void center;
  const vertical = (fovDeg * Math.PI) / 180;
  const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * Math.max(0.4, aspect));
  const distance = Math.max(halfH / Math.tan(vertical / 2), halfW / Math.tan(horizontal / 2)) * margin;
  return Math.max(distance, 0.45);
}

/**
 * Fit the camera to the view bounds, or to a selected part.
 * Directions are exhibit framing, not measured room cameras.
 */
export function cameraForView(
  assembly: PcAssembly,
  view: PcView,
  options?: { aspect?: number; focus?: { center: Vec3; size: Vec3 } | null },
): PcCameraPose {
  const bounds = boundsForView(assembly, view);
  const size: Vec3 = [
    Math.max(0.04, bounds.max[0] - bounds.min[0]),
    Math.max(0.04, bounds.max[1] - bounds.min[1]),
    Math.max(0.04, bounds.max[2] - bounds.min[2]),
  ];
  const focus = options?.focus ?? null;
  const aspect = options?.aspect ?? 1.55;
  const portrait = aspect < 0.95;
  const box = focus ? paddedFocusSize(focus.size) : size;
  const target: Vec3 = focus
    ? [
        focus.center[0],
        focus.center[1] - (portrait ? Math.max(0.08, box[1] * 0.42) : 0),
        focus.center[2],
      ]
    : bounds.center;
  const direction = portrait && view === 'exploded' && !focus
    ? PORTRAIT_EXPLODED_DIRECTION
    : VIEW_DIRECTION[view];
  const fov = view === 'cutaway' || view === 'rear' ? 32 : 30;
  const margin = focus
    ? (portrait ? 1.48 : 1.55)
    : view === 'exploded'
      ? (portrait ? 1.12 : 1.16)
      : view === 'rear'
        ? (portrait ? 1.5 : 1.52)
        : view === 'cutaway'
          ? (portrait ? 1.34 : 1.28)
          : (portrait ? 1.5 : 1.26);
  const distance = fitDistance(target, box, direction, fov, aspect, margin);
  const unit = normalize(direction);
  return {
    position: [
      target[0] + unit[0] * distance,
      target[1] + unit[1] * distance,
      target[2] + unit[2] * distance,
    ],
    target: [target[0], target[1], target[2]],
    fov,
  };
}
