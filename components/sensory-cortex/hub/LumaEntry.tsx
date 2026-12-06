import Link from 'next/link';
import { hubFocus } from './focus';
import type { HubDeviceFact, SensoryHubModel } from './narrative';
import { PanelTally } from './PanelTally';

function DeviceLedger({
  headingId,
  title,
  devices,
}: {
  headingId: string;
  title: string;
  devices: HubDeviceFact[];
}) {
  return (
    <div className="mt-8 min-w-0">
      <h3 id={headingId} className="text-lg font-light tracking-tight text-text-primary">
        {title}
      </h3>
      <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-text-muted">
        {devices.length} {devices.length === 1 ? 'device' : 'devices'} · catalog names and status
      </p>
      <ul aria-labelledby={headingId} className="mt-3 divide-y divide-white/10 border-y border-white/10">
        {devices.map((device) => (
          <li key={device.id} className="min-w-0 py-3">
            <p className="break-words text-sm font-medium text-text-primary">{device.name}</p>
            <p className="mt-1 text-sm leading-6 text-text-secondary">{device.presenceLabel}</p>
            <p className="mt-1 text-sm leading-6 text-text-secondary">{device.controlLabel}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LumaEntry({ luma }: { luma: SensoryHubModel['luma'] }) {
  return (
    <section aria-labelledby="luma-entry-title" className="mt-16 border-l border-rose/35 pl-4 sm:mt-24 sm:pl-6">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-rose">Flagship environment</p>
      <h2 id="luma-entry-title" className="mt-3 text-balance text-4xl font-light tracking-tight text-text-primary sm:text-5xl">
        Luma
      </h2>
      <p className="mt-4 max-w-2xl text-balance text-lg font-light leading-snug text-text-primary sm:text-xl">
        {luma.insight}
      </p>
      <Link
        href={luma.entryHref}
        data-hub-link={luma.entryHref}
        data-luma-entry="true"
        className={`mt-6 inline-flex min-h-11 max-w-full flex-col justify-center border border-rose/40 bg-rose/[0.06] px-4 py-2 transition-colors duration-200 hover:bg-rose/[0.12] motion-reduce:transition-none ${hubFocus}`}
      >
        <span className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-rose">{luma.entryLabel}</span>
        <span className="mt-1 text-sm text-text-secondary">{luma.entryDetail}</span>
      </Link>

      <div className="mt-10 max-w-3xl space-y-4">
        {luma.paragraphs.map((paragraph) => (
          <p key={paragraph.id} className="text-sm leading-7 text-text-secondary sm:text-base sm:leading-8">
            {paragraph.text}
          </p>
        ))}
      </div>
      <div className="mt-12 min-w-0 max-w-5xl">
        <p className="break-words font-mono text-[0.62rem] uppercase tracking-[0.16em] text-rose">
          {luma.ucsd.id} · {luma.ucsd.snapshotLabel}
        </p>
        <PanelTally count={luma.hexPanelCount} caption={luma.panelTallyCaption} />
        <div className="grid min-w-0 gap-x-12 lg:grid-cols-2">
          <DeviceLedger headingId="ucsd-devices" title="UCSD snapshot" devices={luma.ucsd.devices} />
          <DeviceLedger headingId="home-devices" title="Current home" devices={luma.home.devices} />
        </div>
      </div>

      <div className="mt-12 min-w-0 max-w-3xl">
        <h3 id="unresolved-heading" className="text-lg font-light tracking-tight text-text-primary">
          Still unresolved
        </h3>
        <dl aria-labelledby="unresolved-heading" className="mt-3 divide-y divide-white/10 border-y border-white/10">
          {luma.unknowns.map((item) => (
            <div key={item.id} className="grid min-w-0 gap-1 py-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-6">
              <dt className="break-words text-sm text-text-primary">{item.topic}</dt>
              <dd className="min-w-0 break-words text-sm leading-6 text-text-secondary">{item.state}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
