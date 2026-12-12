---
title: Case
---

<link rel="stylesheet" href="stylesheets/demo.css?v=3">

<div class="case-badges">
  <a href="https://github.com/nbubna/Case/actions/workflows/ci.yml"><img src="https://github.com/nbubna/Case/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/case"><img src="https://img.shields.io/npm/v/case.svg" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/case"><img src="https://img.shields.io/npm/dm/case.svg" alt="npm downloads"></a>
  <a class="case-gh-link" href="https://github.com/nbubna/Case">View on GitHub →</a>
</div>

<div class="case-install-grid">
  <div><strong>Install (1.6.3)</strong><code>npm install case</code></div>
  <div><strong>2.0.0 RC (ESM · Node ≥ 22.12)</strong><code>npm install case@next</code></div>
  <div><strong>Browser</strong><span><a href="https://unpkg.com/case/dist/Case.min.js">Case.min.js</a> · <a href="https://unpkg.com/case/dist/Case.js">Case.js</a></span></div>
  <div><strong>NuGet</strong><code>Install-Package Case</code></div>
</div>

<div class="case-callout">
  <strong>Upgrading from 1.x?</strong> See the <a href="https://github.com/nbubna/Case/blob/main/MIGRATION-v2.md">migration guide</a> and <a href="https://github.com/nbubna/Case/blob/main/CHANGELOG.md">changelog</a>. Version 2.0.0 is an ESM-only TypeScript rewrite requiring Node.js ≥ 22.12.0.
</div>

[NuGet]: http://nuget.org/packages/Case/
[min]: https://unpkg.com/case/dist/Case.min.js
[full]: https://unpkg.com/case/dist/Case.js
[npm]: https://www.npmjs.com/package/case
[source]: https://github.com/nbubna/Case
[changelog]: https://github.com/nbubna/Case/blob/main/CHANGELOG.md
[migration]: https://github.com/nbubna/Case/blob/main/MIGRATION-v2.md

## Try It

<div id="case-demo"></div>
<script src="Case.min.js"></script>
<script src="demo.js?v=2"></script>

## Usage

```javascript
import Case, { camel, snake, title, of } from "case";

Case.upper("foo_bar");     // 'FOO BAR'
Case.capital("foo_v_bar"); // 'Foo V Bar'
snake("Foo bar!");         // 'foo_bar'
camel("foo, bar");         // 'fooBar'
title("foo v. bar");       // 'Foo v. Bar'
of("foo_bar");             // 'snake'
```

In a browser `<script>` tag, use the `Case` global:

```html
<script src="https://unpkg.com/case/dist/Case.min.js"></script>
<script>Case.camel("foo_bar"); // 'fooBar'</script>
```

Node CommonJS (via `require(esm)`):

```javascript
const Case = require("case").default;
const { camel } = require("case");
```

## Documentation
Each of the following functions will first "undo" previous case manipulations
before applying the desired case to the given string.

### Foundations
```javascript
Case.upper('foo_bar')     -> 'FOO BAR'
Case.lower('fooBar')      -> 'foo bar'
Case.capital('foo_v_bar') -> 'Foo V Bar'
```

### Code Helpers
```javascript
Case.snake('Foo bar!')   -> 'foo_bar'
Case.pascal('foo.bar')   -> 'FooBar'
Case.camel('foo, bar')   -> 'fooBar'
Case.kebab('Foo? Bar.')  -> 'foo-bar'
Case.header('fooBar=')   -> 'Foo-Bar'
Case.constant('Foo-Bar') -> 'FOO_BAR'
```

### UI Helpers
```javascript
Case.title('foo v. bar')                          -> 'Foo v. Bar'
Case.sentence('"foo!" said bar', ['Bar'])         -> '"Foo!" said Bar'
Case.sentence('the 12 oz. can', null, ['oz'])     -> 'The 12 oz. can'
```
`Case.sentence(str, names, abbreviations)` accepts an array of proper names that should be
capitalized regardless of location in the sentence, and an optional list of abbreviations
(words that end in a period without ending a sentence). This is useful when dealing with
input generated with capslock on (i.e. everything my grandma types).

### Custom Casing
```javascript
Case.lower('FOO-BAR', '.')                  -> 'foo.bar'
Case.upper('Foo? Bar.', '__')               -> 'FOO__BAR'
Case.capital('fooBar', ' + ')               -> 'Foo + Bar'

Case.lower("Don't keep 'em!", "/", true)    -> 'dont/keep/em'
Case.capital("'ello, world.", null, true)   -> 'Ello, World.'
```
`Case.upper`, `Case.lower`, and `Case.capital` accept an optional `fill` value that replaces
any characters which are not letters and numbers. All three also accept a third optional
boolean indicating whether apostrophes should be stripped (`true`) or kept (`false`).
Programmatic case helpers (snake, kebab, pascal, camel, constant) strip apostrophes, while
user-facing ones (title, sentence) keep them.

