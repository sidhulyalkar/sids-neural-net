import type { Metadata } from 'next';
import seedJson from '@/data/sensory-cortex/seed.json';
import { parseSensorySeed, projectSeedCatalog } from '@/lib/sensory-cortex/contracts';
import { PcDevHarness } from './PcDevHarness';

export const metadata: Metadata = {
  title: 'PC exhibit harness',
  robots: { index: false, follow: false },
};

type Search = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PcDevPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const catalog = projectSeedCatalog(parseSensorySeed(seedJson));
  const view = first(params.view);
  const select = first(params.select);
  const lighting = first(params.lighting);
  const motion = first(params.motion);
  const present = first(params.present);
  const quality = first(params.quality);
  const capture = first(params.capture);
  return (
    <PcDevHarness
      catalog={catalog}
      initialView={view === 'cutaway' || view === 'exploded' || view === 'exterior' || view === 'rear' ? view : 'exterior'}
      initialSelectedCatalogId={select && catalog.components.some((component) => component.id === select) ? select : null}
      initialLighting={lighting === 'night' ? 'night' : 'daylight'}
      reducedMotion={motion === 'reduce'}
      keepAwake={present === '1'}
      quality={quality === 'low' || quality === 'medium' || quality === 'high' ? quality : undefined}
      capture={capture === '1'}
    />
  );
}
