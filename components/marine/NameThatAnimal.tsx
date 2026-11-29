'use client';

import '@fontsource/patrick-hand/400.css';
import { useMemo, useState } from 'react';

const HAND = "font-['Patrick_Hand',_'Comic_Sans_MS',_cursive]";

export type QuizCard = { image: string; speciesId: string; name: string; tip?: string };

/** A small game on my own stills: which animal is this? Shows the tip that gives it away. */
export function NameThatAnimal({ cards, names }: { cards: QuizCard[]; names: Record<string, string> }) {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const card = cards[round % cards.length];
  const options = useMemo(() => {
    const others = Object.keys(names).filter((id) => id !== card.speciesId);
    // a stable mix per round, so the page renders the same on server and client
    const pick = [...others].sort((a, b) => ((a.length * 7 + round) % 5) - ((b.length * 7 + round) % 5)).slice(0, 2);
    const all = [card.speciesId, ...pick];
    return all.sort((a, b) => ((a.charCodeAt(0) + round) % 3) - ((b.charCodeAt(0) + round) % 3));
  }, [card, names, round]);

  const answer = (id: string) => {
    if (picked) return;
    setPicked(id);
    if (id === card.speciesId) setScore((s) => s + 1);
  };
  const next = () => {
    setPicked(null);
    setRound((r) => r + 1);
  };
  const right = picked === card.speciesId;

  return (
    <section className="border-t border-white/8 py-14" aria-labelledby="quiz">
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">play</p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="quiz" className={`mt-3 ${HAND} text-4xl text-[#ffe98a]`}>
          Name that animal!
        </h2>
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/40" aria-live="polite">
          score {score} / {round + (picked ? 1 : 0)}
        </p>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="relative aspect-video overflow-hidden border border-white/10 bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={card.image}
            src={card.image}
            alt="A still from my footage: which animal is it?"
            className="h-full w-full object-cover"
          />
          <span className="absolute left-3 top-3 rounded-full bg-[#ffe98a] px-3 py-1 font-mono text-[10px] font-semibold text-[#25221b]">
            #{(round % cards.length) + 1}
          </span>
        </div>
        <div>
          <p className={`${HAND} text-2xl text-white/80`}>Which one is it?</p>
          <div className="mt-4 grid gap-3">
            {options.map((id) => {
              const isAnswer = id === card.speciesId;
              const state = !picked
                ? ''
                : isAnswer
                  ? 'border-[#b9f0cf] bg-[#b9f0cf]/15 text-[#b9f0cf]'
                  : id === picked
                    ? 'border-[#ffc8d5] bg-[#ffc8d5]/10 text-[#ffc8d5] line-through'
                    : 'opacity-40';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => answer(id)}
                  disabled={!!picked}
                  className={`border border-white/15 px-4 py-3 text-left ${HAND} text-2xl text-white/85 transition enabled:hover:border-cyan/50 enabled:hover:text-cyan ${state}`}
                >
                  {names[id]}
                </button>
              );
            })}
          </div>
          {picked && (
            <div aria-live="polite" className="mt-5">
              <p className={`${HAND} text-2xl ${right ? 'text-[#b9f0cf]' : 'text-[#ffc8d5]'}`}>
                {right ? 'Yes! 🎉' : `It's a ${card.name.toLowerCase()}.`}
              </p>
              {card.tip && (
                <p
                  className={`mt-3 inline-block -rotate-[1deg] bg-[#b9f0cf] px-4 py-2.5 ${HAND} text-lg text-[#25221b]`}
                >
                  👀 {card.tip}
                </p>
              )}
              <div>
                <button
                  type="button"
                  onClick={next}
                  className="mt-5 border border-white/20 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white/70 transition hover:border-cyan/50 hover:text-cyan"
                >
                  next animal →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
