import '@fontsource/patrick-hand/400.css';
import type { MarineMedia, Moment } from '@/src/data/marineEncounters';

const HAND = "font-['Patrick_Hand',_'Comic_Sans_MS',_cursive]";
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
  const when = [longDate(media.date), moment.trip?.short].filter(Boolean).join(' · ');
  const facts = [
    moment.count ? `${moment.count} in view` : undefined,
    moment.stage ? `looks ${moment.stage === 'subadult' ? 'not quite grown' : moment.stage}` : undefined,
  ].filter(Boolean);

  return (
    <div className={className}>
      {when && <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/40">{when}</p>}

      {moment.behaviour && (
        <p className="mt-3 flex flex-wrap items-center gap-2">
          <span className="border border-cyan/35 bg-cyan/[0.06] px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.16em] text-cyan/85">
            {moment.behaviour}
          </span>
          {facts.map((f) => (
            <span key={f} className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/40">
              {f}
            </span>
          ))}
        </p>
      )}

      {moment.meaning && (
        <p className={`mt-2.5 text-white/65 ${compact ? 'text-[13px] leading-5' : 'text-sm leading-6'}`}>
          {moment.meaning}
        </p>
      )}

      {media.seen?.description && !compact && (
        <figure className="m-0 mt-4 border-l border-white/15 pl-3">
          <blockquote className="m-0 text-[13px] italic leading-5 text-white/55">{media.seen.description}</blockquote>
          <figcaption className="mt-1.5 font-mono text-[7.5px] uppercase tracking-[0.16em] text-white/30">
            described by a vision model · checked by me
          </figcaption>
        </figure>
      )}

      {moment.alsoThere.length > 0 && (
        <p className="mt-3 text-[12px] leading-5 text-white/45">
          <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/30">also in frame · </span>
          {moment.alsoThere.join(', ')}
        </p>
      )}

      {media.note && (
        <p
          className={`${HAND} mt-4 inline-block -rotate-[1deg] bg-[#ffe98a] px-3 py-2 text-[17px] leading-snug text-[#25221b] shadow-[0_8px_20px_rgba(0,0,0,0.45)]`}
        >
          ✏️ {media.note}
        </p>
      )}
    </div>
  );
}
