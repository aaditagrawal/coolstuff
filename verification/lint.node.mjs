import { test } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";
import plugin from "../tools/oxlint/anti-slop/index.ts";

// Each fixture gets its own module scope. Count only the rule under test.
const cases = [
  ["no-chained-type-assertions", "x as unknown as string"],
  ["no-conditional-empty-object-spread", "const x = { ...(ok ? y : {}) }"],
  ["no-known-value-widening", "const x: unknown = { id: 1 }"],
  ["no-object-parameters", "type A = object; function f(x: A) {}"],
  ["no-object-parameters", "type A = object; type B = A; function f<A>(x: B) {}"],
  ["no-object-parameters", "type A = object; function f<A>(x: A) {}", false],
  ["no-runtime-typeof", "typeof x"],
  ["no-shape-in-symbol-names", "const mySHape = 1"],
  ["no-unknown-parameters", "function f(x: unknown) {}"],
  ["no-unknown-parameters", "function f(cause: unknown) {}", false],
  ["no-unknown-returns", "declare function f(): Promise<unknown>"],
  ["no-unknown-returns", "type A = unknown; type B = A; declare function f<A>(): B"],
  ["no-unknown-returns", "type A = unknown; declare function f<A>(): A", false],
  ["no-unknown-type-aliases", "type Input = unknown"],
  ["no-unknown-type-aliases", "type A = unknown; type B<A> = A"],
  ["no-unknown-type-aliases", "type A = unknown; type B = A", 2],
  ["no-unknown-type-aliases", "type A = unknown; type B = A; type C<A> = B", 3],
  ["no-module-mocking", "import { vi as tools } from 'vitest'; tools[`mock`]('x')"],
  ["no-reflect-get", "Reflect[`g\\x65t`]({}, 'x')"],
  ["no-reflect-get", "Reflect[get]({}, 'x')", false],
  ["no-reflect-get", "Reflect[`other`]({}, 'x')", false],
  ["no-unsafe-dictionary-type", "type Bag = Record<string, unknown>"],
  ["no-widen-then-assert", "const x: unknown = {id: 1}; x as Item"],
  ["require-safety-comment-for-type-assertion", "x as Item"],
  ["require-safety-comment-for-type-assertion", "[1] as const", false],
];

for (const [receiver, name, rule] of [
  ["Reflect", "get", "no-reflect-get"],
  ["Reflect", "apply", "no-reflect-apply"],
  ["vi", "mock", "no-module-mocking"],
  ["vi", "doMock", "no-module-mocking"],
  ["jest", "unstable_mockModule", "no-module-mocking"],
]) {
  for (const access of [`.${name}`, `["${name}"]`, "[`" + name + "`]"]) {
    const call = `${receiver}${access}('x')`;
    cases.push([rule, call], [rule, `function f(${receiver}) { ${call} }`, false]);
  }
  cases.push([rule, receiver + "[`" + name + "${suffix}`]('x')", false]);
}

const tester = new RuleTester();
for (const [rule, code, errors = 1] of cases) {
  test(`${rule}: ${code}`, () => {
    const input = { code, filename: "fixture.ts" };
    tester.run(rule, plugin.rules[rule], {
      valid: errors ? [] : [input],
      invalid: errors ? [{ ...input, errors }] : [],
    });
  });
}
