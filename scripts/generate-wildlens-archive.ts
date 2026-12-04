import { writeFileSync } from 'node:fs';
import { buildArchive } from '../lib/world/wildlens/archive';
// Explicit output; default to stdout. Never publish owner originals or visitor images.
const json = JSON.stringify(buildArchive(), null, 2) + '\n';
if (process.argv[2]) writeFileSync(process.argv[2], json, 'utf8');
else process.stdout.write(json);
