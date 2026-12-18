import type { Metadata } from 'next';
import Link from 'next/link';
import seed from '@/data/sensory-cortex/seed.json';

export const metadata: Metadata = {
  title: 'Luma | Sensory Cortex',
  description: 'The engineering archive of a personal audiovisual environment.',
  alternates: { canonical: '/sensory-cortex/luma' },
};

export default function LumaPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-16 sm:px-10">
      <Link href="/sensory-cortex" className="text-sm text-cyan underline-offset-4 hover:underline">Sensory Cortex</Link>
      <header className="mb-12 mt-8 max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-widest text-cyan">Personal sensory laboratory</p>
        <h1 className="mt-3 text-5xl font-light text-text-primary">Luma</h1>
        <p className="mt-4 text-xl text-text-secondary">From a waveform to a room full of light.</p>
        <p className="mt-4 leading-7 text-text-secondary">At UC San Diego I experimented with NeuroSky-derived metrics, modified an open-source Raspberry Pi audio visualizer, and tuned lighting responses to music. This archive preserves that work while exploring how sensory environments can evolve.</p>
        <p className="mt-4 text-sm text-text-muted">Initial engineering inventory. Interactive 3D reconstruction and verified wiring are in development; the historical and current configurations are not interchangeable.</p>
      </header>
      <section aria-labelledby="env-heading" className="mb-12">
        <h2 id="env-heading" className="text-2xl text-text-primary">Environment versions</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <article className="node-shell p-5"><h3 className="text-lg text-text-primary">UCSD room</h3><p className="mt-2 text-text-secondary">Historical video shows a perimeter LED strip, seven hexagonal panels, dual monitors, compact white speakers, illuminated tower and ambient projection. Geometry is estimated.</p></article>
          <article className="node-shell p-5"><h3 className="text-lg text-text-primary">Current home</h3><p className="mt-2 text-text-secondary">Owner-reported equipment; measurements and verified current layout pending.</p></article>
        </div>
      </section>
      <section aria-labelledby="pc-heading" className="mb-12">
        <h2 id="pc-heading" className="text-2xl text-text-primary">Inside the PC</h2>
        <p className="mt-3 max-w-3xl leading-7 text-text-secondary">A modular inventory of the system I use to compute, listen, play and experiment. Product-family links are reference material, not proof of exact installed SKUs. The historical video cannot verify the internals.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {seed.pc.parts.map((part) => (
            <details key={part.id} className="node-shell p-5">
              <summary className="cursor-pointer text-lg font-medium text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">{part.name}</summary>
              <p className="mt-3 text-sm text-cyan">{part.role} · {part.status.replaceAll('-', ' ')}</p>
              {part.notes && <p className="mt-2 text-sm leading-6 text-text-secondary">{part.notes}</p>}
              <p className="mt-3 text-xs font-medium text-text-muted">To verify</p>
              <p className="mt-1 text-sm text-text-secondary">{part.verificationNeeded.join('; ')}</p>
              <div className="mt-3 flex flex-col gap-2">
                {part.referenceUrls.length ? part.referenceUrls.map((url, index) => <a key={url} href={url} className="break-words text-sm text-cyan underline underline-offset-4">Official reference {index + 1} ({new URL(url).hostname})</a>) : <p className="text-sm text-text-muted">Exact model documentation pending.</p>}
              </div>
            </details>
          ))}
        </div>
      </section>
      <section aria-labelledby="control-heading">
        <h2 id="control-heading" className="text-2xl text-text-primary">A heterogeneous sensory system</h2>
        <p className="mt-3 max-w-3xl leading-7 text-text-secondary">The original Raspberry Pi strip is programmable; the galaxy light and light bar react independently to sound. A shared stimulus is not the same thing as centralized control.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {seed.devices.map((device) => <article key={device.id} className="node-shell p-4"><h3 className="font-medium text-text-primary">{device.name}</h3><p className="mt-1 text-sm text-text-secondary">{device.control.replaceAll('-', ' ')} · {device.status.replaceAll('-', ' ')}</p></article>)}
        </div>
      </section>
    </main>
  );
}
