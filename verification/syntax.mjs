import plugin from "../tools/oxlint/anti-slop/index.ts";

const program = { type: "Program", body: [] };

// Use the actual visitor with only the parser fields and scope facts it reads.
// Each invocation represents a fresh file containing one statement.
export function reports(rule, node, sourceCode = {}) {
  let count = 0;
  const visitor = plugin.rules[rule].createOnce({
    sourceCode,
    report() {
      count++;
    },
  });
  visitor.Program?.(program);
  visitor[node.type](node);
  return count > 0;
}

export function checksBinding(reassert, broad, immutable) {
  // const/let x: unknown/string = 'x'; x as string
  const typeAnnotation = { type: broad ? "TSUnknownKeyword" : "TSStringKeyword" };
  const declaration = {
    type: "VariableDeclarator",
    end: 22,
    id: { type: "Identifier", name: "x", typeAnnotation: { typeAnnotation } },
    init: { type: "Literal", value: "x" },
    parent: { type: "VariableDeclaration", kind: immutable ? "const" : "let", parent: program },
  };
  if (!reassert) return reports("no-known-value-widening", declaration);
  const identifier = { type: "Identifier", name: "x", start: 24, end: 25 };
  const resolved = { defs: [{ type: "Variable", node: declaration }], references: [] };
  return reports(
    "no-widen-then-assert",
    {
      type: "TSAsExpression",
      start: 24,
      expression: identifier,
      typeAnnotation: { type: "TSStringKeyword" },
      parent: program,
    },
    { scopeManager: { scopes: [{ references: [{ identifier, resolved }] }] } },
  );
}

export function checksAssertion(chain, constant, documented) {
  const typeAnnotation = constant
    ? { type: "TSTypeReference", typeName: { type: "Identifier", name: "const" } }
    : { type: "TSStringKeyword" };
  const inner = {
    type: "TSAsExpression",
    typeAnnotation,
    expression: { type: "Literal", value: "x" },
  };
  const node = {
    ...inner,
    start: 30,
    parent: program,
    expression: chain ? inner : inner.expression,
  };
  if (chain) return reports("no-chained-type-assertions", node);
  return reports("require-safety-comment-for-type-assertion", node, {
    getCommentsBefore: () => (documented ? [{ value: "SAFETY: validated", end: 25 }] : []),
  });
}
