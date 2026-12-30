/** Small explicit installed roster, shared by the site and runtime.
 * Adding an ID requires actual geometry-owner registration in worldRenderer,
 * an evidence mapping (or explicit none), and qualification tests.
 * Installed is not the same as actual-island or visual acceptance.
 */
export const WILDLENS_INSTALLED_IDS = ['american-pika', 'snowshoe-hare', 'sea-lion', 'eagle-ray', 'sloth', 'scarlet-macaw'] as const;
export function isWildLensInstalled(id: string): boolean {
  return WILDLENS_INSTALLED_IDS.some(installed => installed === id);
}
