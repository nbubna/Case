import { _, baseLowerCase, basicSymbols, escapeRegExp, sortedAcronyms } from "./internals";
import type { CaseAPI, CaseConverter, CaseOfOptions, CaseType } from "./types";

export type * from "./types";
export { _ };

export function lower(str: string, fill?: string | null, noApostrophes?: boolean): string {
  return _.fill(_.low.call(_.prep(str, fill)), fill, noApostrophes);
}

export function snake(str: string): string {
  return lower(str, "_", true);
}

export function constant(str: string): string {
  return upper(str, "_", true);
}

export function camel(str: string): string {
  const result = pascal(str);
  if (_.acronyms.size > 0) {
    for (const word of sortedAcronyms()) {
      if (result.startsWith(word)) {
        const next = result.charAt(word.length);
        if (!next || !new RegExp(`[${baseLowerCase}]`).test(next)) {
          return _.low.call(word) + result.slice(word.length);
        }
      }
    }
  }
  return _.decap(result);
}

export function kebab(str: string): string {
  return lower(str, "-", true);
}

export function dot(str: string): string {
  return lower(str, ".", true);
}

export function path(str: string): string {
  return lower(str, "/", true);
}

export function flat(str: string): string {
  return lower(str, "", true);
}

export function upper(str: string, fill?: string | null, noApostrophes?: boolean): string {
  return _.fill(_.up.call(_.prep(str, fill, false, true)), fill, noApostrophes);
}

export function capital(str: string, fill?: string | null, noApostrophes?: boolean): string {
  const capitalized = _.prep(str).replace(
    _.re.capitalize,
    (_m, border: string, letter: string) => border + _.up.call(letter),
  );
  return _.fill(_.applyAcronyms(capitalized), fill, noApostrophes);
}

export function header(str: string): string {
  return capital(str, "-", true);
}

export function pascal(str: string): string {
  const prepped = _.prep(str, false, _.acronyms.size === 0);
  if (_.acronyms.size > 0) {
    const withAcronyms = _.applyAcronyms(prepped);
    const wordRe = new RegExp(`([^${basicSymbols}]+)`, "g");
    const canonicalSet = new Set(_.acronyms.values());
    const cased = withAcronyms.replace(wordRe, (word) =>
      canonicalSet.has(word) ? word : _.cap(word),
    );
    return _.fill(cased, "", true);
  }
  return _.fill(
    prepped.replace(_.re.pascal, (_m, _border: string, letter: string) => _.up.call(letter)),
    "",
    true,
  );
}

const titleBreak = /[:;?!.\-\u2013\u2014]\s+["'(]?$/;

export function title(str: string): string {
  return capital(str).replace(_.re.improper, (small: string, _p: string, i: number, s: string) =>
    i > 0 && i < s.lastIndexOf(" ") && !titleBreak.test(s.slice(0, i)) ? _.low.call(small) : small,
  );
}

export function sentence(
  str: string,
  names?: readonly string[] | null,
  abbreviations?: readonly string[],
): string {
  let result = lower(str).replace(
    _.re.sentence,
    (_m, prelude: string, letter: string) => prelude + _.up.call(letter),
  );
  if (_.acronyms.size > 0) {
    result = _.applyAcronyms(result);
  }
  if (names) {
    for (const name of names) {
      result = result.replace(new RegExp(`\\b${escapeRegExp(lower(name))}\\b`, "g"), _.cap);
    }
  }
  if (abbreviations) {
    for (const abbr of abbreviations) {
      result = result.replace(
        new RegExp(`(\\b${escapeRegExp(lower(abbr))}\\. +)(\\w)`, "g"),
        (_m, abbrAndSpace: string, letter: string) => abbrAndSpace + _.low.call(letter),
      );
    }
  }
  return result;
}

const isOfOptions = (value: unknown): value is CaseOfOptions =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function of(str: string): CaseType | undefined;
export function of(str: string, options: CaseOfOptions): CaseType | undefined;
export function of(
  str: string,
  names?: readonly string[] | null,
  abbreviations?: readonly string[],
): CaseType | undefined;
export function of(
  str: string,
  fill?: string | null,
  noApostrophes?: boolean,
): CaseType | undefined;
export function of(str: string, ...args: unknown[]): CaseType | undefined {
  let candidates: readonly string[] = _.types;
  let callArgs: unknown[] = [str, ...args];

  if (args.length === 1 && isOfOptions(args[0])) {
    const opts = args[0];
    if (opts.types) {
      candidates = opts.types;
    } else if (opts.prefer) {
      const preferred = new Set(opts.prefer);
      candidates = [...opts.prefer, ..._.types.filter((t) => !preferred.has(t))];
    }
    callArgs =
      opts.names !== undefined || opts.abbreviations !== undefined
        ? [str, opts.names ?? null, opts.abbreviations]
        : [str];
  }

  for (const name of candidates) {
    const converter = Case[name];
    if (typeof converter === "function" && converter.apply(Case, callArgs) === str) {
      return name;
    }
  }
  return undefined;
}

export function flip(str: string): string {
  return str.replace(/\w/g, (l) => (l === _.up.call(l) ? _.low : _.up).call(l));
}

export function random(str: string): string {
  return str.replace(/\w/g, (l) => (Math.round(Math.random()) ? _.up : _.low).call(l));
}

export function type<F extends CaseConverter>(name: string, fn: F): F {
  Case[name] = fn;
  if (!_.types.includes(name)) {
    _.types.push(name);
  }
  return fn;
}

export function acronym(...words: string[]): CaseAPI {
  for (const word of words) {
    if (word) {
      _.acronyms.set(_.low.call(word), word);
    }
  }
  return Case;
}

const Case: CaseAPI = {
  _,
  of,
  flip,
  random,
  type,
  acronym,
  lower,
  snake,
  constant,
  camel,
  kebab,
  dot,
  path,
  flat,
  upper,
  capital,
  header,
  pascal,
  title,
  sentence,
};

const builtInTypes: readonly [string, CaseConverter][] = [
  ["lower", lower],
  ["snake", snake],
  ["constant", constant],
  ["camel", camel],
  ["kebab", kebab],
  ["dot", dot],
  ["path", path],
  ["flat", flat],
  ["upper", upper],
  ["capital", capital],
  ["header", header],
  ["pascal", pascal],
  ["title", title],
  ["sentence", sentence],
];

for (const [name, fn] of builtInTypes) {
  type(name, fn);
}

export default Case;
