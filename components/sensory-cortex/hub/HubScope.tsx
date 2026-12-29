import Link from 'next/link';
import { hubFocus } from './focus';
import type { SensoryHubModel } from './narrative';

export function HubScope({ model }: { model: SensoryHubModel }) {
  const notes = model.policyNotes;

  return (
    <section aria-labelledby="hub-scope" className="mt-16 max-w-3xl sm:mt-24">
      <h2 id="hub-scope" className="text-2xl font-light tracking-tight text-text-primary">
        Scope
      </h2>
      <div className="mt-4 space-y-3 text-sm leading-7 text-text-secondary sm:text-base sm:leading-8">
        <p>{notes.canvasSentence}</p>
        <p>{notes.exclusionSentence}</p>
        <p>{notes.physicalIoSentence}</p>
        <p>{notes.recoverySentence}</p>
        <p>{notes.reducedMotionSentence}</p>
        <p>
          Photography, Rotation, and Perceptual Cortex stay on the pathways above.
          {notes.archiveHref ? (
            <>
              {' '}
              The{' '}
              <Link
                href={notes.archiveHref}
                className={`text-cyan underline-offset-4 hover:underline ${hubFocus}`}
              >
                archive
              </Link>{' '}
              stays at {notes.archiveHref}.
            </>
          ) : null}
        </p>
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-text-secondary">
          {notes.contractVersion} · catalog {notes.catalogAsOf}
        </p>
      </div>
    </section>
  );
}
