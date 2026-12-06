import type { SensoryHubModel } from './narrative';

const senses = [
  { label: 'Visual', detail: 'Photography', rule: 'border-cyan', ink: 'text-cyan' },
  { label: 'Auditory', detail: 'Rotation', rule: 'border-violet', ink: 'text-violet' },
  { label: 'Multisensory', detail: 'Luma and Perceptual Cortex', rule: 'border-rose', ink: 'text-rose' },
] as const;

export function HubHeader({ model }: { model: SensoryHubModel }) {
  return (
    <header className="max-w-3xl">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-cyan">{model.byline}</p>
      <p className="mt-2 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-text-secondary">{model.kicker}</p>
      <h1 className="mt-4 max-w-4xl text-balance text-[2.125rem] font-light leading-[1.05] tracking-tight text-text-primary sm:text-6xl">
        {model.title}
      </h1>
      <p className="mt-5 max-w-3xl text-balance text-xl font-light leading-snug text-text-primary sm:text-3xl">
        {model.insight}
      </p>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-text-secondary sm:text-base">{model.intro}</p>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary sm:text-base">{model.metaphor}</p>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary sm:text-base">{model.lumaLead}</p>
      <ul className="mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-3 lg:flex-col lg:gap-3">
        {senses.map((sense) => (
          <li key={sense.label} className={`min-w-0 border-l-2 pl-3 ${sense.rule}`}>
            <p className={`font-mono text-[0.62rem] uppercase tracking-[0.18em] ${sense.ink}`}>{sense.label}</p>
            <p className="mt-1 text-sm text-text-secondary">{sense.detail}</p>
          </li>
        ))}
      </ul>
    </header>
  );
}
