export type BuiltInCaseType =
  | "lower"
  | "snake"
  | "constant"
  | "camel"
  | "kebab"
  | "dot"
  | "path"
  | "flat"
  | "upper"
  | "capital"
  | "header"
  | "pascal"
  | "title"
  | "sentence";

export type CaseType = BuiltInCaseType | (string & {});

export type CaseConverter = (str: string, ...args: never[]) => string;

export interface CaseOfOptions {
  /** Restrict identification to only these case types, tested in the given order. */
  types?: readonly CaseType[];
  /** Test these case types first before falling back to all remaining registered types. */
  prefer?: readonly CaseType[];
  /** Proper names to preserve when testing `sentence` case. */
  names?: readonly string[] | null;
  /** Abbreviations that end with a period without ending a sentence. */
  abbreviations?: readonly string[];
  /** Per-call acronyms to preserve (overrides globally registered `Case.acronym(...)`). */
  acronyms?: readonly string[];
}

export interface CaseRegexps {
  capitalize: RegExp;
  pascal: RegExp;
  fill: RegExp;
  sentence: RegExp;
  improper: RegExp;
  relax: RegExp;
  upper: RegExp;
  hole: RegExp;
  apostrophe: RegExp;
  room: RegExp;
}

export interface CaseInternals {
  re: CaseRegexps;
  types: string[];
  acronyms: Map<string, string>;
  unicodes: (s: string, prefix?: string) => string;
  regexps: (symbols?: string, lowers?: string, uppers?: string, impropers?: string) => CaseRegexps;
  up: (this: string) => string;
  low: (this: string) => string;
  cap: (s: string) => string;
  decap: (s: string) => string;
  deapostrophe: (s: string) => string;
  fill: (s: string, fill?: string | null, deapostrophe?: boolean) => string;
  prep: (
    s: unknown,
    fill?: string | boolean | null,
    pascal?: boolean,
    upper?: boolean,
    acronyms?: readonly string[],
  ) => string;
  relax: (match: string, before?: string, acronym?: string) => string;
  applyAcronyms: (s: string, acronyms?: readonly string[]) => string;
}

export interface CaseOfFn {
  (str: string): CaseType | undefined;
  (str: string, options: CaseOfOptions): CaseType | undefined;
  (
    str: string,
    names?: readonly string[] | null,
    abbreviations?: readonly string[],
  ): CaseType | undefined;
  (str: string, fill?: string | null, noApostrophes?: boolean): CaseType | undefined;
}

/**
 * Interface (not a type alias) so consumers can augment custom case types via
 * `declare module "case" { interface CaseAPI { myCase(str: string): string; } }`.
 */
export interface CaseAPI {
  readonly _: CaseInternals;
  upper: (str: string, fill?: string | null, noApostrophes?: boolean) => string;
  lower: (str: string, fill?: string | null, noApostrophes?: boolean) => string;
  capital: (str: string, fill?: string | null, noApostrophes?: boolean) => string;
  snake: (str: string, acronyms?: readonly string[]) => string;
  pascal: (str: string, acronyms?: readonly string[]) => string;
  camel: (str: string, acronyms?: readonly string[]) => string;
  kebab: (str: string, acronyms?: readonly string[]) => string;
  header: (str: string, acronyms?: readonly string[]) => string;
  constant: (str: string, acronyms?: readonly string[]) => string;
  dot: (str: string, acronyms?: readonly string[]) => string;
  path: (str: string, acronyms?: readonly string[]) => string;
  flat: (str: string, acronyms?: readonly string[]) => string;
  title: (str: string, acronyms?: readonly string[]) => string;
  sentence: (
    str: string,
    names?: readonly string[] | null,
    abbreviations?: readonly string[],
  ) => string;
  of: CaseOfFn;
  flip: (str: string) => string;
  random: (str: string) => string;
  type: <F extends CaseConverter>(name: string, fn: F) => F;
  acronym: (...words: string[]) => CaseAPI;
  [customType: string]: unknown;
}
