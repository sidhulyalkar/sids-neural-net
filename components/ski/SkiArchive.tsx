'use client';

import { useMemo, useState } from 'react';
import type { SkiClip } from '@/src/data/ski';
import { categoryFor } from '@/src/data/skiCategories';
import { ClipCard } from './ClipCard';

const PAGE = 12;
export function SkiArchive({ clips }: { clips: SkiClip[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('picks');
  const [limit, setLimit] = useState(PAGE);
  const labels = useMemo(() => [...new Set(clips.flatMap(c => c.labels))], [clips]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = clips.filter(c => (!category || c.labels.includes(category)) &&
      (!q || [c.title, c.place, c.trip, c.date, ...c.labels.map(l => categoryFor(l).title)].filter(Boolean).join(' ').toLowerCase().includes(q)));
    if (sort === 'newest') result.sort((a,b) => (b.date ?? '').localeCompare(a.date ?? '') || a.rank - b.rank);
    else if (sort === 'longest') result.sort((a,b) => b.durationS - a.durationS || a.rank - b.rank);
    return result;
  }, [clips, query, category, sort]);
  return (
    <div>
      <div className="mb-5 grid gap-3 rounded-sm border border-white/10 bg-black/20 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <label className="grid gap-1 text-xs text-white/65">Search archive
          <input value={query} onChange={e => { setQuery(e.target.value); setLimit(PAGE); }} placeholder="Mountain, date, category…" className="min-w-0 rounded border border-white/15 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-white/40 focus-visible:outline-cyan" />
        </label>
        <label className="grid gap-1 text-xs text-white/65">Category
          <select value={category} onChange={e => { setCategory(e.target.value); setLimit(PAGE); }} className="rounded border border-white/15 bg-[#090f17] px-3 py-2 text-sm text-white">
            <option value="">All categories</option>
            {labels.map(l => <option key={l} value={l}>{categoryFor(l).title}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-xs text-white/65">Sort
          <select value={sort} onChange={e => { setSort(e.target.value); setLimit(PAGE); }} className="rounded border border-white/15 bg-[#090f17] px-3 py-2 text-sm text-white">
            <option value="picks">Owner's order</option><option value="newest">Newest first</option><option value="longest">Longest first</option>
          </select>
        </label>
      </div>
      <p aria-live="polite" className="mb-5 font-mono text-xs text-white/55">Showing {Math.min(limit, matches.length)} of {matches.length} clips</p>
      {matches.length ? <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
        {matches.slice(0,limit).map(clip => <ClipCard key={clip.id} clip={clip} />)}
      </div> : <p className="border border-white/10 p-5 text-sm text-white/65">No matching clips. Try another filter.</p>}
      {limit < matches.length && <button type="button" onClick={() => setLimit(n => n + PAGE)} className="mx-auto mt-7 block rounded border border-white/20 px-6 py-3 text-sm text-white hover:border-cyan">Show more clips</button>}
    </div>
  );
}
