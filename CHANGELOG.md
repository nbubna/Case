# Changelog

All notable changes to Case. Upgrading from 1.x? See [MIGRATION-v2.md](./MIGRATION-v2.md).

## 2.0.0-rc1 - 2026-12-14

First release candidate for 2.0.0, published under the `next` dist-tag (`npm install case@next`). `npm install case` continues to install 1.6.3 until 2.0.0 is final.

### Breaking changes

- **ESM-only distribution** (`dist/Case.mjs`) with both default `Case` export and tree-shakeable named exports (`camel`, `snake`, `pascal`, `kebab`, `header`, `constant`, `upper`, `lower`, `capital`, `title`, `sentence`, `of`, `flip`, `random`, `type`, `acronym`, `_`). Browser `<script>` tags use the `dist/Case.js` / `dist/Case.min.js` IIFE builds (`window.Case`). Node CommonJS works via `require(esm)` as `require("case").default` or `const { camel } = require("case")`. Resolves [#37](https://github.com/nbubna/Case/issues/37) (thanks to `@xiaoxiangmoe` for the initial ESM discussion in [#38](https://github.com/nbubna/Case/pull/38)).
- **Node.js ≥ 22.12.0** required (the first Node 22 release where `require(esm)` works unflagged, and required by Vitest 5).
- **Removed `Case.squish`** (deprecated since v1.2.0; use `Case.pascal`).
- **Removed `src/component.js`** (Component package manager support).
- **Removed `dist/Case.plus.js` and `dist/Case.plus.min.js`**; `String.prototype` helpers moved to the opt-in ESM subpath `import "case/prototype"`.
- **Standardized license to `MIT`** in `package.json` to match `LICENSE`. Resolves [#54](https://github.com/nbubna/Case/issues/54).
- **`dist/` is no longer tracked in git** (generated via Vite on build/publish).

### Added

- **New built-in converters & utilities**: `Case.dot` (`foo.bar`), `Case.path` (`foo/bar`), `Case.flat` (`foobar`), and `Case.alternate` (`hElLo, WoRlD!`), with named exports, `Case.of()` support for `dot`/`path`/`flat`, and `case/prototype` helpers (`toDotCase`, `toPathCase`, `toFlatCase`).
- **Acronym support (`Case.acronym(...words)` + per-call `acronyms`)** — register custom acronyms globally or pass `acronyms` per call (e.g. `Case.pascal("http_client", ["HTTP"])`, `Case.of("HTTPClient", { acronyms: ["HTTP"] })`) so converters preserve and split them cleanly with cached compiled regexes. Resolves [#19](https://github.com/nbubna/Case/issues/19).
- **`Case.of()` options parameter** — pass `{ types?, prefer?, names?, abbreviations?, acronyms? }` to control candidate types, disambiguate single-word strings like `Case.of("Room", { prefer: ["pascal"] })`, or identify with a per-call acronym list (`Case.of("HTTPClient", { acronyms: ["HTTP"] })`). Resolves [#52](https://github.com/nbubna/Case/issues/52).
- **Opt-in `case/prototype` subpath** — replaces `toCase.js` / `Case.plus.js` as a typed ESM subpath (`import "case/prototype"`).
- **`Case.type(name, fn)` now returns `fn`** in addition to attaching `Case[name]` and registering the type for `Case.of()`.
- **First-class TypeScript types** — rewritten in strict TypeScript with bundled declarations (`dist/index.d.ts`, `dist/prototype.d.ts`) and augmentable `CaseAPI` interface.

### Changed

- Migrated build from Grunt/UglifyJS to **Vite 8** with sourcemaps and bundled `.d.ts` via `unplugin-dts`.
- Migrated tests from QUnit/PhantomJS to **Vitest 5** with enforced **100% coverage** thresholds (lines, functions, branches, statements).
- Replaced JSHint and Travis CI with type-aware **`oxlint`**, **`oxfmt`**, **`publint`**, **`attw`**, integration smoke tests, and **GitHub Actions CI** across Linux (Node 22.12.0, 22, 24, 26) and Windows (Node 22).
- Default branch migrated from `master` to `main`.
- **`Case.title` keeps small words capitalized after a break.** In 1.x every small word except the first and last was lowercased. A small word after `:`, `;`, `?`, `!`, `.`, `-`, an en dash, or an em dash (optionally followed by `"`, `'`, or `(`) now stays capitalized: `Case.title("hello! a new beginning")` returns `"Hello! A New Beginning"`, and `Case.title("part one - the awakening")` returns `"Part One - The Awakening"`. A comma is not a break (`Case.title("lions, tigers, and bears")` is still `"Lions, Tigers, and Bears"`).

### Fixed

- Improved `re.relax` acronym splitting so acronym + digit identifiers like `Case.constant("useHTTP2")` return `"USE_HTTP2"` (completing the [#26](https://github.com/nbubna/Case/issues/26) TODO) and leading acronyms like `Case.snake("HTTPServer")` return `"http_server"`.
- Fixed TypeScript declarations: `Case.of()` accurately returns `CaseType | undefined`, `upper`/`lower`/`capital` accept `null | undefined` for `fill`, and `Case._` is fully typed.

## Earlier releases

- 2020-03-24 [v1.6.3][] (PR #33, update license structure in `package.json` for automated checkers)
- 2019-07-26 [v1.6.2][] (PR #31, allow importing as default)
- 2019-01-11 [v1.6.1][] (PR #30, update typings to include `abbreviations` argument for `Case.sentence`)
- 2018-11-15 [v1.6.0][] (PR #29, support `abbreviations` argument for `Case.sentence` to avoid incorrect sentence ends)
- 2018-05-04 [v1.5.5][] (Fix issue #26, corner case of bad "decamelizing" of string w/number after caps)
- 2017-10-23 [v1.5.4][] (Shift order of `Case.of` tests to prioritize `'capital'` over `'header'`)
- 2017-07-11 [v1.5.3][] (`Case.of` and `to[Type]Case` functions should accept extra arguments, like the rest)
- 2017-03-09 [v1.5.2][] (add Header-Case and expose `noApostrophes` option for upper/lower/capital fns)
- 2016-11-11 [v1.4.2][] (add typings for TypeScript support)
- 2016-02-08 [v1.4.1][] (fix swallowed prefix/suffix on lone words)
- 2016-02-07 [v1.4.0][] (fix apostrophe handling)
- 2016-02-01 [v1.3.3][] (`Case.of('foo')` to return lower, not snake)
- 2015-12-02 [v1.3.2][] (fix title case when small word is first or last)
- 2015-10-27 [v1.3.0][] (`Case.kebab` and `Case.random`)
- 2015-01-28 [v1.2.1][] (fix UMD regression)
- 2015-01-27 [v1.2.0][] (deprecate squish in favor of pascal)
- 2014-10-24 [v1.1.2][] (regexps used are now extensible and support more latin diacritics)
- 2013-08-23 [v1.0.3][] (better support for Node, Component and AMD)
- 2013-06-20 [v1.0.1][] (regex improvements)
- 2013-06-10 [v1.0.0][] (public, initial)

[v1.6.3]: https://github.com/nbubna/Case/tree/1.6.3
[v1.6.2]: https://github.com/nbubna/Case/tree/1.6.2
[v1.6.1]: https://github.com/nbubna/Case/tree/1.6.1
[v1.6.0]: https://github.com/nbubna/Case/tree/1.6.0
[v1.5.5]: https://github.com/nbubna/Case/tree/1.5.5
[v1.5.4]: https://github.com/nbubna/Case/tree/1.5.4
[v1.5.3]: https://github.com/nbubna/Case/tree/1.5.3
[v1.5.2]: https://github.com/nbubna/Case/tree/1.5.2
[v1.4.2]: https://github.com/nbubna/Case/tree/1.4.2
[v1.4.1]: https://github.com/nbubna/Case/tree/1.4.1
[v1.4.0]: https://github.com/nbubna/Case/tree/1.4.0
[v1.3.3]: https://github.com/nbubna/Case/tree/1.3.3
[v1.3.2]: https://github.com/nbubna/Case/tree/1.3.2
[v1.3.0]: https://github.com/nbubna/Case/tree/1.3.0
[v1.2.1]: https://github.com/nbubna/Case/tree/1.2.1
[v1.2.0]: https://github.com/nbubna/Case/tree/1.2.0
[v1.1.2]: https://github.com/nbubna/Case/tree/1.1.2
[v1.0.3]: https://github.com/nbubna/Case/tree/1.0.3
[v1.0.1]: https://github.com/nbubna/Case/tree/1.0.1
[v1.0.0]: https://github.com/nbubna/Case/tree/1.0.0
