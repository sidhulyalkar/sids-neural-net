import '@fontsource/patrick-hand/400.css';
import type { MarinePhoto } from '@/src/data/marineEncounters';

const HAND = "font-['Patrick_Hand',_'Comic_Sans_MS',_cursive]";

/** Numbered stills from the footage, with labels pinned to what to look at. */
export function PhotoStrip({
  photos,
  title,
  narrow = false,
}: {
  photos: MarinePhoto[];
  title: string;
  /** In a narrow column: two across at most. */
  narrow?: boolean;
}) {
  if (!photos.length) return null;
  return (
    <div>
      <p className={`${HAND} text-2xl text-[#bfe2ff]/90`}>{title}</p>
      <ol
        className={`m-0 mt-5 grid list-none grid-cols-1 gap-5 p-0 min-[460px]:grid-cols-2 ${narrow ? '' : 'lg:grid-cols-4'}`}
      >
        {photos.map((photo, i) => (
          <li key={photo.src} className="group">
            <figure className="m-0">
              <div
                className="relative overflow-hidden border border-white/10 bg-black"
                style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-700 motion-safe:group-hover:scale-[1.03]"
                />
                <span className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#ffe98a] font-mono text-xs font-semibold text-[#25221b] shadow-md">
                  {i + 1}
                </span>
                {photo.pins?.map((pin) => (
                  <span
                    key={pin.label}
                    className="absolute"
                    style={{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }}
                  >
                    {/* the dot sits exactly on the point; the label floats above it */}
                    <span className="absolute left-0 top-0 flex h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 items-center justify-center">
                      <span className="absolute h-3.5 w-3.5 rounded-full bg-[#ffe98a]/50 motion-safe:animate-ping" />
                      <span className="h-2 w-2 rounded-full border border-black/30 bg-[#ffe98a]" />
                    </span>
                    <span
                      className={`absolute bottom-[10px] left-0 -translate-x-1/2 whitespace-nowrap rounded-sm bg-[#ffe98a] px-1.5 py-0.5 ${HAND} text-[13px] leading-none text-[#25221b] shadow`}
                    >
                      {pin.label}
                    </span>
                  </span>
                ))}
              </div>
              <figcaption className={`mt-2.5 ${HAND} text-lg leading-snug text-white/75`}>{photo.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </div>
  );
}
