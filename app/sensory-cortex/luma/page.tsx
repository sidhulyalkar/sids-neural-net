import type { Metadata } from 'next';
import Link from 'next/link';
import seed from '@/data/sensory-cortex/seed.json';
import { LumaExperience } from '@/components/sensory-cortex/luma/interaction';
import { parseLumaSearchParams } from '@/components/sensory-cortex/luma/interaction/urlState';
import {
  experiencePolicy,
  parseSensorySeed,
  projectSeedCatalog,
} from '@/lib/sensory-cortex/contracts';

export const metadata: Metadata = {
  title: 'Luma | Sensory Cortex',
  description: 'The engineering archive of a personal audiovisual environment.',
  alternates: { canonical: '/sensory-cortex/luma' },
};

type Search = Record<string, string | string[] | undefined>;

export default async function LumaPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const parsedSeed = parseSensorySeed(seed);
  const catalog = projectSeedCatalog(parsedSeed);
  const initialState = parseLumaSearchParams(params, catalog.components.map((component) => component.id));

  return (
    <main className="mx-auto max-w-6xl overflow-x-hidden px-5 py-12 sm:px-10">
      <Link href="/sensory-cortex" className="text-sm text-cyan underline-offset-4 hover:underline">Sensory Cortex</Link>
      <header className="mb-8 mt-6 max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-widest text-cyan">Personal sensory laboratory</p>
        <h1 className="mt-3 text-4xl font-light text-text-primary sm:text-5xl">Luma</h1>
        <p className="mt-4 text-xl text-text-secondary">From a waveform to a room full of light.</p>
        <p className="mt-4 leading-7 text-text-secondary">
          At UC San Diego I experimented with NeuroSky-derived metrics, modified an open-source Raspberry Pi audio visualizer, and tuned lighting responses to music. The historical room below is an estimated reconstruction of that audiovisual setup: a perimeter strip, seven hexagonal panels, dual displays, compact speakers, and a white tower. Geometry is estimated. The current home is a separate, unmeasured record.
        </p>
        <p className="mt-3 text-sm text-text-muted">
          Galaxy light and the light bar react to sound on their own. A shared stimulus is not centralized control. This page does not send device commands.
          Contract {catalog.contractVersion}. Canvas policy: one lazy canvas on this route.
        </p>
      </header>

      <LumaExperience catalog={catalog} initialState={initialState} />

      <section aria-labelledby="inventory-heading" className="mt-12">
        <h2 id="inventory-heading" className="text-2xl text-text-primary">Accessible inventory</h2>
        <p className="mt-3 max-w-3xl leading-7 text-text-secondary">
          This list stays available if WebGL fails. Product-family links are reference material, not proof of exact installed SKUs. The historical video cannot verify the internals.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.components.map((part) => (
            <details key={part.id} className="node-shell p-5">
              <summary className="cursor-pointer text-lg font-medium text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">{part.name}</summary>
              <p className="mt-3 text-sm text-cyan">{part.role} · {part.evidenceStatus.replaceAll('-', ' ')}</p>
              {part.notes && <p className="mt-2 text-sm leading-6 text-text-secondary">{part.notes}</p>}
              <p className="mt-3 text-xs font-medium text-text-muted">Exact SKU</p>
              <p className="mt-1 text-sm text-text-secondary">{part.exactSku.value ?? 'Unknown'}</p>
              <p className="mt-3 text-xs font-medium text-text-muted">To verify</p>
              <p className="mt-1 text-sm text-text-secondary">{part.verificationNeeded.join('; ')}</p>
              <div className="mt-3 flex flex-col gap-2">
                {part.references.length ? part.references.map((reference, index) => (
                  <a key={reference.url} href={reference.url} className="break-words text-sm text-cyan underline underline-offset-4">
                    Official reference {index + 1} ({new URL(reference.url).hostname})
                  </a>
                )) : <p className="text-sm text-text-muted">Exact model documentation pending.</p>}
              </div>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="control-heading" className="mt-12">
        <h2 id="control-heading" className="text-2xl text-text-primary">A heterogeneous sensory system</h2>
        <p className="mt-3 max-w-3xl leading-7 text-text-secondary">
          The original Raspberry Pi strip is programmable in the historical setup; this site still does not drive hardware. The galaxy light and light bar react independently to sound.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {catalog.devices.map((device) => (
            <article key={device.id} className="node-shell p-4">
              <h3 className="font-medium text-text-primary">{device.name}</h3>
              <p className="mt-1 text-sm text-text-secondary">{device.control.mode.replaceAll('-', ' ')} · {device.presence.replaceAll('-', ' ')}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 text-xs text-text-muted">
          Reduced-motion camera policy: {experiencePolicy.reducedMotionCamera}. Raw biosignals, private network configuration, unapproved footage, and copyrighted music stay off this route.
        </p>
      </section>
    </main>
  );
}
