import {
  AUTONOMOUS_DEVICE_IDS,
  FORBIDDEN_PUBLIC_KEYS,
  PRIVATE_SOURCE_MEDIA_TOKEN,
} from './constants';

export type ContractIssue = {
  path: (string | number)[];
  message: string;
};

export type SeedGraphInput = {
  environments: {
    id: string;
    devices: string[];
    geometryMeasured: boolean;
    publicMediaApproved: boolean;
  }[];
  pc: {
    id: string;
    historicalConfigurationVerified: boolean;
    parts: {
      id: string;
      parentId: string;
      exactSku: string | null;
      status: string;
      referenceUrls: string[];
      notes: string;
    }[];
  };
  devices: { id: string; control: string }[];
};

const AUTONOMOUS = new Set<string>(AUTONOMOUS_DEVICE_IDS);

function duplicateIds(ids: string[], label: string, path: (string | number)[]): ContractIssue[] {
  const seen = new Set<string>();
  const issues: ContractIssue[] = [];
  ids.forEach((id, index) => {
    if (seen.has(id)) {
      issues.push({ path: [...path, index, 'id'], message: `duplicate ${label} id ${id}` });
    }
    seen.add(id);
  });
  return issues;
}

export function seedGraphIssues(seed: SeedGraphInput): ContractIssue[] {
  const issues: ContractIssue[] = [];
  issues.push(...duplicateIds(seed.environments.map((environment) => environment.id), 'environment', ['environments']));
  issues.push(...duplicateIds(seed.devices.map((device) => device.id), 'device', ['devices']));
  issues.push(...duplicateIds(seed.pc.parts.map((part) => part.id), 'part', ['pc', 'parts']));

  const deviceIds = new Set(seed.devices.map((device) => device.id));
  const partIds = new Set(seed.pc.parts.map((part) => part.id));
  for (const partId of partIds) {
    if (deviceIds.has(partId)) {
      issues.push({
        path: ['pc', 'parts'],
        message: `part id ${partId} collides with a device id`,
      });
    }
  }
  if (!deviceIds.has(seed.pc.id)) {
    issues.push({ path: ['pc', 'id'], message: `pc id ${seed.pc.id} is missing from devices` });
  }

  if (seed.pc.historicalConfigurationVerified) {
    issues.push({
      path: ['pc', 'historicalConfigurationVerified'],
      message: 'seed v1 cannot mark the historical configuration verified',
    });
  }

  seed.environments.forEach((environment, index) => {
    if (environment.geometryMeasured) {
      issues.push({
        path: ['environments', index, 'geometryMeasured'],
        message: 'seed v1 cannot claim measured geometry',
      });
    }
    if (environment.publicMediaApproved) {
      issues.push({
        path: ['environments', index, 'publicMediaApproved'],
        message: 'seed v1 cannot approve public media',
      });
    }
    environment.devices.forEach((deviceId, deviceIndex) => {
      if (!deviceIds.has(deviceId)) {
        issues.push({
          path: ['environments', index, 'devices', deviceIndex],
          message: `dangling device reference ${deviceId}`,
        });
      }
    });
  });

  const partsById = new Map(seed.pc.parts.map((part) => [part.id, part]));
  seed.pc.parts.forEach((part, index) => {
    if (part.exactSku !== null && part.exactSku.trim() === '') {
      issues.push({ path: ['pc', 'parts', index, 'exactSku'], message: 'exact SKU cannot be blank' });
    }
    if (part.status === 'unknown' && part.exactSku !== null) {
      issues.push({
        path: ['pc', 'parts', index, 'exactSku'],
        message: 'unknown status cannot assert an exact SKU',
      });
    }
    if (part.exactSku !== null && part.status !== 'verified-installation') {
      issues.push({
        path: ['pc', 'parts', index, 'exactSku'],
        message: 'exact SKU requires verified-installation',
      });
    }
    if (part.status === 'verified-installation' && part.referenceUrls.length === 0 && part.notes.trim() === '') {
      issues.push({
        path: ['pc', 'parts', index, 'status'],
        message: 'verified-installation requires a note or reference URL',
      });
    }
    if (part.parentId === part.id) {
      issues.push({ path: ['pc', 'parts', index, 'parentId'], message: 'containment cycle' });
    } else if (part.parentId !== seed.pc.id && !partIds.has(part.parentId)) {
      issues.push({
        path: ['pc', 'parts', index, 'parentId'],
        message: `dangling parent ${part.parentId}`,
      });
    } else {
      const seen = new Set<string>([part.id]);
      let cursor = part.parentId;
      while (cursor !== seed.pc.id) {
        if (seen.has(cursor)) {
          issues.push({ path: ['pc', 'parts', index, 'parentId'], message: 'containment cycle' });
          break;
        }
        seen.add(cursor);
        const parent = partsById.get(cursor);
        if (!parent) break;
        cursor = parent.parentId;
      }
    }
  });

  for (const autonomousId of AUTONOMOUS_DEVICE_IDS) {
    const device = seed.devices.find((candidate) => candidate.id === autonomousId);
    if (!device || device.control !== 'autonomous-native') {
      issues.push({
        path: ['devices'],
        message: `${autonomousId} must be present and autonomous-native`,
      });
    }
  }

  return issues;
}

