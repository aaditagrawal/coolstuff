import { noObjectParametersRule } from "../tools/oxlint/anti-slop/rules/no-object-parameters.ts";
import { noUnknownReturnsRule } from "../tools/oxlint/anti-slop/rules/no-unknown-returns.ts";
import { noUnknownTypeAliasesRule } from "../tools/oxlint/anti-slop/rules/no-unknown-type-aliases.ts";

// Supply the ESTree fields visited for `type A = ...; type B = A;` and
// either `function f<A>(x: B): B` or `type B<A> = A`. No nested scopes.
export function reportsAlias(contract, shadow, indirect) {
  const parameter = contract === "parameter";
  const alias = contract === "alias";
  const rule = alias
    ? noUnknownTypeAliasesRule
    : parameter
      ? noObjectParametersRule
      : noUnknownReturnsRule;
  let reported = false;
  const visitor = rule.createOnce({
    sourceCode: { visitorKeys: {} },
    report({ node }) {
      if (!alias || node.name === "B") reported = true;
    },
  });
  const typeParameters = shadow ? { params: [{ name: { name: "A" } }] } : null;
  const direct = { type: "TSTypeReference", typeName: { type: "Identifier", name: "A" } };
  visitor.Program({
    body: [
      {
        type: "TSTypeAliasDeclaration",
        id: { name: "A" },
        typeAnnotation: { type: parameter ? "TSObjectKeyword" : "TSUnknownKeyword" },
      },
      {
        type: "TSTypeAliasDeclaration",
        id: { name: "B" },
        typeParameters: alias ? typeParameters : null,
        typeAnnotation: direct,
      },
    ],
  });
  if (alias) return reported;
  const annotation = {
    typeAnnotation: indirect
      ? { type: "TSTypeReference", typeName: { type: "Identifier", name: "B" } }
      : direct,
  };
  visitor.FunctionDeclaration({
    type: "FunctionDeclaration",
    parent: { type: "Program" },
    typeParameters,
    params: [{ type: "Identifier", name: "x", typeAnnotation: annotation }],
    returnType: annotation,
  });
  return reported;
}
