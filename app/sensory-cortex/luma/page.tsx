import type { Metadata } from 'next';
import Link from 'next/link';
import seed from '@/data/sensory-cortex/seed.json';
import { LumaExperience } from '@/components/sensory-cortex/luma/interaction';
import { visitorReferences } from '@/components/sensory-cortex/luma/interaction/references';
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
    <main className="mx-auto max-w-6xl overflow-x-clip px-4 py-6 sm:px-10 sm:py-12">
      <Link href="/sensory-cortex" className="text-sm text-cyan underline-offset-4 hover:underline">Sensory Cortex</Link>
      <header className="mb-4 mt-4 max-w-3xl sm:mb-6 sm:mt-6">
        <p className="font-mono text-xs uppercase tracking-widest text-cyan">Personal sensory laboratory</p>
        <h1 className="mt-2 text-3xl font-light text-text-primary sm:mt-3 sm:text-5xl">Luma</h1>
        <p className="mt-2 text-base text-text-secondary sm:mt-3 sm:text-xl">From a waveform to a room full of light.</p>
        <p className="mt-2 leading-6 text-text-secondary sm:mt-3 sm:leading-7">
          At UC San Diego I mapped NeuroSky-derived metrics, modified a Raspberry Pi audio visualizer, and tuned lights to music. The room below is an estimated reconstruction of that setup. Geometry is estimated. Galaxy light and the light bar stay autonomous.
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
                {visitorReferences(part.references).length ? visitorReferences(part.references).map((reference) => (
                  <a key={reference.url} href={reference.url} className="break-words text-sm text-cyan underline underline-offset-4">
                    {reference.label}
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
