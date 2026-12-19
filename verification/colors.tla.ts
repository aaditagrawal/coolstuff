import { cssColor, DITHER_COLOR_NAMES } from "../src/lib/dither/tokens.ts";

let index = 0;

export function nextColor() {
  index = (index + 1) % DITHER_COLOR_NAMES.length;
}

export function usesNamedVariable() {
  const name = DITHER_COLOR_NAMES[index];
  const prefix = name === "ink" ? "--dither-ink" : "--dither-color-" + name;
  return cssColor(name).startsWith("var(" + prefix + ", oklch(");
}

export function preservesCssInputs() {
  return cssColor("--custom") === "var(--custom)" && cssColor("#fff") === "#fff";
}
