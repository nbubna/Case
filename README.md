# Case

An extensible string utility for converting, identifying, and flipping string case.

[![CI](https://github.com/nbubna/Case/actions/workflows/ci.yml/badge.svg)](https://github.com/nbubna/Case/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/case.svg)](https://www.npmjs.com/package/case)
[![npm downloads](https://img.shields.io/npm/dm/case.svg)](https://www.npmjs.com/package/case)

## Highlights

- **Convert cleanly between any cases** — each converter first "undoes" prior case manipulations before applying the target case.
- **Built-in helpers for code & UI** — `upper`, `lower`, `capital`, `snake`, `pascal`, `camel`, `kebab`, `header`, `constant`, `dot`, `path`, `flat`, `title`, and `sentence`.
- **Identify, flip, and randomize** — detect string case with `Case.of()` (with priority/candidate options for ambiguous single words), reverse case with `Case.flip()`, or randomize with `Case.random()`.
- **Acronyms & extensibility** — register domain acronyms (`Case.acronym("HTTP", "API", "OAuth")`) or custom case types (`Case.type("pascalSnake", fn)`).
- **Zero dependencies, TypeScript-first & ESM** — tree-shakeable named exports, default `Case` export, bundled `.d.ts` declarations, and browser IIFE builds.

## Install

Install the 2.0.0 release candidate from the `next` dist-tag. `npm install case` keeps installing **1.6.3** until 2.0.0 is final.

```sh
npm install case@next
```

> **ESM only · Node ≥ 22.12.0** — `import Case from "case"` or `import { camel, snake } from "case"`. Upgrading from 1.x? See [MIGRATION-v2.md](./MIGRATION-v2.md).

<details>
<summary>Other delivery options (CDN / script tag, CommonJS, NuGet)</summary>

- **CDN / `<script>` tag** (attaches `window.Case`):
  ```html
  <!-- jsDelivr (release candidate; drop @next once 2.0.0 is latest) -->
  <script src="https://cdn.jsdelivr.net/npm/case@next/dist/Case.min.js"></script>
  <!-- or unpkg -->
  <script src="https://unpkg.com/case@next/dist/Case.min.js"></script>
  ```
  Unminified build is also available at `dist/Case.js`.
- **Node CommonJS** (Node ≥ 22.12.0 via [`require(esm)`](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require)):
  ```js
  const Case = require("case").default;
  // or destructure named exports directly:
  const { camel, snake } = require("case");
  ```
- **NuGet**:
  ```powershell
  Install-Package Case
  ```
  Package page: [nuget.org/packages/Case](https://www.nuget.org/packages/Case/)

</details>

## Quick Start

```js
import Case, { camel, snake, title, of } from "case";

Case.upper("foo_bar"); // 'FOO BAR'
Case.lower("fooBar"); // 'foo bar'
Case.capital("foo_v_bar"); // 'Foo V Bar'

snake("Foo bar!"); // 'foo_bar'
camel("foo, bar"); // 'fooBar'
title("foo v. bar"); // 'Foo v. Bar'
of("foo_bar"); // 'snake'
```

## API Reference

Each conversion function first "undoes" previous case manipulations before applying the desired case.

### Foundations

| Function                                   | Example                     | Result        |
| ------------------------------------------ | --------------------------- | ------------- |
| `Case.upper(str, fill?, noApostrophes?)`   | `Case.upper("foo_bar")`     | `'FOO BAR'`   |
| `Case.lower(str, fill?, noApostrophes?)`   | `Case.lower("fooBar")`      | `'foo bar'`   |
| `Case.capital(str, fill?, noApostrophes?)` | `Case.capital("foo_v_bar")` | `'Foo V Bar'` |

### Code Helpers

| Function             | Example                      | Result              |
| -------------------- | ---------------------------- | ------------------- |
| `Case.snake(str)`    | `Case.snake("Foo bar!")`     | `'foo_bar'`         |
| `Case.pascal(str)`   | `Case.pascal("foo.bar")`     | `'FooBar'`          |
| `Case.camel(str)`    | `Case.camel("foo, bar")`     | `'fooBar'`          |
| `Case.kebab(str)`    | `Case.kebab("Foo? Bar.")`    | `'foo-bar'`         |
| `Case.header(str)`   | `Case.header("fooBar=")`     | `'Foo-Bar'`         |
| `Case.constant(str)` | `Case.constant("Foo-Bar")`   | `'FOO_BAR'`         |
| `Case.dot(str)`      | `Case.dot("userAccountId")`  | `'user.account.id'` |
| `Case.path(str)`     | `Case.path("userAccountId")` | `'user/account/id'` |
| `Case.flat(str)`     | `Case.flat("userAccountId")` | `'useraccountid'`   |

### UI Helpers

| Function                                     | Example                                         | Result                     |
| -------------------------------------------- | ----------------------------------------------- | -------------------------- |
| `Case.title(str)`                            | `Case.title("foo v. bar")`                      | `'Foo v. Bar'`             |
|                                              | `Case.title("hello! a new beginning")`          | `'Hello! A New Beginning'` |
| `Case.sentence(str, names?, abbreviations?)` | `Case.sentence('"foo!" said bar', ["Bar"])`     | `'"Foo!" said Bar'`        |
|                                              | `Case.sentence("the 12 oz. can", null, ["oz"])` | `'The 12 oz. can'`         |

`Case.title` lowercases small words (`a`, `of`, `the`, …) unless they are first, last, or follow a break (`:`, `;`, `?`, `!`, `.`, or a dash). A comma does not start a new title.

`Case.sentence(str, names, abbreviations)` accepts an array of proper names that should be capitalized regardless of location in the sentence, plus an optional list of abbreviations (words that end in a period without ending a sentence).

### Custom Casing

```js
Case.lower("FOO-BAR", "."); // 'foo.bar'
Case.upper("Foo? Bar.", "__"); // 'FOO__BAR'
Case.capital("fooBar", " + "); // 'Foo + Bar'

Case.lower("Don't keep 'em!", "/", true); // 'dont/keep/em'
Case.capital("'ello, world.", null, true); // 'Ello, World.'
```

`Case.upper`, `Case.lower`, and `Case.capital` accept an optional `fill` string that replaces non-alphanumeric separator characters, and an optional `noApostrophes` boolean indicating whether apostrophes should be stripped (`true`) or preserved (`false`). Programmatic case helpers (`snake`, `kebab`, `pascal`, `camel`, `constant`, `header`, `dot`, `path`, `flat`) strip apostrophes automatically, while user-facing helpers (`title`, `sentence`) keep them.

### Utilities

```js
Case.of("foo"); // 'lower'
Case.of("foo_bar"); // 'snake'
Case.of("Foo v Bar"); // 'title'
Case.of("foo_ Bar"); // undefined

Case.of("Hello there, Bob!", ["Bob"]); // 'sentence'
Case.of("Room"); // 'capital'
Case.of("Room", { prefer: ["pascal"] }); // 'pascal'
Case.of("Room", { types: ["camel", "pascal", "snake"] }); // 'pascal'

Case.flip("FlipMe"); // 'fLIPmE'
Case.flip("TEST THIS!"); // 'test this!'

Case.alternate("Hello, World!"); // 'hElLo, WoRlD!'

Case.random("Hello!"); // e.g. 'hElLO!'
```

- `Case.of(str[, options | names, abbreviations | fill, noApostrophes])` — identifies the case of a string, returning `undefined` if it does not match a known type. Pass an options object `{ types?, prefer?, names?, abbreviations?, acronyms? }` to restrict candidate types or override priority for ambiguous single-word strings (such as `"Room"` matching both `capital` and `pascal`).
- `Case.flip(str)` — reverses the case of letters with no other changes.
- `Case.alternate(str)` — alternates the case of letters (`hElLo, WoRlD!`) with no other changes.
- `Case.random(str)` — randomizes the case of letters with no other changes.

### Acronyms

Pass per-call acronyms as a second argument (or via `Case.of(str, { acronyms })`), or register domain-specific acronyms globally with `Case.acronym(...words)`:

```js
// Per-call (isolated, overrides global acronyms; pass [] to opt out)
Case.pascal("http_client", ["HTTP"]); // 'HTTPClient'
Case.camel("get_oauth_token", ["OAuth"]); // 'getOAuthToken'
Case.of("HTTPClient", { acronyms: ["HTTP"] }); // 'pascal'

// Or register globally across all converters
Case.acronym("HTTP", "API", "OAuth", "iOS");

Case.pascal("http_client"); // 'HTTPClient'
Case.camel("http_client"); // 'httpClient'
Case.camel("get_http_client"); // 'getHTTPClient'
Case.capital("oauth_token"); // 'OAuth Token'
Case.pascal("ios_app"); // 'iOSApp'
Case.snake("HTTPAPI"); // 'http_api'
```

Registered acronyms live in `Case._.acronyms` (`Map<string, string>`), so you can remove individual entries or call `Case._.acronyms.clear()` to reset.

### Extending Case

```js
const pascalSnake = Case.type("pascalSnake", (s) => Case.capital(s, "_", true));

pascalSnake("foo bar"); // 'Foo_Bar'
Case.pascalSnake("foo bar"); // 'Foo_Bar'
Case.of("Foo_Bar"); // 'pascalSnake'
```

`Case.type(name, fn)` registers a custom converter for `Case.of()`, attaches it to the `Case` object (`Case[name]`), and returns `fn`.

### Optional `String.prototype` Helpers (`case/prototype`)

If you previously used `Case.plus.js` / `toCase.js` to call methods directly on strings, import the opt-in `case/prototype` subpath:

```js
import "case/prototype";

"this_is_nice".toCamelCase(); // 'thisIsNice'
"best_case_ever".toCapitalCase(". "); // 'Best. Case. Ever'
"i'm not sure".toUpperCase("/", true); // 'IM/NOT/SURE'
```

> **Use at your own risk:** `case/prototype` modifies `String.prototype` globally, including overriding native `toUpperCase` and `toLowerCase`.

## TypeScript

`case` is written in TypeScript and ships bundled declarations for both `"case"` and `"case/prototype"`.

```ts
import Case, { camel, of, type } from "case";
import type { CaseOfOptions } from "case";

const opts: CaseOfOptions = { prefer: ["pascal"] };
const kind = of("Room", opts); // CaseType | undefined

// Augment CaseAPI if you attach custom types to the Case object:
declare module "case" {
  interface CaseAPI {
    pascalSnake(str: string): string;
  }
}

type("pascalSnake", (s) => Case.capital(s, "_", true));
Case.pascalSnake("hello world"); // typed as string
```

## Release History & Migration

- See [CHANGELOG.md](./CHANGELOG.md) for release notes.
- See [MIGRATION-v2.md](./MIGRATION-v2.md) if upgrading from 1.x.

## License

MIT
