import { isInView } from "../src/lib/dither/intersection.ts";

let visible = false;
let latest = false;

export function observe(value: boolean) {
  visible = isInView([{ isIntersecting: value }]);
  latest = value;
}

export function crossTwice(first: boolean) {
  visible = isInView([{ isIntersecting: first }, { isIntersecting: !first }]);
  latest = !first;
}

export function followsLastObservation() {
  return visible === latest;
}
