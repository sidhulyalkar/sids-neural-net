import { WILDLENS_LIMITS, type WildLensCapture } from './contracts';
import { VisitorJournal } from './visitorJournal';

/** The shared contract owns limits; no storage operation runs on the renderer frame loop. */
export function createWildLensJournal() {
  return new VisitorJournal(undefined, {
    count: WILDLENS_LIMITS.maxCaptures,
    bytes: WILDLENS_LIMITS.maxJournalBytes,
    imageBytes: WILDLENS_LIMITS.maxImageBytes,
  });
}
export async function saveWildLensCapture(journal: VisitorJournal, capture: WildLensCapture): Promise<void> {
  await journal.save(capture);
}
