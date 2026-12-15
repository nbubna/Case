import type { CaseInternals, CaseRegexps } from "./types";

const unicodes = (s: string, prefix = ""): string =>
  s.replace(/(^|-)/g, `$1\\u${prefix}`).replace(/,/g, `\\u${prefix}`);

const basicSymbols = unicodes("20-26,28-2F,3A-40,5B-60,7B-7E,A0-BF,D7,F7", "00");
const baseLowerCase = `a-z${unicodes("DF-F6,F8-FF", "00")}`;
const baseUpperCase = `A-Z${unicodes("C0-D6,D8-DE", "00")}`;
const improperInTitle = "A|An|And|As|At|But|By|En|For|If|In|Of|On|Or|The|To|Vs?\\.?|Via";

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const baseLowerCaseRe = new RegExp(`[${baseLowerCase}]`);
const baseUpperCaseRe = new RegExp(`[${baseUpperCase}]`);
const wordRe = new RegExp(`([^${basicSymbols}]+)`, "g");
const leadingAcronymRe = new RegExp(
  `^([${baseUpperCase}]+)(?=[${baseUpperCase}][${baseLowerCase}]|[0-9])`,
);

const regexps = (
  symbols: string = basicSymbols,
  lowers: string = baseLowerCase,
  uppers: string = baseUpperCase,
  impropers: string = improperInTitle,
): CaseRegexps => ({
  capitalize: new RegExp(`(^|[${symbols}])([${lowers}])`, "g"),
  pascal: new RegExp(`(^|[${symbols}])+([${lowers}${uppers}])`, "g"),
  fill: new RegExp(`[${symbols}]+(.|$)`, "g"),
  sentence: new RegExp(`(^\\s*|[\\?\\!\\.]+"?\\s+"?|,\\s+")([${lowers}])`, "g"),
  improper: new RegExp(`\\b(${impropers})\\b`, "g"),
  relax: new RegExp(`([^${uppers}'])(?=[${uppers}])|([${uppers}])(?=[${uppers}][${lowers}])`, "g"),
  upper: new RegExp(`^[^${lowers}]+$`),
  hole: /[^\s]\s[^\s]/,
  apostrophe: /'/g,
  room: new RegExp(`[${symbols}]`),
});

const re = regexps();

export interface AcronymTable {
  readonly sorted: readonly string[];
  readonly map: ReadonlyMap<string, string>;
  readonly set: ReadonlySet<string>;
  readonly splitRe: RegExp;
  readonly allAcronymsRe: RegExp;
  readonly applyRe: RegExp;
}

const compileAcronyms = (entries: ReadonlyMap<string, string>): AcronymTable | null => {
  if (entries.size === 0) {
    return null;
  }
  const sorted = [...entries.values()].toSorted((a, b) => b.length - a.length);
  const pattern = sorted.map(escapeRegExp).join("|");
  return {
    sorted,
    map: entries,
    set: new Set(sorted),
    splitRe: new RegExp(`(${pattern})(?=$|${pattern}|[${baseUpperCase}][${baseLowerCase}])`, "g"),
    allAcronymsRe: new RegExp(`^(?:${pattern})+$`),
    applyRe: new RegExp(`(^|[${basicSymbols}])(${pattern})(?=[${basicSymbols}]|$)`, "gi"),
  };
};

let globalCache: AcronymTable | null | undefined;
let activeOverride: AcronymTable | null | undefined;

class AcronymMap extends Map<string, string> {
  override set(key: string, value: string): this {
    globalCache = undefined;
    return super.set(key, value);
  }
  override delete(key: string): boolean {
    globalCache = undefined;
    return super.delete(key);
  }
  override clear(): void {
    globalCache = undefined;
    super.clear();
  }
}

const acronyms: Map<string, string> = new AcronymMap();

