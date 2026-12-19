import { reportsAlias } from "./visitors.mjs";

let rule = "";
let expected = false;
let reported = false;

export function signature(kind: "parameter" | "return", shadow: boolean, indirect: boolean) {
  rule = kind;
  reported = reportsAlias(kind, shadow, indirect);
  // A function's type parameter can hide A at the use, never inside module alias B.
  expected = indirect || !shadow;
}

export function declaration(shadow: boolean) {
  rule = "alias";
  reported = reportsAlias(rule, shadow, false);
  expected = !shadow;
}

export function respectsLexicalScope() {
  return reported === expected;
}
