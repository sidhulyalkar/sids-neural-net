import { runCaptureBrowserFixtures } from './wildlens-capture.browser';
import { runJournalBrowserFixtures } from './wildlens-journal.browser';

async function run() {
  const output = document.querySelector('pre')!;
  try {
    const capture = await runCaptureBrowserFixtures();
    const storage = await runJournalBrowserFixtures();
    output.textContent = JSON.stringify({ capture, storage }, null, 2);
    output.dataset.status = 'passed';
  } catch (error) {
    output.textContent = error instanceof Error ? error.stack ?? error.message : String(error);
    output.dataset.status = 'failed';
  }
}
void run();
