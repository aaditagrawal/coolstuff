import { strict as assert } from "node:assert";
import { test } from "node:test";
import { frameTiming } from "../src/lib/dither/frame.ts";
import { withoutSharedHelpers } from "../src/lib/dither/glsl.ts";
import { isInView } from "../src/lib/dither/intersection.ts";
import {
  DITHER_MATRICES,
  getThresholdMap,
  isInked,
  thresholdAt,
} from "../src/lib/dither/matrices.ts";

test("an observer delivery reflects its last crossing", () => {
  const enter = { isIntersecting: true };
  const leave = { isIntersecting: false };
  assert.equal(isInView([]), false);
  assert.equal(isInView([leave, enter]), true);
  assert.equal(isInView([enter, leave]), false);
  assert.equal(isInView([leave, enter, leave, enter]), true);
});

test("starting and resuming charge only the active part of the first frame", () => {
  assert.deepEqual(frameTiming(26, 10, -Infinity, 40), { elapsed: 16, draw: 16 });
  assert.deepEqual(frameTiming(10, 10, -Infinity, 40), { elapsed: 0, draw: 0 });
  assert.deepEqual(frameTiming(230, 10, -Infinity, 40), { elapsed: 100, draw: 100 });
});

test("a stale rAF timestamp never reverses motion", () => {
  assert.deepEqual(frameTiming(9, 10, -Infinity, 40), { elapsed: 0, draw: 0 });
});

test("the cap allows 2 ms of scheduling jitter, and clips long frames", () => {
  assert.deepEqual(frameTiming(37, 16, 0, 40), { elapsed: 21, draw: null });
  assert.deepEqual(frameTiming(38, 16, 0, 40), { elapsed: 22, draw: 38 });
  assert.deepEqual(frameTiming(160, 38, 38, 40), { elapsed: 100, draw: 100 });
});

for (const matrix of DITHER_MATRICES) {
  test(`${matrix} tiles and has evenly distributed ranks`, () => {
    const { size, steps } = getThresholdMap(matrix);
    const counts = new Map();
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const value = thresholdAt(matrix, x, y);
        assert.equal(thresholdAt(matrix, x - size, y + size), value);
        assert.equal(isInked(matrix, x, y, 0), false);
        assert.equal(isInked(matrix, x, y, 1), true);
        counts.set(value, (counts.get(value) ?? 0) + 1);
      }
    }
    for (let rank = 0; rank < steps; rank++) {
      assert.equal(counts.get((rank + 0.5) / steps), (size * size) / steps);
    }
  });
}

test("shader helper deduplication preserves differences and directives", () => {
  const helper = "float f() { return 1.; }";
  const different = "float f() { return 2.; }";
  assert.equal(withoutSharedHelpers(helper, "float f(){ /* test */return 1.;}"), "");
  assert.equal(withoutSharedHelpers(helper, different), different);
  assert.equal(withoutSharedHelpers("#define X\n" + helper, helper), helper);
});