const resolveAcronyms = (): AcronymTable | null => {
  if (activeOverride !== undefined) {
    return activeOverride;
  }
  if (globalCache === undefined) {
    globalCache = compileAcronyms(acronyms);
  }
  return globalCache;
};

const withAcronyms = <T>(override: readonly string[] | undefined, fn: () => T): T => {
  if (override === undefined) {
    return fn();
  }
  const prev = activeOverride;
  if (override.length === 0) {
    activeOverride = null;
  } else {
    const local = new Map<string, string>();
    for (const word of override) {
      if (word) {
        local.set(_.low.call(word), word);
      }
    }
    activeOverride = compileAcronyms(local);
  }
  try {
    return fn();
  } finally {
    activeOverride = prev;
  }
};

const splitExactAcronyms = (s: string, table: AcronymTable): string => {
  const splitRe = table.splitRe;
  splitRe.lastIndex = 0;
  const parts: string[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = splitRe.exec(s)) !== null) {
    // Only split at string start, right after a previous acronym, or after a non-uppercase char
    if (match.index > lastIndex && baseUpperCaseRe.test(s.charAt(match.index - 1))) {
      continue;
    }
    if (match.index > lastIndex) {
      parts.push(s.slice(lastIndex, match.index).replace(_.re.relax, _.relax));
    }
    parts.push(match[1]);
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < s.length) {
    parts.push(s.slice(lastIndex).replace(_.re.relax, _.relax));
  }
  return parts.join(" ");
};

export const _: CaseInternals = {
  re,
  types: [
    "lower",
    "snake",
    "constant",
    "camel",
    "kebab",
    "dot",
    "path",
    "flat",
    "upper",
    "capital",
    "header",
    "pascal",
    "title",
    "sentence",
  ],
  acronyms,
  unicodes,
  regexps,
  // oxlint-disable-next-line typescript/unbound-method
  up: String.prototype.toUpperCase,
  // oxlint-disable-next-line typescript/unbound-method
  low: String.prototype.toLowerCase,
  cap(s: string): string {
    return _.up.call(s.charAt(0)) + s.slice(1);
  },
  decap(s: string): string {
    return _.low.call(s.charAt(0)) + s.slice(1);
  },
  deapostrophe(s: string): string {
    return s.replace(_.re.apostrophe, "");
  },
  fill(s: string, fill?: string | null, deapostrophe?: boolean): string {
    if (fill !== null && fill !== undefined) {
      s = s.replace(_.re.fill, (_m, next: string) => (next ? fill + next : ""));
    }
    if (deapostrophe) {
      s = _.deapostrophe(s);
    }
    return s;
  },
  prep(s: unknown, fill?: string | boolean | null, pascal?: boolean, upper?: boolean): string {
    // oxlint-disable-next-line typescript/no-base-to-string
    let str = s === null || s === undefined ? "" : String(s);
    const table = resolveAcronyms();
    if (
      table &&
      !pascal &&
      !_.re.room.test(str) &&
      (!_.re.upper.test(str) || table.allAcronymsRe.test(str))
    ) {
      str = splitExactAcronyms(str, table);
    }
    if (!upper && _.re.upper.test(str)) {
      str = _.low.call(str);
    }
    if (!fill && !_.re.hole.test(str)) {
      const holey = _.fill(str, " ");
      if (_.re.hole.test(holey)) {
        str = holey;
      }
    }
    if (!pascal && !_.re.room.test(str)) {
      str = str.replace(_.re.relax, _.relax);
    }
    return str;
  },
  relax(_m: string, before?: string, acronym?: string): string {
    return `${before || acronym} `;
  },
  applyAcronyms(s: string): string {
    const table = resolveAcronyms();
    if (!table) {
      return s;
    }
    return s.replace(
      table.applyRe,
      (_m, border: string, word: string) => border + table.map.get(_.low.call(word))!,
    );
  },
};

export { baseLowerCaseRe, escapeRegExp, leadingAcronymRe, resolveAcronyms, withAcronyms, wordRe };
