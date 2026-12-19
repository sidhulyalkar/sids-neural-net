/** Sid's own rating of a clip from his Klip review: 1-5 stars, plus "Sid's pick" for a starred best. */
export function Stars({
  stars,
  best,
  tone = 'snow',
  className = '',
}: {
  stars?: number | null;
  best?: boolean;
  /** ember: the yard sale, where a starred best is a hall-of-fame crash */
  tone?: 'snow' | 'ember';
  className?: string;
}) {
  if (!stars && !best) return null;
  const n = Math.max(1, Math.min(5, Math.round(stars ?? 5)));
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span role="img" aria-label={`Sid's rating: ${n} out of 5`} className="tracking-[0.12em] text-[#e9f6ff]">
        {'★'.repeat(n)}
        <span className="text-white/15">{'★'.repeat(5 - n)}</span>
      </span>
      {best && (
        <span
          className={`border px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.18em] ${
            tone === 'ember' ? 'border-[#ffb08a]/40 text-[#ffb08a]/85' : 'border-cyan/35 text-cyan/80'
          }`}
        >
          {tone === 'ember' ? 'hall of fame' : <>sid&rsquo;s pick</>}
        </span>
      )}
    </span>
  );
}