### Acronyms
```javascript
Case.acronym("HTTP", "API", "OAuth", "iOS");

Case.pascal("http_client")     -> 'HTTPClient'
Case.camel("get_http_client")  -> 'getHTTPClient'
Case.capital("oauth_token")    -> 'OAuth Token'
Case.constant("useHTTP2")      -> 'USE_HTTP2'
```

### Extending Case
```javascript
const bang = Case.type('bang', (s) => Case.upper(s, '!') + '!');
bang('bang')            -> 'BANG!'
Case.bang('bang')       -> 'BANG!'
Case.of('TEST!THIS!')   -> 'bang'
```
`Case.type(name, fn)` attaches `fn` as `Case[name]`, registers it for `Case.of`, and returns `fn`.

### Utilities
```javascript
Case.of('foo')                              -> 'lower'
Case.of('foo_bar')                          -> 'snake'
Case.of('Foo v Bar')                        -> 'title'
Case.of('foo_ Bar')                         -> undefined

Case.of('Room')                             -> 'capital'
Case.of('Room', { prefer: ['pascal'] })     -> 'pascal'
Case.of('Room', { types: ['camel', 'pascal'] }) -> 'pascal'

Case.flip('FlipMe')                         -> 'fLIPmE'
Case.random('Hello!')                       -> 'hElLO!' (random)
```
* `Case.of(str[, options])`: identifies the case of a string, returns `undefined` if it doesn't match a known type. Options `{ types, prefer, names, abbreviations }` control candidate types and priority for ambiguous strings.
* `Case.flip(str)`: reverses the case of letters, no other changes
* `Case.random(str)`: randomizes the case of letters, no other changes

### String prototype helpers (opt-in)
```javascript
import "case/prototype";

"this_is_nice".toCamelCase();              // 'thisIsNice'
"i'm not sure".toUpperCase("/", true);     // 'IM/NOT/SURE'
```
This modifies `String.prototype` globally (including `toUpperCase` and `toLowerCase`), so use it at your own risk.

### TypeScript
Declarations ship with the package for both `case` and `case/prototype`:

```typescript
import Case, { of } from "case";
import type { CaseOfOptions } from "case";

const opts: CaseOfOptions = { prefer: ["pascal"] };
const kind = of("Room", opts); // CaseType | undefined
```

## Release History
* 2026-12-12 **v2.0.0-rc1** (release candidate, `npm install case@next`): TypeScript rewrite, ESM-only, acronyms, `Case.of` options, `case/prototype`. See the [changelog][changelog].
* 2020-03-24 [v1.6.3][] (license structure in `package.json`)
* 2019-07-26 [v1.6.2][] (allow importing as default)
* 2019-01-11 [v1.6.1][] (typings for `abbreviations` in `Case.sentence`)
* 2018-11-15 [v1.6.0][] (`abbreviations` argument for `Case.sentence`)
* 2018-05-04 [v1.5.5][] (fix corner case of decamelizing a string with a number after caps)
* 2017-10-23 [v1.5.4][] (prioritize `capital` over `header` in `Case.of`)
* 2017-07-11 [v1.5.3][] (`Case.of` and `to[Type]Case` accept extra arguments)
* 2017-03-09 [v1.5.2][] (Header-Case and `noApostrophes` option)
* 2016-11-11 [v1.4.2][] (TypeScript typings)
* 2016-02-08 [v1.4.1][] (fix swallowed prefix/suffix on lone words)
* 2016-02-07 [v1.4.0][] (fix apostrophe handling)
* 2016-02-01 [v1.3.3][] (`Case.of('foo')` returns `lower`)
* 2015-12-02 [v1.3.2][] (fix title case when small word is first or last)
* 2015-10-27 [v1.3.0][] (`Case.kebab` and `Case.random`)
* 2015-01-28 [v1.2.1][] (fix UMD regression)
* 2015-01-27 [v1.2.0][] (deprecate squish in favor of pascal)
* 2014-10-24 [v1.1.2][] (extensible regexps, more Latin diacritics)
* 2013-08-23 [v1.0.3][] (better Node, Component and AMD support)
* 2013-06-20 [v1.0.1][] (regex improvements)
* 2013-06-10 [v1.0.0][] (initial)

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

## Source & License
[Source on GitHub][source] · MIT License
