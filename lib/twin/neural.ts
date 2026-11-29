/** Deterministic, illustrative behavioral simulator. No personal calibration. */
export type Policy = { learningRate: number; sensitivity: number; perseveration: number };
export type Protocol = { trials: number; high: number; reversal: number; seed: number };
export const defaultPolicy: Policy = { learningRate: .25, sensitivity: 5, perseveration: .2 };
export const defaultProtocol: Protocol = { trials: 60, high: .8, reversal: 30, seed: 42 };
export type Trial = { index: number; choice: 0 | 1; reward: 0 | 1; probabilityA: number; rewardA: number; predictionError: number; qa: number; qb: number };
export type State = { qa: number; qb: number; previous: 0 | 1 | null };
export const initialState: State = { qa: .5, qb: .5, previous: null };
export function uniform(seed: number, index: number, stream: number): number {
  let n = (seed ^ Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(stream + 1, 0x85ebca6b)) >>> 0;
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function validateProtocol(p: Protocol, policy: Policy) {
  if (!Number.isInteger(p.trials) || p.trials < 2 || p.trials > 500 ||
      !Number.isInteger(p.reversal) || p.reversal < 1 || p.reversal >= p.trials ||
      !Number.isInteger(p.seed) || p.seed < 0 || p.seed > 4294967295 ||
      !Number.isFinite(p.high) || p.high < .5 || p.high > 1 ||
      !Number.isFinite(policy.learningRate) || policy.learningRate < 0 || policy.learningRate > 1 ||
      !Number.isFinite(policy.sensitivity) || policy.sensitivity < 0 || policy.sensitivity > 20 ||
      !Number.isFinite(policy.perseveration) || Math.abs(policy.perseveration) > 5) throw new RangeError('Invalid protocol or policy');
}
export function probabilityA(state: State, policy: Policy) {
  const repeat = state.previous === null ? 0 : state.previous === 0 ? 1 : -1;
  return 1 / (1 + Math.exp(-(policy.sensitivity * (state.qa - state.qb) + policy.perseveration * repeat)));
}
export function step(state: State, index: number, protocol: Protocol, policy: Policy, forcedChoice?: 0 | 1): { state: State; trial: Trial } {
  validateProtocol(protocol, policy);
  if (!Number.isInteger(index) || index < 0 || index >= protocol.trials) throw new RangeError('Invalid trial');
  if (forcedChoice !== undefined && forcedChoice !== 0 && forcedChoice !== 1) throw new RangeError('Invalid choice');
  const p = probabilityA(state, policy);
  const choice = forcedChoice ?? (uniform(protocol.seed, index, 0) < p ? 0 : 1);
  const rewardA = index < protocol.reversal ? protocol.high : 1 - protocol.high;
  const reward = uniform(protocol.seed, index, 1 + choice) < (choice === 0 ? rewardA : 1 - rewardA) ? 1 : 0;
  const predictionError = reward - (choice === 0 ? state.qa : state.qb);
  const qa = state.qa + (choice === 0 ? policy.learningRate * predictionError : 0);
  const qb = state.qb + (choice === 1 ? policy.learningRate * predictionError : 0);
  return { state: { qa, qb, previous: choice }, trial: { index, choice, reward, probabilityA: p, rewardA, predictionError, qa, qb } };
}
export function simulate(protocol: Protocol, policy: Policy): Trial[] {
  validateProtocol(protocol, policy);
  let state = initialState;
  return Array.from({ length: protocol.trials }, (_, index) => {
    const result = step(state, index, protocol, policy);
    state = result.state;
    return result.trial;
  });
}
export function score(trials: Trial[]) {
  return trials.reduce((total, trial) => total + trial.reward, 0);
}
export const networkNodes = [
  { id: 'frontal', name: 'Frontal', position: [-1.5, .65, 0] as [number, number, number] },
  { id: 'premotor', name: 'Premotor', position: [-.65, 1, .3] as [number, number, number] },
  { id: 'sensorimotor', name: 'Sensorimotor', position: [.15, 1.05, .3] as [number, number, number] },
  { id: 'parietal', name: 'Parietal', position: [.85, .65, 0] as [number, number, number] },
  { id: 'occipital', name: 'Occipital', position: [1.5, .1, 0] as [number, number, number] },
  { id: 'temporal', name: 'Temporal', position: [.15, -.55, .65] as [number, number, number] },
  { id: 'association', name: 'Association', position: [-.25, .1, -.65] as [number, number, number] },
] as const;
export const illustrativeEdges = [[0,1],[0,6],[1,2],[2,3],[3,4],[3,6],[4,5],[5,6],[1,5]] as const;
