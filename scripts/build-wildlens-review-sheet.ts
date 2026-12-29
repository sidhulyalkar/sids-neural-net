import { readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { resolve, relative, isAbsolute, sep } from 'node:path';
import { wildAnimals } from '../src/data/wildAnimals';
import { validateReviewManifest, renderReviewSheet } from './wildlens-review-sheet.mjs';

const [manifestPath, screenshotRoot, outputPath] = process.argv.slice(2);
if (!manifestPath || !screenshotRoot || !outputPath) throw new Error('Usage: node --import tsx scripts/build-wildlens-review-sheet.ts manifest.json screenshot-directory output.html');
if (statSync(manifestPath).size > 512 * 1024) throw new Error('Manifest exceeds 512 KiB');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const errors = validateReviewManifest(manifest, wildAnimals.map(a => a.id));
if (errors.length) throw new Error(errors.join('\n'));
const root = realpathSync(screenshotRoot);
const names = Object.fromEntries(wildAnimals.map(a => [a.id, a.commonName]));
const cache = new Map<string, { uri: string; width: number; height: number }>();
let total = 0;
let embeddedBytes = 0;
const MAX_IMAGE = 4 * 1024 * 1024;
const MAX_TOTAL = 64 * 1024 * 1024;
const signature = Buffer.from([137,80,78,71,13,10,26,10]);
function imageFor(path: string) {
  const cached = cache.get(path);
  if (cached) {
    embeddedBytes += Math.ceil((cached.uri.length - 'data:image/png;base64,'.length) * 3 / 4);
    if (embeddedBytes > MAX_TOTAL) throw new Error('Embedded screenshot limit exceeded');
    return cached;
  }
  const real = realpathSync(resolve(root, path));
  const rel = relative(root, real);
  if (!rel || rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) throw new Error('Screenshot escapes root: ' + path);
  const info = statSync(real);
  if (!info.isFile() || info.size < 33 || info.size > MAX_IMAGE || total + info.size > MAX_TOTAL) throw new Error('Screenshot size or total limit exceeded: ' + path);
  const data = readFileSync(real);
  if (data.length !== info.size || !data.subarray(0,8).equals(signature) || data.readUInt32BE(8) !== 13 || data.toString('ascii',12,16) !== 'IHDR') throw new Error('Invalid PNG header: ' + path);
  const width = data.readUInt32BE(16), height = data.readUInt32BE(20);
  if (!width || !height || width > 4096 || height > 4096) throw new Error('PNG dimensions exceed limit: ' + path);
  total += data.length;
  embeddedBytes += data.length;
  if (embeddedBytes > MAX_TOTAL) throw new Error('Embedded screenshot limit exceeded');
  const image = { uri: 'data:image/png;base64,' + data.toString('base64'), width, height };
  cache.set(path, image);
  return image;
}
const html = renderReviewSheet(manifest, imageFor, names);
writeFileSync(outputPath, html, { encoding: 'utf8', flag: 'wx' });
console.log('Wrote offline review sheet for ' + manifest.animals.length + ' archive entries; ' + cache.size + ' screenshots. No release acceptance inferred.');
