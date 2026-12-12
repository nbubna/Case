import type { CaseInternals, CaseRegexps } from "./types";

const unicodes = (s: string, prefix = ""): string =>
  s.replace(/(^|-)/g, `$1\\u${prefix}`).replace(/,/g, `\\u${prefix}`);

const basicSymbols = unicodes("20-26,28-2F,3A-40,5B-60,7B-7E,A0-BF,D7,F7", "00");
const baseLowerCase = `a-z${unicodes("DF-F6,F8-FF", "00")}`;
const baseUpperCase = `A-Z${unicodes("C0-D6,D8-DE", "00")}`;
const improperInTitle = "A|An|And|As|At|But|By|En|For|If|In|Of|On|Or|The|To|Vs?\\.?|Via";

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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
const acronyms = new Map<string, string>();
const sortedAcronyms = (): string[] =>
  [...acronyms.values()].toSorted((a, b) => b.length - a.length);

const splitExactAcronyms = (s: string): string => {
  const list = sortedAcronyms();
  const pattern = list.map(escapeRegExp).join("|");
  const acronymToken = new RegExp(
    `(${pattern})(?=$|${pattern}|[${baseUpperCase}][${baseLowerCase}])`,
    "g",
  );
  const parts: string[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = acronymToken.exec(s)) !== null) {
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
  types: [],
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
    if (acronyms.size > 0 && !pascal && !_.re.room.test(str)) {
      str = splitExactAcronyms(str);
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
    if (acronyms.size === 0) {
      return s;
    }
    const pattern = sortedAcronyms().map(escapeRegExp).join("|");
    const wordRe = new RegExp(`(^|[${basicSymbols}])(${pattern})(?=[${basicSymbols}]|$)`, "gi");
    return s.replace(
      wordRe,
      (_m, border: string, word: string) => border + acronyms.get(_.low.call(word))!,
    );
  },
};

export { basicSymbols, baseLowerCase, baseUpperCase, escapeRegExp, sortedAcronyms };
