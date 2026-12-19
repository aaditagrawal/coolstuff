import { frameTiming } from "../src/lib/dither/frame.ts";

let elapsed = 0;
let drawn: number | null = 0;
let expected: number | null = 0;

// The rAF timestamp can precede the performance.now() sampled at setup.
export function firstFrame(now: 9 | 10 | 26 | 110 | 111) {
  const frame = frameTiming(now, 10, -Infinity, 40);
  elapsed = frame.elapsed;
  drawn = frame.draw;
  expected = now <= 10 ? 0 : now >= 110 ? 100 : now - 10;
}

export function laterFrame(now: 37 | 38 | 40 | 100 | 150) {
  const frame = frameTiming(now, 16, 0, 40);
  elapsed = frame.elapsed;
  drawn = frame.draw;
  expected = now < 38 ? null : now > 100 ? 100 : now;
}

export function monotonicClock() {
  return elapsed >= 0 && elapsed <= 100;
}

export function onlyActiveTimeIsDrawn() {
  return drawn === expected;
}
