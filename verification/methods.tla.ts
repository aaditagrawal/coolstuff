import type { ESTree } from "@oxlint/plugins";
import { staticMethodName } from "../tools/oxlint/anti-slop/shared/static-method.ts";

type Name = "get" | "apply" | "mock" | "doMock" | "unstable_mockModule" | "other";
let expected: string | null = null;
let actual: string | null = null;

// RuleTester runs these projections against complete parser nodes too.
export function dot(name: Name) {
  expected = name;
  // SAFETY: Non-computed public property, omitting the receiver and source positions.
  actual = staticMethodName({
    computed: false,
    property: { type: "Identifier", name },
  } as ESTree.MemberExpression);
}

export function bracket(name: Name) {
  expected = name;
  // SAFETY: String literal, omitting the receiver and source positions.
  actual = staticMethodName({
    computed: true,
    property: { type: "Literal", value: name },
  } as ESTree.MemberExpression);
}

export function template(name: Name, dynamic: boolean) {
  expected = dynamic ? null : name;
  // SAFETY: Only the expression count and first cooked string affect static resolution.
  actual = staticMethodName({
    computed: true,
    property: {
      type: "TemplateLiteral",
      expressions: dynamic ? [{ type: "Identifier", name: "suffix" }] : [],
      quasis: dynamic
        ? [{ value: { cooked: name } }, { value: { cooked: "" } }]
        : [{ value: { cooked: name } }],
    },
  } as ESTree.MemberExpression);
}

export function staticNamesAgree() {
  return actual === expected;
}
