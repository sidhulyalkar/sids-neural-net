import { z } from 'zod';
/** Only reviewed, coarse, non-identifying public artifacts belong in this contract.
 * Strict parsing rejects unexpected keys, including raw EEG, coordinates or private URLs.
 * This is NOT authentication, consent, or a complete de-identification system.
 */
export const PublicTwinSchema = z.object({
  schemaVersion: z.literal(1),
  state: z.enum(['unavailable', 'illustrative', 'reviewed-summary']),
  model: z.enum(['unfitted', 'behavior-only', 'multimodal']),
  domains: z.array(z.enum(['brain', 'body', 'shared-adventures', 'media'])).max(4),
  evidence: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]{1,64}$/),
    kind: z.enum(['illustrative', 'recorded-summary', 'validated-model']),
    domain: z.enum(['brain', 'body', 'shared-adventures', 'media']),
  }).strict()).max(100),
}).strict().superRefine((value, ctx) => {
  if (value.state !== 'reviewed-summary' && (value.model !== 'unfitted' || value.evidence.some(e => e.kind !== 'illustrative'))) {
    ctx.addIssue({ code: 'custom', message: 'Non-reviewed snapshots cannot claim personal evidence or model fitting' });
  }
  if (value.model !== 'unfitted' && !value.evidence.some(e => e.kind === 'validated-model' && e.domain === 'brain')) {
    ctx.addIssue({ code: 'custom', message: 'Fitted neural model requires validated brain-model evidence' });
  }
  if (value.state === 'unavailable' && value.evidence.length) {
    ctx.addIssue({ code: 'custom', message: 'Unavailable snapshots cannot contain evidence' });
  }
});
export const publicTwin = PublicTwinSchema.parse({
  schemaVersion: 1, state: 'illustrative', model: 'unfitted',
  domains: ['brain', 'body', 'shared-adventures', 'media'],
  evidence: [{ id: 'reversal-demo-v1', kind: 'illustrative', domain: 'brain' }],
});
