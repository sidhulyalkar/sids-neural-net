import { readFileSync } from 'node:fs';
import { wildAnimals } from '../src/data/wildAnimals';
import { REGIONS } from '../lib/world/model';
import manifest from '../docs/world/wildlens/encounter-plan.json';
import { auditEncounterPlan, auditReadiness } from './wildlens-qualification.mjs';

const plan = auditEncounterPlan(wildAnimals, manifest.plans, REGIONS.map(r => r.id));
const evidencePath = process.argv[2];
const sha = process.argv[3];
if (evidencePath && !sha) throw new Error('Supply evidence JSON path and exact candidate SHA');
const readiness = evidencePath ? auditReadiness(wildAnimals, JSON.parse(readFileSync(evidencePath, 'utf8')), sha) : null;
process.stdout.write(JSON.stringify({ plan, readiness }, null, 2) + '\n');
if (plan.errors.length || readiness?.errors.length) process.exitCode = 1;
