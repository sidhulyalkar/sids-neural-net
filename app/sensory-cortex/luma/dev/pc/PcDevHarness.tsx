'use client';

import type { SensoryCatalog } from '@/lib/sensory-cortex/contracts';
import { PcExhibit } from '@/components/sensory-cortex/luma/pc';
import type { PcLighting, PcQualityTier, PcView } from '@/components/sensory-cortex/luma/pc';

export function PcDevHarness({
  catalog,
  initialView,
  initialSelectedCatalogId,
  initialLighting,
  reducedMotion,
  keepAwake = false,
  quality,
}: {
  catalog: SensoryCatalog;
  initialView: PcView;
  initialSelectedCatalogId: string | null;
  initialLighting: PcLighting;
  reducedMotion: boolean;
  keepAwake?: boolean;
  quality?: PcQualityTier;
}) {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <p className="mb-6 max-w-3xl text-sm leading-6 text-text-muted">
        Unlinked development harness for the modular PC. It is not the public Luma page. Exploded offsets are presentation-only.
      </p>
      <PcExhibit
        catalog={catalog}
        initialView={initialView}
        initialSelectedCatalogId={initialSelectedCatalogId}
        lighting={initialLighting}
        reducedMotion={reducedMotion || undefined}
        keepAwake={keepAwake}
        quality={quality}
      />
    </div>
  );
}
