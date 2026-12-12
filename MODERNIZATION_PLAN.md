# Case v2.0.0 Modernization Plan

Modernize `case` (`nbubna/Case`) from v1.6.3 to **v2.0.0**, following the architecture, toolchain, testing, and documentation standards established in the recent `store2` v3.0.0 modernization.

---

## 1. Current State Audit

### Local & Remote Repository State

- **Branch / Commit**: Clean working tree on `master` at `b61c98d` (in sync with `origin/master`).
- **Latest Release / Tag**: `1.6.3` (2020-03-24). All commits since `1.6.3` are Dependabot lockfile bumps.
- **Default Branch**: `master` (target: `main`).
- **Remote Branches**:
  - `origin/master` (current default)
  - `origin/gh-pages` (legacy GitHub Pages site)
  - `origin/dependabot/npm_and_yarn/grunt-1.5.3` (stale)
  - `origin/dependabot/npm_and_yarn/word-wrap-1.2.4` (stale)
  - No `develop` or `main` branch existed prior to this plan.

### Legacy Codebase & Tooling Debt

- **Build System**: Grunt 1.x (`Gruntfile.js`) with `concat`, `uglify`, `jshint`, `qunit`, `clean`, `watch`, and `grunt-nuget`.
- **Tests**: QUnit + PhantomJS (`test/Case.html`, `test/Case_test.js`, plus vendored `libs/qunit/` and `libs/jquery/`).
- **CI**: `.travis.yml` targeting Node 10 (Travis CI is obsolete; no GitHub Actions workflow).
- **Source & Module Format**:
  - `src/Case.js` — single ES5 IIFE exporting via UMD-like AMD/CommonJS/global shim (`Case.default = Case`).
  - `src/toCase.js` — mutates `String.prototype` (overriding built-in `toUpperCase`/`toLowerCase` and adding `to<Type>Case`), bundled into `dist/Case.plus.js` / `dist/Case.plus.min.js`.
  - `src/component.js` — dead Component package manager entry point.
  - Deprecated `Case.squish` alias (`// TODO: Remove "squish" in a future breaking release.`).
- **TypeScript Types**: Hand-written ambient `case.d.ts` with several inaccuracies:
  - `of()` typed as returning `string` instead of `string | undefined`.
  - `type()` typed as returning `string` instead of `void` (or converter).
  - `upper`/`lower`/`capital` do not allow `null`/`undefined` for `fill` when passing `noApostrophes` (e.g. `Case.upper(str, null, true)`).
  - Missing `Case._` internal helper types and custom type extensibility.
- **Distribution**: `dist/` tracked in git; `engines.node >= 0.8.0`; no `exports` map or native ESM `.mjs` bundle.
- **Metadata / Docs Issues**:
  - `package.json` declares `"license": "(MIT OR GPL-3.0-or-later)"` while `LICENSE` is pure MIT.
  - `README.md` release history links point to `nbubna/store` instead of `nbubna/Case`.
  - No `CHANGELOG.md` or migration guide.

### Open GitHub Issues

