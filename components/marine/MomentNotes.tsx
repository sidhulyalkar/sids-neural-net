import type { MarineMedia, Moment } from '@/src/data/marineEncounters';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function longDate(date?: string): string | undefined {
  if (!date) return undefined;
  const [y, m, d] = date.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/**
 * What one clip shows, from the owner's review: where and when it was filmed, what the animal
 * was doing (only when he checked a description and marked it right), what that behaviour
 * means for this animal, what else he ticked in the frame, and his own note if he published one.
 */
export function MomentNotes({
  media,
  moment,
  compact = false,
  className = '',
}: {
  media: MarineMedia;
  moment: Moment;
  compact?: boolean;
  className?: string;
}) {
  const when = [longDate(media.date), moment.leg?.name ?? moment.trip?.short].filter(Boolean).join(' · ');
  const facts = [
    moment.behaviour,
    moment.count ? `${moment.count} in view` : undefined,
    moment.stage ? (moment.stage === 'subadult' ? 'not quite grown' : moment.stage) : undefined,
  ].filter(Boolean);

  return (
    <div className={className}>
      {when && <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/40">{when}</p>}
      {facts.length > 0 && (
        <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-cyan/70">{facts.join(' · ')}</p>
      )}
      {!compact && moment.meaning && <p className="mt-3 text-sm leading-6 text-white/60">{moment.meaning}</p>}
      {!compact && media.seen?.description && (
        <figure className="m-0 mt-4 border-l border-white/12 pl-3">
          <blockquote className="m-0 text-[13px] leading-5 text-white/50">{media.seen.description}</blockquote>
          <figcaption className="mt-1.5 font-mono text-[7.5px] uppercase tracking-[0.16em] text-white/25">
            described by a vision model · checked by me
          </figcaption>
        </figure>
      )}
      {!compact && moment.alsoThere.length > 0 && (
        <p className="mt-3 text-[12px] leading-5 text-white/40">Also in frame: {moment.alsoThere.join(', ')}</p>
      )}
      {!compact && media.note && <p className="mt-3 text-sm italic leading-6 text-white/55">“{media.note}”</p>}
    </div>
  );
}
