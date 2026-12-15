import type { CaseAPI } from "case";

declare global {
  interface String {
    toUpperCase(fill?: string | null, noApostrophes?: boolean): string;
    toLowerCase(fill?: string | null, noApostrophes?: boolean): string;
    toCapitalCase(fill?: string | null, noApostrophes?: boolean): string;
    toSnakeCase(acronyms?: readonly string[]): string;
    toPascalCase(acronyms?: readonly string[]): string;
    toCamelCase(acronyms?: readonly string[]): string;
    toKebabCase(acronyms?: readonly string[]): string;
    toHeaderCase(acronyms?: readonly string[]): string;
    toConstantCase(acronyms?: readonly string[]): string;
    toDotCase(acronyms?: readonly string[]): string;
    toPathCase(acronyms?: readonly string[]): string;
    toFlatCase(acronyms?: readonly string[]): string;
    toTitleCase(acronyms?: readonly string[]): string;
    toSentenceCase(names?: readonly string[] | null, abbreviations?: readonly string[]): string;
  }
}

declare const Case: CaseAPI;
export default Case;
