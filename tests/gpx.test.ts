import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseGpx, summarizeSegments } from '../src/lib/gpx';

test('Alpine Meadows Dec 13 2026 GPX matches Slopes card', () => {
  const xml = readFileSync(
    new URL('../public/trips/tahoe-dec-2026/slopes/2026-12-13-alpine-meadows.gpx', import.meta.url),
    'utf8',
  );
  const summary = summarizeSegments(parseGpx(xml));
  assert.equal(summary.runs, 11);
  assert.equal(summary.lifts, 11);
  assert.ok(Math.abs(summary.downhillMi - 11.9) < 0.05, `downhill ${summary.downhillMi}`);
  assert.ok(Math.abs(summary.longestRunMi - 1.4) < 0.05, `longest ${summary.longestRunMi}`);
  assert.ok(Math.abs(summary.tallestRunFt - 959) < 10, `tallest ${summary.tallestRunFt}`);
  assert.ok(Math.abs(summary.topSpeedMph - 40.6) < 0.1, `top ${summary.topSpeedMph}`);
  // Net-drop sum vs card 8,841 ft: within 1% (smoothing difference).
  assert.ok(Math.abs(summary.netVerticalFt - 8841) / 8841 < 0.01, `vertical ${summary.netVerticalFt}`);
});
