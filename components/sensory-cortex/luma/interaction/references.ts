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
  return output;
}

export function referenceLabel(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return 'Reference page';
  }
  const path = parsed.pathname.toLowerCase();
  const host = parsed.hostname.replace(/^www\./, '');
  if (path.endsWith('.pdf') || path.includes('user_guide') || path.includes('userguide') || path.includes('/um_')) {
    return `User guide (${host})`;
  }
  if (path.includes('helpdesk_manual') || path.includes('/manual')) {
    return `Manual (${host})`;
  }
  if (path.includes('/spec')) {
    return `Spec sheet (${host})`;
  }
  return `Product page (${host})`;
}
