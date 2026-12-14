import {
  _,
  baseLowerCaseRe,
  escapeRegExp,
  leadingAcronymRe,
  resolveAcronyms,
  wordRe,
} from "./internals";
import type { CaseAPI, CaseConverter, CaseOfOptions, CaseType } from "./types";

export type * from "./types";
export { _ };

function lowerWith(
  str: string,
  fill?: string | null,
  noApostrophes?: boolean,
  acronyms?: readonly string[],
): string {
  return _.fill(_.low.call(_.prep(str, fill, false, false, acronyms)), fill, noApostrophes);
}

function upperWith(
  str: string,
  fill?: string | null,
  noApostrophes?: boolean,
  acronyms?: readonly string[],
): string {
  return _.fill(_.up.call(_.prep(str, fill, false, true, acronyms)), fill, noApostrophes);
}

function capitalWith(
  str: string,
  fill?: string | null,
  noApostrophes?: boolean,
  acronyms?: readonly string[],
): string {
  const capitalized = _.prep(str, undefined, false, false, acronyms).replace(
    _.re.capitalize,
    (_m, border: string, letter: string) => border + _.up.call(letter),
  );
  return _.fill(_.applyAcronyms(capitalized, acronyms), fill, noApostrophes);
}

function sentenceWith(
  str: string,
  names?: readonly string[] | null,
  abbreviations?: readonly string[],
  acronyms?: readonly string[],
): string {
  let result = lowerWith(str, undefined, undefined, acronyms).replace(
    _.re.sentence,
    (_m, prelude: string, letter: string) => prelude + _.up.call(letter),
  );
  result = _.applyAcronyms(result, acronyms);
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

export function lower(str: string, fill?: string | null, noApostrophes?: boolean): string {
  return lowerWith(str, fill, noApostrophes);
}

export function snake(str: string, acronyms?: readonly string[]): string {
  return lowerWith(str, "_", true, acronyms);
}

export function constant(str: string, acronyms?: readonly string[]): string {
  return upperWith(str, "_", true, acronyms);
}

export function camel(str: string, acronyms?: readonly string[]): string {
  const result = pascal(str, acronyms);
  const table = resolveAcronyms(acronyms);
  if (table) {
    for (const word of table.sorted) {
      if (result.startsWith(word)) {
        const next = result.charAt(word.length);
        if (!next || !baseLowerCaseRe.test(next)) {
          return _.low.call(word) + result.slice(word.length);
        }
      }
    }
  }
  const leading = leadingAcronymRe.exec(result);
  if (leading) {
    return _.low.call(leading[1]) + result.slice(leading[1].length);
  }
  return _.decap(result);
}

export function kebab(str: string, acronyms?: readonly string[]): string {
  return lowerWith(str, "-", true, acronyms);
}

export function dot(str: string, acronyms?: readonly string[]): string {
  return lowerWith(str, ".", true, acronyms);
}

export function path(str: string, acronyms?: readonly string[]): string {
  return lowerWith(str, "/", true, acronyms);
}

export function flat(str: string, acronyms?: readonly string[]): string {
  return lowerWith(str, "", true, acronyms);
}

export function upper(str: string, fill?: string | null, noApostrophes?: boolean): string {
  return upperWith(str, fill, noApostrophes);
}

export function capital(str: string, fill?: string | null, noApostrophes?: boolean): string {
  return capitalWith(str, fill, noApostrophes);
}

export function header(str: string, acronyms?: readonly string[]): string {
  return capitalWith(str, "-", true, acronyms);
}

export function pascal(str: string, acronyms?: readonly string[]): string {
  const table = resolveAcronyms(acronyms);
  const prepped = _.prep(str, false, !table, false, acronyms);
  if (table) {
    const withAcronyms = _.applyAcronyms(prepped, acronyms);
    const cased = withAcronyms.replace(wordRe, (word) =>
      table.set.has(word) ? word : _.cap(word),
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

export function title(str: string, acronyms?: readonly string[]): string {
  return capitalWith(str, undefined, undefined, acronyms).replace(
    _.re.improper,
    (small: string, _p: string, i: number, s: string) =>
      i > 0 && i < s.lastIndexOf(" ") && !titleBreak.test(s.slice(0, i))
        ? _.low.call(small)
        : small,
  );
}

export function sentence(
  str: string,
  names?: readonly string[] | null,
  abbreviations?: readonly string[],
): string {
  return sentenceWith(str, names, abbreviations);
}

const isOfOptions = (value: unknown): value is CaseOfOptions =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const acronymAwareTypes = new Set([
  "snake",
  "constant",
  "camel",
  "kebab",
  "dot",
  "path",
  "flat",
  "header",
  "pascal",
  "title",
]);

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
  let opts: CaseOfOptions | undefined;

  if (args.length === 1 && isOfOptions(args[0])) {
    opts = args[0];
    if (opts.types) {
      candidates = opts.types;
    } else if (opts.prefer) {
      const preferred = new Set(opts.prefer);
      candidates = [...opts.prefer, ..._.types.filter((t) => !preferred.has(t))];
    }
  }

  for (const name of candidates) {
    const converter = Case[name];
    if (typeof converter !== "function") {
      continue;
    }
    let result: string;
    if (opts) {
      if (name === "sentence") {
        result = sentenceWith(str, opts.names ?? null, opts.abbreviations, opts.acronyms);
      } else if (opts.acronyms !== undefined && name === "lower") {
        result = lowerWith(str, undefined, undefined, opts.acronyms);
      } else if (opts.acronyms !== undefined && name === "upper") {
        result = upperWith(str, undefined, undefined, opts.acronyms);
      } else if (opts.acronyms !== undefined && name === "capital") {
        result = capitalWith(str, undefined, undefined, opts.acronyms);
      } else if (opts.acronyms !== undefined && acronymAwareTypes.has(name)) {
        result = (converter as (s: string, acronyms?: readonly string[]) => string)(
          str,
          opts.acronyms,
        );
      } else {
        result = (converter as (s: string) => string)(str);
      }
    } else {
      result = (converter as (...a: unknown[]) => string).apply(Case, [str, ...args]);
    }
    if (result === str) {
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
