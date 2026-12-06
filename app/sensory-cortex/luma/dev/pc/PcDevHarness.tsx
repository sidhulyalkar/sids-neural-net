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
  capture = false,
}: {
  catalog: SensoryCatalog;
  initialView: PcView;
  initialSelectedCatalogId: string | null;
  initialLighting: PcLighting;
  reducedMotion: boolean;
  keepAwake?: boolean;
  quality?: PcQualityTier;
  capture?: boolean;
}) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-6 py-8 sm:px-10">
      {capture ? (
        <style>{`
          nextjs-portal,
          [data-nextjs-dev-tools-button],
          [data-next-badge],
          [data-nextjs-toast] { display: none !important; }
          [data-gesture-ignore] { display: none !important; }
        `}</style>
      ) : null}
      <p className="mb-6 max-w-3xl pl-1 text-sm leading-6 text-text-muted">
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
