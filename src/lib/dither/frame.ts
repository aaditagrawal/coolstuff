// A long frame (a tab switch, a debugger) must not jump the motion.
const MAX_DELTA_MS = 100;

export function frameTiming(now: number, lastTick: number, lastDraw: number, interval: number) {
  const elapsed = Math.max(0, Math.min(now - lastTick, MAX_DELTA_MS));
  // Draw immediately on start or resume, counting only time since setup.
  if (lastDraw === -Infinity) return { elapsed, draw: elapsed };
  // A small tolerance so 60Hz screens hit 30fps evenly.
  const draw = now - lastDraw >= interval - 2 ? Math.min(now - lastDraw, MAX_DELTA_MS) : null;
  return { elapsed, draw };
}
