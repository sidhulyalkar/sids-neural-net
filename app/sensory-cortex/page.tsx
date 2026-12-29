import type { Metadata } from 'next';
import rawSeed from '@/data/sensory-cortex/seed.json';
import { SensoryHub } from '@/components/sensory-cortex/hub/SensoryHub';
import { buildSensoryHubModel } from '@/components/sensory-cortex/hub/narrative';
import {
  assertContractVersion,
  experiencePolicy,
  parseSensorySeed,
  projectSeedCatalog,
} from '@/lib/sensory-cortex/contracts';

export const metadata: Metadata = {
  title: 'Sensory Cortex',
  description:
    'A personal archive of visual, auditory, and multisensory work. From signals to sensations. The name is a portfolio metaphor, not a measured brain map.',
  alternates: { canonical: '/sensory-cortex' },
};

export default function SensoryCortexPage() {
  const catalog = projectSeedCatalog(parseSensorySeed(rawSeed));
  assertContractVersion(catalog.contractVersion);
  assertContractVersion(experiencePolicy.contractVersion);
  return <SensoryHub model={buildSensoryHubModel(catalog, experiencePolicy)} />;
}
