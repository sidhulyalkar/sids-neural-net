import Link from 'next/link';
import { ilandFor, type RealEncounter } from '@/src/data/ilandAnimals';

/**
 * "In Sid's iLand": where this animal lives in the 3D world. Renders nothing until the world is
 * part of the site (ILAND_ROUTE in src/data/ilandAnimals.ts), so it never links to a missing page.
 */
export function IlandLink({ kind, id, className = '' }: { kind: RealEncounter['kind']; id: string; className?: string }) {
  const links = ilandFor(kind, id);
  if (!links.length) return null;
  const first = links[0];
  return (
    <Link
      href={first.href}
      title={`${first.name} in Sid’s iLand${first.relationship === 'group' ? ' (the same kind of animal)' : ''}`}
      className={`inline-block font-mono text-[8px] uppercase tracking-[0.14em] text-cyan/60 transition hover:text-cyan ${className}`}
    >
      {first.wildlens ? 'photograph it in iLand →' : 'find it in iLand →'}
    </Link>
  );
}
