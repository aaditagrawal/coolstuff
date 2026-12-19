// Fixed stillTime, visible, nonzero speed. Track the frame's identity, not pixels.
let animate = true;
let reduced = false;
let hasRun = false;
let still = true;

export function draw() {
  if (!animate || reduced) return;
  hasRun = true;
  still = false;
}

export function render(enabled: boolean, prefersReduced: boolean) {
  // useFrameLoop dispatches the still callback only when its effect reruns.
  const rerun = enabled !== animate || prefersReduced !== reduced;
  animate = enabled;
  reduced = prefersReduced;
  const isStatic = reduced || !animate;
  if (rerun && isStatic && (reduced || !hasRun)) still = true;
}

export function preferenceOverridesHold() {
  return !reduced || still;
}
