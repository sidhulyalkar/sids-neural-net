import type { FieldCard as Card } from '@/src/data/marineEncounters';

const ROWS: { key: keyof Card; icon: string; label: string }[] = [
  { key: 'eats', icon: '🍽️', label: 'eats' },
  { key: 'lives', icon: '🌊', label: 'lives' },
  { key: 'growsUp', icon: '🐣', label: 'grows up' },
  { key: 'status', icon: '🛟', label: 'status' },
];

/** Four quick facts about the species, as a small reference card. */
export function FieldCard({ card, compact = false }: { card: Card; compact?: boolean }) {
  const rows = ROWS.filter((row) => card[row.key]);
  if (!rows.length) return null;
  return (
    <dl
      className={`mt-7 grid gap-px overflow-hidden border border-white/10 bg-white/10 ${compact ? '' : 'sm:grid-cols-2'}`}
    >
      {rows.map((row) => (
        <div key={row.key} className="bg-[#07090f] p-4">
          <dt className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.18em] text-cyan/60">
            <span aria-hidden="true" className="text-sm not-italic">
              {row.icon}
            </span>
            {row.label}
          </dt>
          <dd className="mt-2 text-[13px] leading-5 text-white/70">{card[row.key]}</dd>
        </div>
      ))}
    </dl>
  );
}
