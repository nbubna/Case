/**
 * Integration smoke test: consume `case` from npm (file: link) as ESM + TypeScript.
 */
import Case, { acronym, camel, constant, of, pascal, snake, type } from "case";
import type { CaseOfOptions, CaseType } from "case";
import "case/prototype";

declare module "case" {
  interface CaseAPI {
    bang(str: string): string;
  }
}

if (Case.snake("Foo bar!") !== "foo_bar") {
  throw new Error("Case default export failed");
}
if (camel("foo, bar") !== "fooBar" || snake("thisIsATest") !== "this_is_a_test") {
  throw new Error("Case named exports failed");
}
if (constant("useHTTP2") !== "USE_HTTP2") {
  throw new Error("useHTTP2 constant failed");
}

const opts: CaseOfOptions = { prefer: ["pascal"] };
const detected: CaseType | undefined = of("Room", opts);
if (detected !== "pascal") {
  throw new Error(`Case.of options failed: got ${String(detected)}`);
}

acronym("HTTP", "API");
if (pascal("http_api_client") !== "HTTPAPIClient" || camel("http_client") !== "httpClient") {
  throw new Error("Case.acronym failed");
}
Case._.acronyms.clear();

const bang = type("bang", (s: string) => `${Case.upper(s, "!")}!`);
if (bang("hi there") !== "HI!THERE!" || Case.bang("hi there") !== "HI!THERE!") {
  throw new Error("Case.type failed");
}

if (
  "foo_bar".toCamelCase() !== "fooBar" ||
  "i'm not sure".toUpperCase("/", true) !== "IM/NOT/SURE"
) {
  throw new Error("case/prototype failed");
}

console.log("npm-esm integration OK");
