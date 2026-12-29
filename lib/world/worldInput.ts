/** Pure keyboard-target policy for the world renderer.
 *
 * Movement keys must survive HUD focus changes: when the land nav unmounts
 * as snorkeling starts, focus falls to <body> and a canvas-only guard makes
 * WASD/arrows silently dead until the canvas is clicked. Accept keys from
 * the canvas, body, or anywhere inside the world host — but never from a
 * text field, and never steal Space/Enter activation from a focused button.
 */
export type WorldKeyTarget = {
  isCanvas: boolean;
  isBody: boolean;
  insideHost: boolean;
  isEditable: boolean;
  isButton: boolean;
};

export function worldKeyTargetAcceptable(
  target: WorldKeyTarget,
  key: string,
): boolean {
  if (target.isEditable) return false;
  if (!target.isCanvas && !target.isBody && !target.insideHost) return false;
  const k = key.toLowerCase();
  if (target.isButton && (k === " " || k === "enter")) return false;
  return true;
}

/** A click-to-move destination that a swim step cannot progress toward must
 * be dropped, or it overrides keyboard input every frame at the shoreline. */
export function shouldClearSwimDestination(args: {
  hasDestination: boolean;
  blocked: boolean;
  divingExitBlocked: boolean;
}): boolean {
  return args.hasDestination && (args.blocked || args.divingExitBlocked);
}
