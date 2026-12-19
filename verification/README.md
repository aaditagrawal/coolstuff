# Bounded checks for Cool Stuff

TLA-ts 0.0.22 reported 22 failing traces across seven safety properties before the fixes. All 14 properties pass afterwards. These are ten independent searches, not a proof of the whole application.

## Reproduce the searches

Use Node with native TypeScript support (tested on 26.15.1) and Bun (tested on 1.4.4). From the PR branch, run the following in a clean checkout. `3ee464d` is the pre-fix checkpoint: it adds the harness and extracts the existing decisions from `228da37` without correcting them. The original commit alone has no models.

```sh
git switch --detach 3ee464d282cad1b38e0fc73787092e82e341108a
bun install --frozen-lockfile
for model in verification/*.tla.ts; do
  npx --yes tla@0.0.22 "$model" -noTE -continue
  echo "$model exit=$?"
done
bun test verification/dither.test.mjs
node --test verification/lint.node.mjs
git switch -
bun install --frozen-lockfile
bun run verify
bun run test
```

Run the failing commands separately, without `set -e`. `-continue` enumerates violations within a model, but a multi-file invocation stops at the first failing file. The six failing models exit 12. All other checks exit 0 except the two pre-fix regression suites (3/9 and 10/60 failures). Oxlint's RuleTester needs Node, not Bun, and a system that allows its large virtual address reservation.

## What was checked

Counts are generated states / distinct states / depth. Every search emptied its queue. No fairness or search constraints were added. The inputs and invariants are the same on both revisions. Only the `tilt` and `static` model transitions changed alongside the React code.

| Model                               | Before   | After    | Scope                                                                                                                              |
| ----------------------------------- | -------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [aliases](aliases.tla.ts)           | 91/9/2   | 71/7/2   | Three real rule visitors, two module aliases, direct/indirect references and one optional type parameter                           |
| [catalog](catalog.tla.ts)           | 21/20/20 | 21/20/20 | All 20 project IDs unique and nonempty, published URL prefixes HTTPS                                                               |
| [colors](colors.tla.ts)             | 9/8/8    | 9/8/8    | `cssColor` for all eight names, `--custom` and `#fff`                                                                              |
| [contexts](contexts.tla.ts)         | 145/18/5 | 145/18/5 | Model of eight slots: seven fixed visible owners and two contenders, both observer orders, budget and visible priority             |
| [frame](frame.tla.ts)               | 91/9/2   | 71/7/2   | `frameTiming`, 40 ms interval, first timestamps 9/10/26/110/111 ms, later 37/38/40/100/150 ms                                      |
| [intersection](intersection.tla.ts) | 17/4/2   | 9/2/2    | `isInView`, one target, one entry or two opposite crossings in chronological order                                                 |
| [methods](methods.tla.ts)           | 313/13/2 | 169/7/2  | `staticMethodName`, six names × dot, quoted, simple template or interpolated template                                              |
| [static](static.tla.ts)             | 52/12/4  | 44/10/4  | React effect model, visible shader, fixed FPS and still time, positive time advance, both flags independently toggled              |
| [syntax](syntax.tla.ts)             | 169/4/3  | 169/4/3  | Twelve real visitors, 42 input tuples: bindings, assertions, dictionaries, parameters, spreads, names, unary expressions and calls |
| [tilt](tilt.tla.ts)                 | 31/11/5  | 15/5/3   | Model of two mounted touch cards, first selected, arbitrary ticks and taps, no mouse, effects settled between steps                |

## Counterexamples mapped to source

The checker's `ProgramCode` locations are generated TLA+. The file and line numbers below refer to the original TypeScript at `228da37`. Follow each action from the initial state, left to right. Repeated paths can share a cause.

| Property                      | Steps and old result                                                                                                                                                                                                                           | Original decision                                                                                                                                             |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `followsLastObservation` (2)  | Start hidden. `crossTwice(false)` delivers `[false,true]` but yields false; `crossTwice(true)` delivers `[true,false]` but yields true.                                                                                                        | `motion.ts:51`, `shader.tsx:471,484` read the first entry for motion, context proximity and screen priority.                                                  |
| `monotonicClock` (1)          | Start at 10 ms. `firstFrame(9)` subtracts 1 ms from motion and reports 100 ms drawn.                                                                                                                                                           | `motion.ts:126-132` uses the frame timestamp against `performance.now()` without a lower bound.                                                               |
| `onlyActiveTimeIsDrawn` (2)   | Start at 10 ms. `firstFrame(10)` and `firstFrame(26)` each report 100 ms instead of 0 and 16 ms.                                                                                                                                               | `motion.ts:127,134-137` subtracts negative infinity on start/resume. `shader.tsx:660-665` accumulates that delta.                                             |
| `preferenceOverridesHold` (2) | Start animated. `draw` → `render(false,false)` holds the moving frame → either `render(false,true)` or `render(true,true)` keeps it despite reduced motion. Arguments are animate, reduced.                                                    | `motion.ts:112-120,142` sees no change to either derived flag, so `shader.tsx:660-667` never gets the still callback.                                         |
| `respectsLexicalScope` (3)    | `signature("parameter",true,true)` and `signature("return",true,true)`: define `A` as `object` or `unknown`, `B = A`, then `f<A>` using `B`. Both miss a diagnostic. `declaration(true)`: `type A = unknown; type B<A> = A` wrongly reports B. | `no-object-parameters.ts:80` and `no-unknown-returns.ts:75` carry function scope into module aliases. `no-unknown-type-aliases.ts:60` ignores B's own binder. |
| `staticNamesAgree` (6)        | `template(name,false)` returns null for each of `get`, `apply`, `mock`, `doMock`, `unstable_mockModule`, `other`. The last is a resolver control, not a banned method.                                                                         | `reflect-method.ts:33` and `no-module-mocking.ts:56` only recognize quoted computed strings. A template with no interpolation has the same fixed value.       |

`inactiveCardsAreFlat` accounts for six more traces. Card 0 starts selected. `tick` rotates the selected card (`tilt-card.tsx:92-101`); `touch(i)` toggles selection (`:161-166`). Cleanup (`:104-108`) stops the old timer without undoing its transform.

1. `tick → touch(1)` leaves 0 tilted.
2. `tick → touch(1) → tick` leaves both tilted, 1 selected.
3. `tick → touch(1) → touch(1)` leaves 0 tilted with neither selected.
4. `touch(1) → tick → touch(0)` leaves 1 tilted.
5. `tick → touch(1) → tick → touch(0)` leaves both tilted, 0 selected.
6. `touch(1) → tick → touch(0) → touch(0)` leaves 1 tilted with neither selected.

## Fidelity and limits

The syntax and alias models call production visitors with partial ESTree objects and explicit scope facts. RuleTester independently parses 60 fixtures across all 15 rules. The dither suite also exercises all 4,180 matrix cells and GLSL helper deduplication. TLA-ts cannot execute host `atob` for blue noise or run the native Oxlint parser, so those are runtime checks.

For the React models, replay the shortest tilt path on a touch device and inspect the first card's inline transform after switching: it must return to `scale(1)` with zero rotation. For static motion, mount a visible `DitherShader` with `stillTime={12}`, let `u_time` advance, set `animate={false}`, then enable reduced motion. The held uniform must return to 12. These checks exercise the implementation separately from the models.

The searches do not cover arbitrary ASTs or bindings, JS host scheduling, observer delivery after unmount, multiple eviction candidates, WebGL failures, shader pixels, JSX layout, external link availability or progress over time. They establish safety only within the listed bounds.
