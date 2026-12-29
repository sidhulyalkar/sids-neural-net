/** Small display helpers for the ski pages, safe to use in client components. */

export function formatDate(date: string | null | undefined): string | null {
  if (!date) return null;
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function formatSeconds(s: number): string {
  if (s < 59.5) return `${Math.round(s)} s`;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.round(s % 60)).padStart(2, '0')}`;
}

/** Where a clip was: "Alta, Utah week". */
export function whereOf(clip: { place?: string | null; trip?: string | null }): string | null {
  return [clip.place, clip.trip].filter(Boolean).join(', ') || null;
}
