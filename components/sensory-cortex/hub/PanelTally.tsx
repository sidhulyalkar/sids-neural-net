function hexPoints(cx: number, cy: number, radius: number): string {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ');
}

/** A count of panels, not a floor plan. Positions in the row are typographic. */
export function PanelTally({ count, caption }: { count: number; caption: string }) {
  const radius = 9;
  const gap = 8;
  const step = radius * 2 + gap;
  const width = count > 0 ? radius * 2 + (count - 1) * step : 0;
  const height = radius * 2;

  return (
    <figure className="mt-6 max-w-full">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        className="block h-auto w-full max-w-[12.5rem]"
      >
        {Array.from({ length: count }, (_, index) => (
          <polygon
            key={index}
            points={hexPoints(radius + index * step, radius, radius - 0.5)}
            fill="none"
            stroke="#66e3ff"
            strokeWidth="1"
          />
        ))}
      </svg>
      <figcaption className="mt-3 max-w-sm text-sm leading-6 text-text-secondary">{caption}</figcaption>
    </figure>
  );
}
