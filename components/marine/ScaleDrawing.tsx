import { SNORKELER_METRES, type MarineSpecies } from '@/src/data/marineEncounters';

/**
 * Every animal met, drawn to scale against a snorkeler. Typical adult sizes, not the
 * individuals in the footage.
 */
export function ScaleDrawing({ species, filmed }: { species: MarineSpecies[]; filmed: Set<string> }) {
  const rows = [
    ...species
      .filter((s) => s.size)
      .map((s) => ({
        id: s.id,
        name: s.commonName,
        metres: s.size!.metres,
        label: s.size!.label,
        reference: false,
      })),
    { id: 'snorkeler', name: 'A snorkeler', metres: SNORKELER_METRES, label: 'about 1.8 m', reference: true },
  ].sort((a, b) => b.metres - a.metres);
  const largest = rows[0]?.metres ?? 1;

  return (
    <ol className="mt-8 space-y-4" aria-label="Typical adult sizes compared with a snorkeler">
      {rows.map((row) => {
        const width = Math.max((row.metres / largest) * 100, 0.6);
        const name = filmed.has(row.id) ? (
          <a href={`#${row.id}`} className="transition hover:text-cyan">
            {row.name}
          </a>
        ) : (
          row.name
        );
        return (
          <li key={row.id} className="grid grid-cols-[7.5rem_1fr] items-center gap-4 sm:grid-cols-[10rem_1fr_15rem]">
            <span
              className={`font-mono text-[9px] uppercase tracking-[0.14em] ${row.reference ? 'text-white/70' : 'text-white/45'}`}
            >
              {name}
            </span>
            <span className="relative block h-3" aria-hidden="true">
              <span className="absolute inset-y-[5px] left-0 right-0 bg-white/[0.04]" />
              <span
                className={`absolute inset-y-0 left-0 block border-l ${row.reference ? 'border-white/70 bg-white/25' : 'border-cyan/70 bg-cyan/20'}`}
                style={{ width: `${width}%`, transition: 'width 900ms cubic-bezier(.2,.7,.2,1)' }}
              />
            </span>
            <span className="col-start-2 -mt-2 text-xs text-white/40 sm:col-start-auto sm:mt-0">{row.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
