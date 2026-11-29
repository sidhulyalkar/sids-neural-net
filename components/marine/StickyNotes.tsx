import '@fontsource/patrick-hand/400.css';
import type { Sticky, StickyTone } from '@/src/data/marineEncounters';

// Big, bright paper notes in a friendly hand: one detail each, easy for anyone to read.
const TONES: Record<StickyTone, { label: string; icon: string; paper: string; fold: string }> = {
  size: { label: 'How big?', icon: '📏', paper: 'bg-[#ffe98a]', fold: 'from-[#e9cf62]' },
  look: { label: 'Spot it by…', icon: '👀', paper: 'bg-[#b9f0cf]', fold: 'from-[#8fd8ad]' },
  diet: { label: 'What’s for lunch?', icon: '🍽️', paper: 'bg-[#ffc8d5]', fold: 'from-[#f0a3b5]' },
  fact: { label: 'Whoa, did you know?', icon: '✨', paper: 'bg-[#bfe2ff]', fold: 'from-[#93c8f2]' },
  status: { label: 'How’s it doing?', icon: '💙', paper: 'bg-[#ddd0ff]', fold: 'from-[#bcaaf0]' },
};
const TILT = [
  '-rotate-[3deg]',
  'rotate-[2deg]',
  '-rotate-[1.2deg]',
  'rotate-[3deg]',
  '-rotate-[2deg]',
  'rotate-[1deg]',
];
const HAND = "font-['Patrick_Hand',_'Comic_Sans_MS',_cursive]";

function Pin({ index }: { index: number }) {
  if (index % 2 === 0) {
    // a strip of tape
    return (
      <span
        aria-hidden="true"
        className={`absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 bg-white/45 shadow-sm ${index % 4 === 0 ? 'rotate-[-5deg]' : 'rotate-[4deg]'}`}
      />
    );
  }
  // a push pin
  return (
    <span
      aria-hidden="true"
      className="absolute -top-2 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ff9b8a,#e0453a_60%,#9c241c)] shadow-[0_3px_4px_rgba(0,0,0,0.45)]"
    />
  );
}

export function StickyNote({
  note,
  index = 0,
  size = 'large',
  className = '',
}: {
  note: Sticky;
  index?: number;
  size?: 'large' | 'small';
  className?: string;
}) {
  const tone = TONES[note.tone];
  const large = size === 'large';
  return (
    <li
      className={`relative list-none ${tone.paper} ${TILT[index % TILT.length]} ${large ? 'min-h-[9.5rem] p-5 pt-6' : 'w-[11rem] p-4 pt-5'} text-[#25221b] shadow-[0_18px_26px_-16px_rgba(0,0,0,0.95),0_3px_6px_rgba(0,0,0,0.35)] transition duration-300 ease-out motion-safe:hover:z-20 motion-safe:hover:-translate-y-1.5 motion-safe:hover:rotate-0 motion-safe:hover:scale-[1.04] ${className}`}
    >
      <Pin index={index} />
      {/* folded corner */}
      <span
        aria-hidden="true"
        className={`absolute bottom-0 right-0 h-6 w-6 bg-gradient-to-tl ${tone.fold} to-transparent [clip-path:polygon(100%_0,0_100%,100%_100%)]`}
      />
      <span
        className={`flex items-center gap-1.5 ${HAND} ${large ? 'text-[17px]' : 'text-[15px]'} leading-none opacity-70`}
      >
        <span aria-hidden="true" className={large ? 'text-lg' : 'text-base'}>
          {tone.icon}
        </span>
        {tone.label}
      </span>
      <span className={`mt-2.5 block ${HAND} ${large ? 'text-[22px] leading-[1.15]' : 'text-[18px] leading-[1.15]'}`}>
        {note.text}
      </span>
    </li>
  );
}

/** A board of big notes under a clip: the details worth remembering, at a glance. */
export function StickyBoard({
  notes,
  title = 'Quick facts!',
  className = '',
}: {
  notes: Sticky[];
  title?: string;
  className?: string;
}) {
  if (!notes.length) return null;
  return (
    <div className={className}>
      <p className={`flex items-center gap-2 ${HAND} text-2xl text-[#ffe98a]/85`}>
        {title}
        <svg aria-hidden="true" viewBox="0 0 60 24" className="h-6 w-14 text-[#ffe98a]/70">
          <path d="M2 6 C 18 2, 34 22, 54 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M47 8 L 55 14 L 46 19"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </p>
      <ul
        aria-label={title}
        className="m-0 mt-5 grid grid-cols-1 gap-x-6 gap-y-8 p-0 min-[460px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5"
      >
        {notes.map((note, i) => (
          <StickyNote key={note.text} note={note} index={i} />
        ))}
      </ul>
    </div>
  );
}

/** Small notes for cards. */
export function StickyNotes({ notes, className = '' }: { notes: Sticky[]; className?: string }) {
  if (!notes.length) return null;
  return (
    <ul aria-label="Notes at a glance" className={`relative z-10 m-0 flex flex-wrap gap-x-4 gap-y-6 p-0 ${className}`}>
      {notes.map((note, i) => (
        <StickyNote key={note.text} note={note} index={i} size="small" />
      ))}
    </ul>
  );
}
