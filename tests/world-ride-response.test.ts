import assert from 'node:assert/strict';
import test from 'node:test';
import { stepTravel, type Travel } from '../lib/world/activities';
import { ScooterSimulation, neutral } from '../lib/world/scooter/simulation';
import {
  boardPoint,
  idleSkimHeat,
  pickupSkimBoard,
  startSkimRide,
  stepSkimHeat,
  northShoreZ,
} from '../lib/world/skimboarding';

const rates = [20, 30, 60, 120];
const flat = { height: () => 0, rails: [], limit: 100 };
const back = { x: 0, z: -1 };
const skate = (): Travel => ({ point: { x: -6, z: 40 }, speed: 7, heading: { x: 0, z: 1 } });

test('opposite skate input brakes to a stop before departure in reverse', () => {
  for (const hz of rates) {
    let rider = skate();
    for (let i = 0; i < hz; i++) rider = stepTravel(rider, back, 1 / hz, 'skate', [], false, null, 0, () => 0);
    assert.ok(Math.abs(rider.speed - 2) < 1e-8);
    assert.ok(rider.heading.z > 0.99);
    for (let i = 0; i < hz; i++) rider = stepTravel(rider, back, 1 / hz, 'skate', [], false, null, 0, () => 0);
    assert.ok(rider.heading.z < -0.99 && rider.speed > 3);
    assert.equal(stepTravel(skate(), back, 1 / hz, 'skate', [], false, null, 0.8, () => 0).speed, 7);
  }
});

test('scooter scrub is symmetric, fixed-tick stable and reset clears the carve', () => {
  function run(hz: number, steer: number) {
    const sim = new ScooterSimulation(flat);
    sim.state.speed = 7;
    for (let i = 0; i < hz; i++) sim.advance(1 / hz, { ...neutral, steer });
    const speed = sim.state.speed;
    sim.reset();
    assert.equal(sim.state.lean, 0);
    assert.equal(sim.state.speed, 0);
    return speed;
  }
  const straight = run(60, 0),
    turn = run(60, 1);
  assert.ok(straight - turn > 0.15 && straight - turn < 0.37);
  for (const hz of rates) assert.equal(run(hz, -1), turn);
});

const p = boardPoint(1);
const ride = () => startSkimRide(pickupSkimBoard(p, 1, idleSkimHeat()), p, 9, { x: 0, z: 1 });
test('skim edge rolls through neutral, independent of render rate', () => {
  for (const hz of rates) {
    let h = ride(),
      point = p;
    for (let i = 1; i <= hz / 2; i++) ({ heat: h, point } = stepSkimHeat(h, point, 1 / hz, i / hz, 1, false));
    assert.equal(h.phase, 'riding');
    assert.ok(Math.abs(Math.atan2(h.heading.x, h.heading.z) - 1.75 * (0.5 - (1 - Math.exp(-6)) / 12)) < 1e-7);
    assert.ok((stepSkimHeat(h, point, 1 / hz, 0.5 + 1 / hz, -1, false).heat.edge ?? 0) > 0);
    assert.equal(stepSkimHeat(h, point, 0, 0.5, 0, false).heat.edge, h.edge);
  }
});
test('skim drag responds to dry sand and vanishes during flight', () => {
  const wet = { x: 0, z: northShoreZ(0) };
  const dry = { x: 0, z: wet.z - 5 };
  const h = ride();
  const speed = (point: typeof wet) => stepSkimHeat(h, point, 0.05, 0, 0, false).heat.speed;
  assert.ok(speed(dry) < speed(wet));
  const air = { ...h, air: 2, flightY: 10, verticalSpeed: 1 };
  for (const pump of [true, false]) assert.equal(stepSkimHeat(air, dry, 0.05, 0, 1, pump).heat.speed, h.speed);
});
