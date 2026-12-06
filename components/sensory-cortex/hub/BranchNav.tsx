import Link from 'next/link';
import { hubFocus } from './focus';
import type { HubBranch } from './narrative';

const accentClass = {
  cyan: { text: 'text-cyan', bar: 'bg-cyan' },
  violet: { text: 'text-violet', bar: 'bg-violet' },
  rose: { text: 'text-rose', bar: 'bg-rose' },
} as const;

export function BranchNav({ branches }: { branches: HubBranch[] }) {
  return (
    <section aria-labelledby="pathways-heading">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-text-secondary">Navigation</p>
      <h2 id="pathways-heading" className="mt-2 text-2xl font-light tracking-tight text-text-primary">
        Pathways
      </h2>
      <nav aria-label="Sensory experiences" className="mt-5 grid gap-4 sm:grid-cols-2">
        {branches.map((branch) => {
          const accent = accentClass[branch.accent];
          return (
            <Link
              key={branch.href}
              href={branch.href}
              data-hub-link={branch.href}
              className={`node-shell flex min-h-11 min-w-0 flex-col p-4 transition-colors duration-200 hover:bg-white/[0.06] motion-reduce:transition-none ${hubFocus}`}
            >
              <span className={`block h-px w-10 ${accent.bar}`} aria-hidden="true" />
              <p className={`mt-4 font-mono text-[0.62rem] uppercase tracking-[0.18em] ${accent.text}`}>
                {branch.index} · {branch.sense}
              </p>
              <h3 className="mt-2 text-xl font-light tracking-tight text-text-primary">{branch.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{branch.summary}</p>
              <p className={`mt-4 break-all font-mono text-[0.62rem] tracking-[0.12em] ${accent.text}`}>{branch.href}</p>
            </Link>
          );
        })}
      </nav>
    </section>
  );
}
