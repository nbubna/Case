# Migrating from Case 1.x to 2.0.0

Case **2.0.0** is a native TypeScript rewrite with first-class types, ESM-only distribution, acronym support, and `Case.of()` disambiguation options. The core conversion API is unchanged. See the [CHANGELOG](./CHANGELOG.md) for the full list of additions and fixes.

## Checklist

- [ ] Run on **Node.js ≥ 22.12.0** (earlier Node versions are no longer supported).
- [ ] Use ESM imports: `import Case from "case"` or named imports `import { camel, snake } from "case"`. From CommonJS, use `require("case").default` or destructure named exports (`const { camel } = require("case")`).
- [ ] Replace any `Case.squish(...)` calls with `Case.pascal(...)`.
- [ ] If you used `dist/Case.plus.js` or `src/toCase.js` for `String.prototype` methods, switch to `import "case/prototype"`.
- [ ] Update TypeScript code that assumed `Case.of()` always returned `string` — it now accurately returns `CaseType | undefined`.

## Trying the release candidates

Release candidates are published under the `next` dist-tag, so `npm install case` keeps installing 1.x until 2.0.0 is final:

```sh
npm install case@next
```

## Imports

| Use case                              | 2.0.0                                                                         |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| ESM / bundler (default)               | `import Case from "case"`                                                     |
| ESM / bundler (named, tree-shakeable) | `import { camel, snake, of } from "case"`                                     |
| TypeScript types                      | Shipped automatically via `dist/index.d.ts` and `dist/prototype.d.ts`         |
| `String.prototype` helpers            | `import "case/prototype"`                                                     |
| Node CommonJS                         | `const Case = require("case").default` or `const { camel } = require("case")` |
| Browser `<script>`                    | `dist/Case.min.js` → `window.Case`                                            |
| CDN                                   | `dist/Case.min.js` on jsDelivr / unpkg (same URLs as 1.x)                     |

Every entry point is listed in `package.json` `exports`; deep imports outside those subpaths are unsupported.

## What changed

| Area                       | 1.x                                                               | 2.0.0                                                                         |
| -------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Distribution               | UMD/CJS (`dist/Case.js`)                                          | **ESM** (`dist/Case.mjs`) + browser IIFE (`dist/Case.js`, `dist/Case.min.js`) |
| Entry                      | `main: "dist/Case.js"`                                            | `main` / `module` → `"./dist/Case.mjs"`                                       |
| Types                      | Root `case.d.ts`                                                  | `./dist/index.d.ts` (rolled up) + `./dist/prototype.d.ts`                     |
| `String.prototype` helpers | `dist/Case.plus.js` / `src/toCase.js`                             | Opt-in ESM subpath `case/prototype`                                           |
| Deprecated `Case.squish`   | Alias for `Case.pascal`                                           | Removed (use `Case.pascal`)                                                   |
| License                    | `(MIT OR GPL-3.0-or-later)` in `package.json`, `MIT` in `LICENSE` | `MIT` everywhere                                                              |
| Node.js                    | `>= 0.8.0`                                                        | `>= 22.12.0`                                                                  |

## Behavioral improvements to note

- **New built-in converters**: Added `Case.dot` (`foo.bar`), `Case.path` (`foo/bar`), and `Case.flat` (`foobar`) with named exports, `Case.of()` support, and `case/prototype` helpers.
- **Acronym + digit splitting**: `Case.constant("useHTTP2")` now returns `"USE_HTTP2"` (was `"USE_HTT_P2"`), and `Case.snake("HTTPServer")` returns `"http_server"` (was `"httpserver"`).
- **Acronym support**: Pass per-call acronyms as a second argument (e.g. `Case.pascal("http_client", ["HTTP"])`, `Case.of("HTTPClient", { acronyms: ["HTTP"] })`) or register them globally with `Case.acronym("HTTP", "API", "OAuth")`. No acronyms are registered by default.
- **`Case.of()` disambiguation**: Default priorities are unchanged (`Case.of("Room")` still returns `"capital"`), and you can now pass `{ prefer: ["pascal"] }` or `{ types: ["camel", "pascal", "snake"] }` when you need deterministic handling for ambiguous single-word strings.
- **`Case.type(name, fn)`**: Still attaches `Case[name] = fn` and registers `name` for `Case.of()`, and now returns `fn` instead of `undefined`.

## Verify your upgrade

1. Install `case@next` (or `case@2`) and run your test suite.
2. If you use CommonJS, confirm you access `.default` or named exports.
3. Replace any `Case.squish` or `Case.plus` references.

## Need 1.x?

Stay on **1.6.3** if you need a bare `require("case")` returning the `Case` object directly without `.default`, need `dist/Case.plus.js`, or cannot move to Node.js 22.12 or later.
