import '@fontsource/patrick-hand/400.css';

const HAND = "font-['Patrick_Hand',_'Comic_Sans_MS',_cursive]";
const LINE = 'stroke-cyan/80';

type Ray = {
  id: string;
  name: string;
  drawing: React.ReactNode;
  rows: [string, string][];
};

// Simple top-view drawings, not to scale with each other.
const Manta = (
  <>
    <path
      d="M100 40 C70 38 40 50 12 72 C45 78 75 88 100 98 C125 88 155 78 188 72 C160 50 130 38 100 40 Z"
      className={`fill-cyan/10 ${LINE}`}
      strokeWidth="1.5"
    />
    <ellipse cx="90" cy="33" rx="4" ry="9" className={`fill-cyan/10 ${LINE}`} strokeWidth="1.5" />
    <ellipse cx="110" cy="33" rx="4" ry="9" className={`fill-cyan/10 ${LINE}`} strokeWidth="1.5" />
    <path d="M100 98 L100 122" className={LINE} strokeWidth="1.5" strokeLinecap="round" />
  </>
);
const Eagle = (
  <>
    <path
      d="M100 24 C93 24 89 34 87 42 C60 46 30 58 14 74 C45 74 75 82 100 92 C125 82 155 74 186 74 C170 58 140 46 113 42 C111 34 107 24 100 24 Z"
      className={`fill-cyan/10 ${LINE}`}
      strokeWidth="1.5"
    />
    {[
      [70, 62],
      [84, 54],
      [100, 60],
      [116, 54],
      [130, 62],
      [92, 72],
      [108, 72],
      [55, 68],
      [145, 68],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" className="fill-white/80" />
    ))}
    <path d="M100 92 C101 110 99 125 100 139" className={LINE} strokeWidth="1.2" strokeLinecap="round" fill="none" />
    <path d="M100 99 l5 4" className="stroke-[#ffe98a]" strokeWidth="1.8" strokeLinecap="round" />
  </>
);
const Sting = (
  <>
    <path
      d="M100 20 C136 20 156 44 156 66 C156 92 128 110 100 110 C72 110 44 92 44 66 C44 44 64 20 100 20 Z"
      className={`fill-cyan/10 ${LINE}`}
      strokeWidth="1.5"
    />
    <circle cx="91" cy="42" r="3" className="fill-white/80" />
    <circle cx="109" cy="42" r="3" className="fill-white/80" />
    <path d="M100 110 L100 139" className={LINE} strokeWidth="1.4" strokeLinecap="round" />
    <path d="M100 120 l5 4" className="stroke-[#ffe98a]" strokeWidth="1.8" strokeLinecap="round" />
  </>
);

const RAYS: Ray[] = [
  {
    id: 'manta_ray',
    name: 'Manta ray',
    drawing: Manta,
    rows: [
      ['shape', 'Huge triangle wings'],
      ['mouth', 'Right at the front, between two head fins'],
      ['tail', 'Short, and no stinger'],
      ['swims', 'Open water; hovers over cleaning stations'],
      ['eats', 'Plankton'],
    ],
  },
  {
    id: 'eagle_ray',
    name: 'Eagle ray',
    drawing: Eagle,
    rows: [
      ['shape', 'A diamond with a pointy, duck-bill nose and white spots'],
      ['mouth', 'Underneath'],
      ['tail', 'Very long and whippy, with a stinger near the base'],
      ['swims', '“Flies” through the middle of the water, often in groups'],
      ['eats', 'Clams, snails and crabs'],
    ],
  },
  {
    id: 'stingray',
    name: 'Stingray',
    drawing: Sting,
    rows: [
      ['shape', 'Flat and round, like a pancake'],
      ['mouth', 'Underneath; its eyes are on top'],
      ['tail', 'Has a barb, used only in defence'],
      ['swims', 'Rests on the sand or glides just above it'],
      ['eats', 'Little animals buried in the sand'],
    ],
  },
];

/** Manta, eagle ray or stingray? A side-by-side guide with simple drawings. */
export function RayGuide({ filmed }: { filmed: Set<string> }) {
  return (
    <section className="border-t border-white/8 py-14" aria-labelledby="ray-guide">
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">field guide</p>
      <h2 id="ray-guide" className="mt-3 text-2xl font-light tracking-tight text-white">
        Manta, eagle ray or stingray?
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45">
        They are cousins and easy to mix up, even for a computer: the search that found these clips kept calling one
        another. Look at the nose, the mouth and the tail.
      </p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {RAYS.map((ray) => (
          <article key={ray.id} className="border border-white/10 bg-black/30 p-5">
            <svg
              viewBox="0 0 200 142"
              role="img"
              aria-label={`Drawing of a ${ray.name.toLowerCase()} from above`}
              className="w-full"
            >
              {ray.drawing}
            </svg>
            <h3 className={`mt-2 ${HAND} text-3xl text-[#ffe98a]`}>
              {filmed.has(ray.id) ? (
                <a href={`#${ray.id}`} className="transition hover:text-cyan">
                  {ray.name} →
                </a>
              ) : (
                ray.name
              )}
            </h3>
            <dl className="mt-3 space-y-2.5">
              {ray.rows.map(([term, text]) => (
                <div key={term} className="grid grid-cols-[3.5rem_1fr] gap-3">
                  <dt className="pt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-white/35">{term}</dt>
                  <dd className="text-sm leading-5 text-white/70">{text}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
      <p
        className={`mt-8 inline-block -rotate-[1deg] bg-[#ffe98a] px-5 py-3 ${HAND} text-xl leading-snug text-[#25221b] shadow-[0_18px_26px_-16px_rgba(0,0,0,0.95)]`}
      >
        ✏️ Head fins → manta · spots and a pointy nose → eagle ray · lying on the sand → stingray
      </p>
    </section>
  );
}