export type CatalogGraphInput = {
  exhibitRootId: string;
  components: {
    id: string;
    parentId: string;
    exactSku: { value: string | null; status: string; evidenceIds: string[] };
    references: { documentKind: string; provesInstallation: boolean }[];
  }[];
  devices: { id: string; control: { mode: string } }[];
  signalEdges: { id: string; toDeviceId: string }[];
  powerEdges: {
    id: string;
    voltageVolts: number | null;
    currentAmps: number | null;
    certainty: string;
    evidenceIds: string[];
  }[];
};

export function catalogGraphIssues(catalog: CatalogGraphInput): ContractIssue[] {
  const issues: ContractIssue[] = [];
  issues.push(...duplicateIds(catalog.components.map((component) => component.id), 'component', ['components']));
  const componentIds = new Set(catalog.components.map((component) => component.id));
  const componentsById = new Map(catalog.components.map((component) => [component.id, component]));

  catalog.components.forEach((component, index) => {
    if (component.exactSku.value !== null && component.exactSku.status !== 'verified-installation') {
      issues.push({
        path: ['components', index, 'exactSku'],
        message: 'exact SKU requires verified-installation',
      });
    }
    if (component.exactSku.status === 'unknown' && component.exactSku.value !== null) {
      issues.push({
        path: ['components', index, 'exactSku'],
        message: 'unknown status cannot assert an exact SKU',
      });
    }
    if (component.exactSku.status === 'verified-installation' && component.exactSku.evidenceIds.length === 0) {
      issues.push({
        path: ['components', index, 'exactSku'],
        message: 'verified-installation requires evidence ids',
      });
    }
    for (const reference of component.references) {
      if (reference.documentKind === 'verified-installed-manual' && component.exactSku.status !== 'verified-installation') {
        issues.push({
          path: ['components', index, 'references'],
          message: 'a verified installed manual requires a verified-installation SKU fact',
        });
      }
      if (reference.provesInstallation && reference.documentKind !== 'verified-installed-manual') {
        issues.push({
          path: ['components', index, 'references'],
          message: 'family and character references do not prove installation',
        });
      }
    }
    if (component.parentId !== catalog.exhibitRootId && !componentIds.has(component.parentId)) {
      issues.push({
        path: ['components', index, 'parentId'],
        message: `dangling parent ${component.parentId}`,
      });
    }
    const seen = new Set<string>([component.id]);
    let cursor = component.parentId;
    while (cursor !== catalog.exhibitRootId) {
      if (seen.has(cursor)) {
        issues.push({ path: ['components', index, 'parentId'], message: 'containment cycle' });
        break;
      }
      seen.add(cursor);
      const parent = componentsById.get(cursor);
      if (!parent) break;
      cursor = parent.parentId;
    }
  });

  const autonomous = new Set(
    catalog.devices.filter((device) => device.control.mode === 'autonomous-native').map((device) => device.id),
  );
  for (const required of AUTONOMOUS) {
    if (!autonomous.has(required)) {
      issues.push({
        path: ['devices'],
        message: `${required} must be present and autonomous-native`,
      });
    }
  }
  catalog.signalEdges.forEach((edge, index) => {
    if (autonomous.has(edge.toDeviceId)) {
      issues.push({
        path: ['signalEdges', index],
        message: `signal edge ${edge.id} targets autonomous device ${edge.toDeviceId}`,
      });
    }
  });
  catalog.powerEdges.forEach((edge, index) => {
    const hasMagnitude = edge.voltageVolts !== null || edge.currentAmps !== null;
    if (edge.certainty === 'unknown' && hasMagnitude) {
      issues.push({
        path: ['powerEdges', index],
        message: 'unknown power edges cannot assert voltage or current',
      });
    }
    if (hasMagnitude && edge.evidenceIds.length === 0) {
      issues.push({
        path: ['powerEdges', index],
        message: 'asserted electrical magnitudes require evidence ids',
      });
    }
  });
  return issues;
}

const FORBIDDEN = new Set<string>(FORBIDDEN_PUBLIC_KEYS);

export function publicDocumentIssues(value: unknown, path = '$'): string[] {
  const issues: string[] = [];
  walkPublic(value, path, issues);
  return issues;
}

function walkPublic(value: unknown, path: string, issues: string[]): void {
  if (typeof value === 'string') {
    if (value.includes(PRIVATE_SOURCE_MEDIA_TOKEN)) {
      issues.push(`${path}: private source media id`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => walkPublic(item, `${path}[${index}]`, issues));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (FORBIDDEN.has(key.toLowerCase())) {
        issues.push(`${path}.${key}: forbidden public field`);
      }
      walkPublic(child, `${path}.${key}`, issues);
    }
  }
}
