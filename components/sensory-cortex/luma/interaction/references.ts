export type VisitorReference = {
  url: string;
  label: string;
};

/** Visitor-facing labels for family reference links. Identical URLs collapse to one entry. */
export function visitorReferences(references: ReadonlyArray<{ url: string }>): VisitorReference[] {
  const seen = new Set<string>();
  const output: VisitorReference[] = [];
  for (const reference of references) {
    const key = reference.url.trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    output.push({ url: key, label: referenceLabel(key) });
  }
  const counts = new Map<string, number>();
  for (const entry of output) counts.set(entry.label, (counts.get(entry.label) ?? 0) + 1);
  return output.map((entry) => {
    if ((counts.get(entry.label) ?? 0) < 2) return entry;
    return { ...entry, label: `${entry.label} · ${referenceHint(entry.url)}` };
  });
}

export function referenceLabel(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return 'Reference page';
  }
  const path = parsed.pathname.toLowerCase();
  if (path.endsWith('.pdf')) return 'Manual (PDF)';
  if (path.includes('helpdesk_manual') || path.includes('user_guide') || path.includes('userguide') || path.includes('/manual') || path.includes('instruction-manual')) {
    return 'Manual';
  }
  if (path.includes('/spec')) return 'Spec sheet';
  return 'Product page';
}

function referenceHint(url: string): string {
  try {
    const path = new URL(url).pathname.replace(/\/+$/, '');
    const slug = path.split('/').filter(Boolean).at(-1) ?? path;
    return slug.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ');
  } catch {
    return url;
  }
}
