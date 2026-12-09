import { CASE_FAMILY_ENVELOPE_MM } from './constants';
import type { ControlMode, EvidenceStatus, SensoryCatalog, SensorySeed } from './schema';
import { SensoryCatalogSchema } from './schema';

function referenceKind(partId: string, url: string): 'manufacturer-family-reference' | 'character-reference' {
  const host = new URL(url).hostname;
  if (partId === 'lucas' || host === 'www.smashbros.com' || host.endsWith('.smashbros.com')) {
    return 'character-reference';
  }
  return 'manufacturer-family-reference';
}

function isCaseFamilyUrl(url: string): boolean {
  const host = new URL(url).hostname;
  const path = url.toLowerCase();
  return host.endsWith('corsair.com') && (path.includes('cc-9011213-ww') || path.includes('5000x'));
}

function sourceKindForStatus(status: string): 'owner-statement' | 'historical-video' | 'none' {
  if (status === 'historical-observed') return 'historical-video';
  if (status === 'unknown') return 'none';
  return 'owner-statement';
}

function capability(mode: ControlMode, verificationStatus: EvidenceStatus) {
  const programmable = mode === 'direct-programmable-historical';
  return {
    mode,
    programmaticControl: programmable,
    acceptsCentralCommand: programmable,
    physicalIo: 'disabled' as const,
    inputMechanism: mode === 'passive' ? 'none' as const : 'unknown' as const,
    verificationStatus,
  };
}

/**
 * Map a validated seed into the shared catalog.
 * Installed SKUs, dimensions, transforms, voltages, and GPIO stay unknown.
 * Manufacturer pages become family references and do not prove installation.
 */
export function projectSeedCatalog(seed: SensorySeed): SensoryCatalog {
  if (seed.pc.historicalConfigurationVerified) {
    throw new Error('seed v1 cannot mark the historical configuration verified');
  }
  if (seed.environments.some((environment) => environment.geometryMeasured || environment.publicMediaApproved)) {
    throw new Error('seed v1 cannot claim measured geometry or approved public media');
  }
  const evidence: SensoryCatalog['evidence'] = [];

  for (const environment of seed.environments) {
    evidence.push({
      id: `env-${environment.id}`,
      sourceKind: environment.id === 'ucsd-v1' ? 'historical-video' : 'owner-statement',
      publicationStatus: 'not-approved',
      timeOffset: null,
      note: environment.evidence,
      evidenceStatus: environment.status,
    });
  }

  const components: SensoryCatalog['components'] = seed.pc.parts.map((part) => {
    evidence.push({
      id: `part-${part.id}`,
      sourceKind: sourceKindForStatus(part.status),
      publicationStatus: 'not-approved',
      timeOffset: null,
      note: part.notes,
      evidenceStatus: part.status,
    });
    const references = part.referenceUrls.map((url, index) => {
      const documentKind = referenceKind(part.id, url);
      evidence.push({
        id: `ref-${part.id}-${index}`,
        sourceKind: documentKind === 'character-reference' ? 'character-page' : 'manufacturer-page',
        publicationStatus: 'link-only',
        timeOffset: null,
        note: documentKind === 'character-reference'
          ? 'Character page. It is not a figure manual and does not prove the installed object.'
          : 'Manufacturer or vendor page recorded from the seed. It does not prove installation.',
        evidenceStatus: documentKind === 'character-reference' ? 'unknown' : 'manufacturer-family-reference',
      });
      return {
        url,
        documentKind,
        provesInstallation: false as const,
        linkChecked: false as const,
      };
    });
    const familyIndex = part.referenceUrls.findIndex((url) => isCaseFamilyUrl(url));
    const manufacturerFamilyEnvelopeMm = part.id === 'case' && familyIndex >= 0
      ? {
          ...CASE_FAMILY_ENVELOPE_MM,
          axisOrder: 'unverified' as const,
          status: 'manufacturer-family-reference' as const,
          provesInstallation: false as const,
          evidenceIds: [`ref-case-${familyIndex}`],
        }
      : null;
    return {
      id: part.id,
      parentId: part.parentId,
      name: part.name,
      role: part.role,
      evidenceStatus: part.status,
      exactSku: { value: null, evidenceIds: [], status: 'unknown' as const },
      installedDimensionsMm: { value: null, evidenceIds: [], status: 'unknown' as const },
      manufacturerFamilyEnvelopeMm,
      references,
      verificationNeeded: part.verificationNeeded,
      notes: part.notes,
      localTransform: null,
    };
  });

  const devices: SensoryCatalog['devices'] = seed.devices.map((device) => {
    evidence.push({
      id: `device-${device.id}`,
      sourceKind: sourceKindForStatus(device.status),
      publicationStatus: 'not-approved',
      timeOffset: null,
      note: device.name,
      evidenceStatus: device.status,
    });
    return {
      id: device.id,
      name: device.name,
      presence: device.status,
      control: capability(device.control, device.status),
    };
  });

  const catalog: SensoryCatalog = {
    contractVersion: 'sensory-cortex.v1',
    seedSchemaVersion: 1,
    asOf: seed.asOf,
    exhibitRootId: seed.pc.id,
    exhibitName: seed.pc.name,
    historicalConfigurationVerified: false,
    environments: seed.environments.map((environment) => ({
      id: environment.id,
      snapshotStatus: environment.status,
      geometryMeasured: false,
      publicMediaApproved: false,
      evidenceNote: environment.evidence,
      deviceIds: environment.devices,
    })),
    components,
    devices,
    evidence,
    signalEdges: [],
    powerEdges: [],
  };

  return SensoryCatalogSchema.parse(catalog);
}
