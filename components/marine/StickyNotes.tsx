import type { Sticky, StickyTone } from '@/src/data/marineEncounters';

// Muted paper colours that read well on the dark page; the label says what kind of note it is.
const TONES: Record<StickyTone, { label: string; paper: string }> = {
  size: { label: 'size', paper: 'bg-[#efe2a8]' },
  look: { label: 'look for', paper: 'bg-[#c4e2cf]' },
  diet: { label: 'eats', paper: 'bg-[#eccacf]' },
  fact: { label: 'did you know', paper: 'bg-[#c6dbee]' },
  status: { label: 'status', paper: 'bg-[#d9d0ef]' },
};
const TILT = ['-rotate-[2.2deg]', 'rotate-[1.6deg]', '-rotate-[0.8deg]', 'rotate-[2deg]', '-rotate-[1.4deg]'];

export function StickyNote({ note, index = 0, className = '' }: { note: Sticky; index?: number; className?: string }) {
  const tone = TONES[note.tone];
  return (
    <li
      className={`relative list-none ${tone.paper} ${TILT[index % TILT.length]} w-[9.75rem] px-3 pb-3.5 pt-4 text-[#1d1c18] shadow-[0_14px_22px_-14px_rgba(0,0,0,0.95),0_2px_4px_rgba(0,0,0,0.35)] transition duration-300 motion-safe:hover:-translate-y-1 motion-safe:hover:rotate-0 ${className}`}
    >
      <span aria-hidden="true" className="absolute -top-2 left-1/2 h-3.5 w-11 -translate-x-1/2 rotate-[-4deg] bg-white/35 backdrop-blur-[1px]" />
      <span className="block font-mono text-[7.5px] font-semibold uppercase tracking-[0.18em] opacity-55">{tone.label}</span>
      <span className="mt-1.5 block text-[12.5px] font-medium leading-[1.35]">{note.text}</span>
    </li>
  );
}

/** A row of notes pinned along the bottom edge of a clip. */
export function StickyNotes({ notes, className = '' }: { notes: Sticky[]; className?: string }) {
  if (!notes.length) return null;
  return (
    <ul aria-label="Notes at a glance" className={`relative z-10 m-0 flex flex-wrap gap-x-3 gap-y-4 p-0 ${className}`}>
      {notes.map((note, i) => (
        <StickyNote key={note.text} note={note} index={i} />
      ))}
    </ul>
  );
}
