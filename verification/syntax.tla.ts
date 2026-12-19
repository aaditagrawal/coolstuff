import { checksAssertion, checksBinding, reports } from "./syntax.mjs";

let reported = false;
let expected = false;

export function binding(reassert: boolean, broad: boolean, immutable: boolean) {
  reported = checksBinding(reassert, broad, immutable);
  expected = broad && (!reassert || immutable);
}

export function assertion(chain: boolean, constant: boolean, documented: boolean) {
  reported = checksAssertion(chain, constant, documented);
  expected = !constant && (chain || !documented);
}

export function dictionary(
  value: "TSStringKeyword" | "TSUnknownKeyword" | "TSObjectKeyword" | "TSAnyKeyword",
) {
  reported = reports("no-unsafe-dictionary-type", {
    type: "TSTypeReference",
    typeName: { type: "Identifier", name: "Record" },
    typeArguments: { params: [{ type: "TSStringKeyword" }, { type: value }] },
    parent: { type: "Program" },
  });
  expected = value !== "TSStringKeyword";
}

export function parameter(name: "cause" | "x", broad: boolean) {
  const typeAnnotation = { type: broad ? "TSUnknownKeyword" : "TSStringKeyword" };
  reported = reports(
    "no-unknown-parameters",
    {
      type: "FunctionDeclaration",
      params: [{ type: "Identifier", name, typeAnnotation: { typeAnnotation } }],
    },
    { getText: () => name },
  );
  expected = broad && name !== "cause";
}

export function spread(left: boolean, right: boolean) {
  const empty = { type: "ObjectExpression", properties: [] };
  const other = { type: "Identifier", name: "data" };
  reported = reports("no-conditional-empty-object-spread", {
    type: "SpreadElement",
    parent: { type: "ObjectExpression" },
    argument: {
      type: "ConditionalExpression",
      consequent: left ? empty : other,
      alternate: right ? empty : other,
    },
  });
  expected = left || right;
}

export function symbol(
  type: "Identifier" | "JSXIdentifier" | "PrivateIdentifier",
  forbidden: boolean,
) {
  reported = reports("no-shape-in-symbol-names", { type, name: forbidden ? "mySHape" : "value" });
  expected = forbidden;
}

export function unary(operator: "typeof" | "void") {
  reported = reports("no-runtime-typeof", { type: "UnaryExpression", operator });
  expected = operator === "typeof";
}

export function call(method: "get" | "apply" | "mock", shadow: boolean) {
  const receiver = method === "mock" ? "vi" : "Reflect";
  const rule = method === "mock" ? "no-module-mocking" : "no-reflect-" + method;
  const scope = new Map([[receiver, { defs: [{ type: "Parameter" }] }]]);
  reported = reports(
    rule,
    {
      type: "CallExpression",
      callee: {
        type: "MemberExpression",
        computed: false,
        object: { type: "Identifier", name: receiver },
        property: { type: "Identifier", name: method },
      },
    },
    { isGlobalReference: () => !shadow, getScope: () => ({ set: scope, upper: null }) },
  );
  expected = !shadow;
}

export function matchesRule() {
  return reported === expected;
}
