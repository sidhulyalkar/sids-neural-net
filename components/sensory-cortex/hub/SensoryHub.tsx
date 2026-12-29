import Link from 'next/link';
import { BranchNav } from './BranchNav';
import { hubFocus } from './focus';
import { HubHeader } from './HubHeader';
import { HubScope } from './HubScope';
import { LumaEntry } from './LumaEntry';
import type { SensoryHubModel } from './narrative';

export function SensoryHub({ model }: { model: SensoryHubModel }) {
  return (
    <article className="mx-auto w-full min-w-0 max-w-6xl px-4 pb-20 pt-20 sm:px-8 sm:pb-28 sm:pt-20">
      <Link
        href={model.homeHref}
        className={`inline-flex min-h-11 items-center font-mono text-[0.65rem] uppercase tracking-[0.16em] text-cyan underline-offset-4 hover:underline ${hubFocus}`}
      >
        {model.homeLabel}
      </Link>
      <div className="mt-8 grid items-start gap-y-12 lg:mt-10 lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
        <HubHeader model={model} />
        <BranchNav branches={model.branches} />
      </div>
      <LumaEntry luma={model.luma} />
      <HubScope model={model} />
    </article>
  );
}
