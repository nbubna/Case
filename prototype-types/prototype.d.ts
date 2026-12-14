import type { CaseAPI } from "case";

declare global {
  interface String {
    toUpperCase(fill?: string | null, noApostrophes?: boolean): string;
    toLowerCase(fill?: string | null, noApostrophes?: boolean): string;
    toCapitalCase(fill?: string | null, noApostrophes?: boolean): string;
    toSnakeCase(): string;
    toPascalCase(): string;
    toCamelCase(): string;
    toKebabCase(): string;
    toHeaderCase(): string;
    toConstantCase(): string;
    toDotCase(): string;
    toPathCase(): string;
    toFlatCase(): string;
    toTitleCase(): string;
    toSentenceCase(names?: readonly string[] | null, abbreviations?: readonly string[]): string;
  }
}

declare const Case: CaseAPI;
export default Case;
