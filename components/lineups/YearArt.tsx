import type { Theme } from '@/src/data/lineups';

/** Small seeded random, so every year's art is the same on every visit. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * The backdrop of one year's flyer, drawn in SVG from the year's theme. Purely decorative.
 * Motion is CSS-only and switched off under prefers-reduced-motion (see .year-art in globals.css).
 */
export function YearArt({ year, theme, density = 1 }: { year: number; theme: Theme; density?: number }) {
  const r = rng(year * 97);
  const a = theme.accent;
  const ink = theme.ink;
  const W = 300;
  const H = 400;
  const n = (k: number) => Math.max(3, Math.round(k * density));
  let body: React.ReactNode = null;

  switch (theme.art) {
    case 'tape': {
      body = (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={0} y={250 + i * 18} width={W} height={9} fill={i % 2 ? ink : a} opacity={0.12 + i * 0.03} />
          ))}
          {[95, 205].map((cx) => (
            <g key={cx} className="year-art-spin" style={{ transformOrigin: `${cx}px 330px` }}>
              <circle cx={cx} cy={330} r={34} fill="none" stroke={a} strokeWidth={2} opacity={0.5} />
              {[0, 60, 120].map((d) => (
                <line key={d} x1={cx} y1={330} x2={cx + 30 * Math.cos((d * Math.PI) / 180)} y2={330 + 30 * Math.sin((d * Math.PI) / 180)} stroke={a} strokeWidth={3} opacity={0.5} />
              ))}
            </g>
          ))}
        </>
      );
      break;
    }
    case 'road': {
      body = (
        <>
          <rect x={0} y={250} width={W} height={150} fill={a} opacity={0.08} />
          {Array.from({ length: 14 }, (_, i) => (
            <line key={i} x1={150} y1={250} x2={-200 + i * 50} y2={400} stroke={a} strokeWidth={1} opacity={0.35} />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={`d${i}`} className="year-art-drift" x={148 - i * 1.5} y={262 + i * i * 4.2} width={4 + i * 3} height={3 + i * 2} fill={ink} opacity={0.5} />
          ))}
          <circle cx={150} cy={250} r={40} fill={a} opacity={0.25} />
        </>
      );
      break;
    }
    case 'sunset': {
      body = (
        <>
          <circle cx={150} cy={300} r={110} fill={a} opacity={0.55} />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={0} y={240 + i * 13} width={W} height={2 + i * 0.9} fill={theme.bg} />
          ))}
          <rect x={0} y={330} width={W} height={70} fill={theme.bg} opacity={0.9} />
        </>
      );
      break;
    }
    case 'mainstage': {
      body = (
        <>
          {Array.from({ length: n(9) }, (_, i) => {
            const ang = -70 + (140 / (n(9) - 1)) * i;
            const x = 150 + 520 * Math.sin((ang * Math.PI) / 180);
            const y = 400 - 520 * Math.cos((ang * Math.PI) / 180);
            return <polygon key={i} className="year-art-sweep" style={{ animationDelay: `${i * 0.4}s`, transformOrigin: '150px 400px' }} points={`146,400 154,400 ${x + 18},${y} ${x - 18},${y}`} fill={i % 3 ? a : ink} opacity={0.13} />;
          })}
          <rect x={60} y={360} width={180} height={40} fill={a} opacity={0.25} />
        </>
      );
      break;
    }
    case 'sunrise': {
      body = (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <circle key={i} cx={150} cy={420} r={50 + i * 38} fill="none" stroke={a} strokeWidth={1.2} opacity={0.5 - i * 0.05} />
          ))}
          <circle cx={150} cy={420} r={70} fill={a} opacity={0.35} />
        </>
      );
      break;
    }
    case 'aurora': {
      body = (
        <>
          {Array.from({ length: n(5) }, (_, i) => {
            const y0 = 120 + i * 45;
            const d = `M0 ${y0} C 80 ${y0 - 60 - r() * 40}, 200 ${y0 + 50}, 300 ${y0 - 30 - r() * 30} L300 ${y0 + 40} C 200 ${y0 + 90}, 90 ${y0 - 10}, 0 ${y0 + 50} Z`;
            return <path key={i} className="year-art-drift" style={{ animationDelay: `${i * 1.3}s` }} d={d} fill={i % 2 ? a : ink} opacity={0.09 + (i % 3) * 0.04} />;
          })}
          {Array.from({ length: n(40) }, (_, i) => (
            <circle key={`s${i}`} cx={r() * W} cy={r() * 160} r={r() * 1.2 + 0.3} fill={ink} opacity={0.5} />
          ))}
        </>
      );
      break;
    }
    case 'stream': {
      body = (
        <>
          {Array.from({ length: 50 }, (_, i) => (
            <rect key={i} x={0} y={i * 8} width={W} height={1} fill={ink} opacity={0.05} />
          ))}
          {Array.from({ length: n(24) }, (_, i) => {
            const h = 20 + r() * 110;
            return <rect key={`b${i}`} className="year-art-eq" style={{ animationDelay: `${(i % 7) * 0.17}s`, transformOrigin: `0 400px` }} x={6 + i * (288 / n(24))} y={400 - h} width={(288 / n(24)) * 0.6} height={h} fill={a} opacity={0.35} />;
          })}
          <circle cx={286} cy={60} r={4} fill="#ff3b3b" className="year-art-blink" />
        </>
      );
      break;
    }
    case 'return': {
      body = (
        <>
          <rect x={95} y={190} width={110} height={210} fill={a} opacity={0.18} />
          <rect x={110} y={205} width={80} height={195} fill={a} opacity={0.22} />
          {Array.from({ length: n(30) }, (_, i) => (
            <circle key={i} className="year-art-rise" style={{ animationDelay: `${r() * 6}s` }} cx={110 + r() * 80} cy={260 + r() * 140} r={1 + r() * 2} fill={ink} opacity={0.5} />
          ))}
        </>
      );
      break;
    }
    case 'heat': {
      body = (
        <>
          <defs>
            <radialGradient id={`heat-${year}`} cx="50%" cy="100%" r="80%">
              <stop offset="0%" stopColor={a} stopOpacity={0.6} />
              <stop offset="100%" stopColor={theme.bg} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={0} y={0} width={W} height={H} fill={`url(#heat-${year})`} />
          {Array.from({ length: n(10) }, (_, i) => (
            <path key={i} className="year-art-drift" style={{ animationDelay: `${i * 0.5}s` }} d={`M${i * 32} 400 q 10 -40 0 -80 q -10 -40 0 -80`} stroke={ink} strokeWidth={1} fill="none" opacity={0.12} />
          ))}
        </>
      );
      break;
    }
    case 'toxic': {
      body = (
        <>
          {Array.from({ length: 16 }, (_, i) => (
            <line key={`v${i}`} x1={i * 20} y1={0} x2={i * 20} y2={H} stroke={a} strokeWidth={0.5} opacity={0.12} />
          ))}
          {Array.from({ length: 21 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 20} x2={W} y2={i * 20} stroke={a} strokeWidth={0.5} opacity={0.12} />
          ))}
          <path d={`M0 378 ${Array.from({ length: 30 }, (_, i) => `L${i * 10 + 10} ${378 + (i % 2 ? 1 : -1) * (4 + r() * 16)}`).join(' ')}`} stroke={a} strokeWidth={2} fill="none" opacity={0.7} />
          {Array.from({ length: n(7) }, (_, i) => {
            const x = 20 + r() * 260;
            const len = 30 + r() * 70;
            return <path key={`d${i}`} className="year-art-drip" style={{ animationDelay: `${i * 0.7}s` }} d={`M${x - 4} 0 L${x - 4} ${len} a4 4 0 0 0 8 0 L${x + 4} 0 Z`} fill={a} opacity={0.35} />;
          })}
        </>
      );
      break;
    }
    case 'wonk': {
      body = (
        <>
          {Array.from({ length: n(9) }, (_, i) => {
            const y = 60 + i * 40;
            let d = `M -10 ${y}`;
            for (let x = 0; x <= 320; x += 20) d += ` Q ${x - 10} ${y + (r() > 0.5 ? 18 : -18)} ${x} ${y + (r() - 0.5) * 8}`;
            return <path key={i} className="year-art-wobble" style={{ animationDelay: `${i * 0.3}s` }} d={d} stroke={i % 2 ? a : ink} strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.22} />;
          })}
        </>
      );
      break;
    }
    case 'wobble': {
      body = (
        <>
          {Array.from({ length: n(12) }, (_, i) => {
            const y = 130 + i * 22;
            const amp = 4 + i * 2.2;
            const f = 1 + (i % 4);
            const pts = Array.from({ length: 61 }, (_, k) => `${k * 5},${(y + amp * Math.sin((k / 60) * Math.PI * 2 * f)).toFixed(1)}`).join(' ');
            return <polyline key={i} className="year-art-wobble" style={{ animationDelay: `${i * 0.15}s` }} points={pts} stroke={i % 3 === 0 ? ink : a} strokeWidth={1.4} fill="none" opacity={0.3} />;
          })}
        </>
      );
      break;
    }
    case 'now': {
      body = (
        <>
          {Array.from({ length: 15 }, (_, row) =>
            Array.from({ length: 12 }, (_, col) => (
              <circle key={`${row}-${col}`} cx={12 + col * 25} cy={50 + row * 25} r={r() > 0.82 ? 2.4 : 1} fill={r() > 0.85 ? a : ink} opacity={0.35} />
            )),
          )}
          <rect className="year-art-blink" x={250} y={360} width={12} height={20} fill={a} />
        </>
      );
      break;
    }
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="year-art absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
      {body}
    </svg>
  );
}