| Issue                                           | Title                                                                       | Planned Disposition                                                                                                                                                        |
| ----------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [#54](https://github.com/nbubna/Case/issues/54) | License mismatch between npm (`MIT OR GPL-3.0-or-later`) and GitHub (`MIT`) | **Fix in 2.0.0** — standardize `package.json` `"license": "MIT"` to match `LICENSE`.                                                                                       |
| [#37](https://github.com/nbubna/Case/issues/37) | Export `.mjs` for ESM                                                       | **Fix in 2.0.0** — native ESM-only package with `exports` map, named + default exports, and Vite build.                                                                    |
| [#52](https://github.com/nbubna/Case/issues/52) | `Case.of(Case.pascal(string)) === "capital"`                                | **Fix in 2.0.0** — add options parameter `{ types?, prefer?, names?, abbreviations? }` to `Case.of()` to control candidate types and priority for ambiguous strings.       |
| [#19](https://github.com/nbubna/Case/issues/19) | Add acronym support                                                         | **Fix in 2.0.0** — add `Case.acronym(...words)` registration (with `_.acronyms`) and fix `re.relax` acronym+digit splitting (`Case.constant('useHTTP2') === 'USE_HTTP2'`). |

### Open GitHub PRs

| PR                                            | Title                                | Planned Disposition                                                                                           |
| --------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| [#53](https://github.com/nbubna/Case/pull/53) | Bump `word-wrap` from 1.2.3 to 1.2.4 | **Close** — Grunt dependency tree removed.                                                                    |
| [#48](https://github.com/nbubna/Case/pull/48) | Bump `grunt` from 1.1.0 to 1.5.3     | **Close** — Grunt removed in favor of Vite.                                                                   |
| [#38](https://github.com/nbubna/Case/pull/38) | WIP: feat: add rollup and esm        | **Close** — superseded by Vite + TypeScript + ESM v2.0.0 modernization (credit contributor in release notes). |

---

## 2. Target Architecture & Toolchain (Modeled on `store2` v3.0.0)

| Area                 | Legacy (1.6.3)                               | Modernized (2.0.0)                                                                                                                                                      |
| -------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Language             | ES5 JS + manual `case.d.ts`                  | **TypeScript-first** (`src/*.ts`) with strict compiler settings                                                                                                         |
| Typecheck & DTS      | None                                         | TypeScript 7 (`tsc --noEmit`) + `@typescript/typescript6` + `unplugin-dts` (API Extractor) emitting bundled `dist/index.d.ts`                                           |
| Bundler              | Grunt + UglifyJS                             | **Vite 8** (`vite.config.ts`) emitting ESM (`dist/Case.mjs`) + unminified/minified IIFE (`dist/Case.js`, `dist/Case.min.js`) with sourcemaps & legal banner             |
| Package Format       | CJS/UMD (`main: dist/Case.js`)               | **ESM-only** (`"type": "module"`, `"exports"` map), `dist/` untracked in git and built on publish; Node CJS works via `require(esm)`                                    |
| Node.js Support      | `>= 0.8.0`                                   | **`>= 22.12.0`** (matches `store2` 3.0.0; first Node 22 with unflagged `require(esm)` and required by Vitest 5)                                                         |
| Testing              | QUnit + PhantomJS                            | **Vitest 5** + `@vitest/coverage-v8` with **100% coverage thresholds** (lines, functions, branches, statements)                                                         |
| Lint & Format        | JSHint                                       | **`oxlint --type-aware`** (`oxlint-tsgolint`) + **`oxfmt`**                                                                                                             |
| Package Verification | None                                         | **`publint`**, **`@arethetypeswrong/cli`** (`attw --pack .` with `esm-only` profile), and **`scripts/integration-test.mjs`** (ESM/TS, CJS `require(esm)`, browser IIFE) |
| CI                   | `.travis.yml` (Node 10)                      | **GitHub Actions** (`.github/workflows/ci.yml`) on `main` & `develop` across Ubuntu (Node 22.12.0, 22, 24, 26) and Windows (Node 22)                                    |
| Default Branch       | `master`                                     | **`main`** (development on `develop`)                                                                                                                                   |
| License              | `(MIT OR GPL-3.0-or-later)` vs `LICENSE` MIT | **`MIT`** everywhere                                                                                                                                                    |

---

## 3. Proposed Source & Export Design

### Module Structure

```
src/
  types.ts        # Public interfaces & types (CaseAPI, CaseConverter, CaseInternals, CaseRegexps, CaseType, etc.)
  internals.ts    # Internal helpers (`_`: unicodes, regexps, re, types, cap, decap, deapostrophe, fill, prep, relax)
  case.ts         # Core case functions, utilities (of, flip, random, type), Case object, named + default exports
```

_(Kept lean and modular without over-fragmenting — `Case` is ~175 lines of focused string logic.)_

### Exports Strategy

- **Default export**: `Case` object (typed as an `interface CaseAPI` so TypeScript consumers can augment it with `declare module "case"` if desired, mirroring `store2`'s `Store` interface).
- **Named exports**: All built-in converters (`upper`, `lower`, `capital`, `snake`, `pascal`, `camel`, `kebab`, `header`, `constant`, `title`, `sentence`), utilities (`of`, `flip`, `random`, `type`), internals (`_`), and TypeScript types (`export type * from "./types"`).
- **Tree-shaking**: `"sideEffects": false` in `package.json` (except IIFE builds if needed, or clean `false` for pure ESM).
- **IIFE global build**: `dist/Case.js` and `dist/Case.min.js` expose `window.Case` (default export) cleanly for `<script>` / CDN consumers (no `window.Case.default` footgun — ensure Vite/Rolldown IIFE exposes `Case` directly, or use a dedicated browser entry point if mixing named + default exports).

### Breaking Changes in 2.0.0

1. **ESM-only npm distribution** (`"type": "module"`, `"exports"` map). CJS users on Node >= 22.12.0 use `require("case").default` or destructure named exports (`const { camel, snake } = require("case")`).
2. **Node.js >= 22.12.0** required.
3. **Remove `Case.squish`** (deprecated since v1.2.0 in favor of `Case.pascal`).
4. **Remove `src/component.js`** (obsolete Component package manager).
5. **Remove `src/toCase.js` & `dist/Case.plus.*`** (`String.prototype` mutation) — _subject to confirmation in Section 5_.
6. **License standardized to `MIT`** (resolves #54; removes GPL dual-license text from `package.json`).
7. **Input/TypeScript signatures tightened**:
   - `Case.of(str, ...args)` accurately returns `string | undefined` (or `BuiltInCaseType | (string & {}) | undefined`).
   - `Case.type(name, fn)` signature and return type finalized — _subject to confirmation in Section 5_.
   - Runtime still coerces `null`/`undefined`/non-strings gracefully (`s == null ? "" : String(s)`) so existing JS callers don't break on edge-case inputs tested in `outliers`, while TS signatures accept `string` (or `unknown`? Keep `string` for clean ergonomics while preserving runtime safety).
8. **`dist/` removed from git tracking** (generated during `npm run build` / publish, matching `store2`).

---

## 4. Phased Implementation Plan

### Phase 1: Repository & Toolchain Scaffolding (on `develop`)

1. Remove legacy files:
   - `Gruntfile.js`, `.jshintrc`, `src/.jshintrc`, `test/.jshintrc`, `.travis.yml`
   - `libs/` (`jquery`, `qunit`, `jquery-loader.js`)
   - `test/Case.html`, `test/Case_test.js`
   - `src/Case.js`, `src/toCase.js`, `src/component.js`, `case.d.ts`
   - Untrack `dist/` (`git rm -r dist`)
2. Configure core files matching `store2`:
   - `package.json` (`version: "2.0.0-rc1"` or `"2.0.0"`, `"type": "module"`, `"license": "MIT"`, `"engines": { "node": ">=22.12.0" }`, `"exports"`, `"files"`, scripts `build`, `verify`, `prepublishOnly`, `test`, `typecheck`, `publint`, `attw`, `integration`, `lint`, `format`, `format:check`).
   - `tsconfig.json` and `tsconfig.typecheck.json` (with `strict: true` — unlike `store2`, `Case` is small enough to be fully `strict: true` from day one!).
   - `vite.config.ts` (ESM + unminified IIFE + minified IIFE `--mode min`, sourcemaps, legal banner, `unplugin-dts` bundled declarations).
   - `vitest.config.ts` (Node environment, `@vitest/coverage-v8`, **100%** thresholds for `lines`, `functions`, `branches`, `statements`).
   - `oxlint.json` (type-aware `unicorn`, `typescript`, `vitest` plugins).
   - `.oxfmtrc.json`, `.attw.json` (`{ "profile": "esm-only" }`), `.gitattributes`, `.gitignore`.
3. Install dependencies and verify lockfile cleanliness.

### Phase 2: Native TypeScript Implementation

1. Implement `src/types.ts`, `src/internals.ts`, and `src/case.ts`.
2. Preserve 100% of core case conversion semantics (diacritics, apostrophe handling, single-letter decamelizing, lone-word prefix/suffix retention, `sentence` names & abbreviations, `title` small words at boundaries, `flip`, `random`, `of`, `type`, `_` extensibility).
3. Apply confirmed decisions for any issue fixes/features (#52, #19, #26 `useHTTP2`, `Case.type` behavior).
4. Ensure browser IIFE build (`dist/Case.js`, `dist/Case.min.js`) assigns `window.Case` directly without needing `.default`.

### Phase 3: Comprehensive Vitest Suite & 100% Coverage

1. Port all existing QUnit tests from `test/Case_test.js` into Vitest (`test/case.test.ts`):
   - Full `N x N` conversion matrix across all case types (camel, snake, kebab, upper, lower, header, sentence, capital, title, constant, pascal).
   - Case identification (`of`) across all types + priority tests + unmatched (`undefined`) cases.
   - `sentence` (names, quotes, abbreviations, empty/null).
   - `flip`, `random`, `type` (custom case registration & `of` identification).
   - All historical regression tests (#1, #7, #13, #14, #15, #16, #20, #22, #26, extra args, outliers).
2. Add targeted unit tests for every branch and helper (`_.unicodes`, `_.regexps` custom overrides, `_.cap`/`_.decap`, `_.prep` edge cases, `Case.of` with extra args, named imports vs default import).
3. Verify `npm test -- --coverage` hits **100% lines, 100% functions, 100% branches, 100% statements**.

### Phase 4: Verification Pipeline & Integration Smoke Tests

1. Add `integration/` suite modeled on `store2`:
   - `integration/npm-esm/` — TypeScript + ESM consumer testing default import, named imports, `import type`, custom `type()`, and `tsc --noEmit`.
   - `integration/cjs-require/` — Node CommonJS `require("case")` consumer verifying both `require("case").default` and named destructuring via `require(esm)`.
   - `integration/browser-script/` — HTML smoke page loading `dist/Case.min.js` and verifying `window.Case`.
   - `scripts/integration-test.mjs` running the automated integration checks (including verifying the browser IIFE executes cleanly in a VM/sandbox so it's also tested in CI!).
2. Run the full `npm run verify` gate:
   `build` -> `lint` -> `format:check` -> `typecheck` -> `publint` -> `attw` -> `test --coverage` -> `integration`.

### Phase 5: CI & Documentation Overhaul

1. Add `.github/workflows/ci.yml` targeting `[main, develop]` on Ubuntu (Node 22.12.0, 22, 24, 26) and Windows (Node 22).
2. Rewrite `README.md` (modeled on `store2`'s README):
   - Badges (GitHub Actions CI, npm version, npm downloads).
   - Highlights, Install (with collapsible CDN/CommonJS/NuGet details), Quick Start.
   - Clean API Reference tables (Foundations, Code Helpers, UI Helpers, Utilities), Custom Casing, Extending Case, TypeScript section, Release History & Migration links, MIT License.
3. Create `CHANGELOG.md`:
   - Record `2.0.0` (or `2.0.0-rc1`) changes in Keep a Changelog style.
   - Migrate full v1.0.0–v1.6.3 release history from `README.md` with corrected `https://github.com/nbubna/Case/tree/<version>` links.
4. Create `MIGRATION-v2.md`:
   - Upgrade checklist, ESM/CJS/browser import table, what changed table, breaking changes & replacements (`squish` -> `pascal`, `toCase`, `Case.type`, Node >= 22.12.0), and "Need 1.x?" note.
5. Update `CONTRIBUTING.md` (reference `main`, Node >= 22.12.0, Vite, Vitest, oxlint, oxfmt).
6. Update or remove `Case.nuspec` (based on decision in Section 5).

### Phase 6: GitHub Branch Migration & Cleanup

1. Push `develop` to `origin`.
2. Create `main` branch (or rename `master` -> `main` on GitHub via `gh api` / Settings so GitHub updates default branch and redirects cleanly), update branch protection if any, and ensure CI & docs reference `main`.
3. Close obsolete PRs (#53, #48, #38) and delete stale remote `dependabot/*` branches.
4. Close resolved issues (#54, #37, and any others resolved in 2.0.0) upon release.
5. Optionally publish `2.0.0-rc1` under the `next` npm dist-tag (mirroring `store2@3.0.0-rc1`) before promoting `2.0.0` to `latest` on `main`.

---

## 5. Finalized Decisions

All design questions have been reviewed and locked in for implementation:

1. **`toCase.js` (`String.prototype` extension) & `Case.plus` builds**:
   - **Decision**: Keep as an opt-in ESM subpath (`import "case/prototype"`) with bundled TypeScript `String` interface augmentation (`dist/prototype.d.ts`), and drop `dist/Case.plus.js` / `dist/Case.plus.min.js` IIFE builds.
2. **ESM Exports & `Case.type()` API**:
   - **Decision**: Export both `export default Case` and tree-shakeable named exports (`upper`, `lower`, `capital`, `snake`, `pascal`, `camel`, `kebab`, `header`, `constant`, `title`, `sentence`, `of`, `flip`, `random`, `type`, `acronym`, `_`). `Case.type(name, fn)` attaches `Case[name] = fn` on the default `Case` object, registers it for `Case.of`, and returns `fn`.
3. **Dist Artifact Filenames & NuGet**:
   - **Decision**: Keep `dist/Case.mjs`, `dist/Case.js`, `dist/Case.min.js` (preserving existing CDN URLs) alongside `dist/prototype.mjs` and bundled `.d.ts` declarations, and update `Case.nuspec` for v2.0.0.
4. **Feature Scope**:
   - **Decision**: Include both **#52** (`Case.of` options `{ types?, prefer?, names?, abbreviations? }` for single-word ambiguity) and **#19** (user-defined acronym support via `Case.acronym(...)` + `#26` `useHTTP2` fix) in v2.0.0 alongside #54 (MIT license), #37 (ESM), and removing `squish`/`component.js`.
5. **Versioning & Remote State**:
   - **Decision**: Version `package.json` as `2.0.0-rc1` and keep all work local on `develop` for review before pushing `develop`, renaming `master` → `main`, and closing obsolete PRs on GitHub.
