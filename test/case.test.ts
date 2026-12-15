import { afterEach, describe, expect, it } from "vitest";
import Case, {
  _,
  acronym,
  alternate,
  camel,
  capital,
  constant,
  dot,
  flat,
  flip,
  header,
  kebab,
  lower,
  of,
  pascal,
  path,
  random,
  sentence,
  snake,
  title,
  type,
  upper,
} from "../src/case";
import type { BuiltInCaseType } from "../src/case";

const types: Record<Exclude<BuiltInCaseType, "flat">, string> = {
  camel: "thisIsNiceAndTidyNathan",
  pascal: "ThisIsNiceAndTidyNathan",
  snake: "this_is_nice_and_tidy_nathan",
  kebab: "this-is-nice-and-tidy-nathan",
  dot: "this.is.nice.and.tidy.nathan",
  path: "this/is/nice/and/tidy/nathan",
  upper: "THIS IS NICE AND TIDY, NATHAN.",
  lower: "this is nice and tidy, nathan.",
  header: "This-Is-Nice-And-Tidy-Nathan",
  sentence: "This is nice and tidy, Nathan.",
  capital: "This Is Nice And Tidy, Nathan.",
  title: "This Is Nice and Tidy, Nathan.",
  constant: "THIS_IS_NICE_AND_TIDY_NATHAN",
};

const properNames = ["Nathan"];
const builtInOrder = [..._.types];

afterEach(() => {
  _.acronyms.clear();
  for (const key of Object.keys(Case)) {
    if (
      !builtInOrder.includes(key) &&
      !["_", "of", "flip", "alternate", "random", "type", "acronym"].includes(key)
    ) {
      delete Case[key];
    }
  }
  _.types.length = 0;
  _.types.push(...builtInOrder);
});

describe("Case conversion matrix", () => {
  const names = Object.keys(types) as Exclude<BuiltInCaseType, "flat">[];
  for (const a of names) {
    for (const b of names) {
      it(`${a} to ${b}`, () => {
        const converter = Case[b] as (str: string, arg?: string[]) => string;
        const direct = b === "sentence" ? converter(types[a], properNames) : converter(types[a]);
        const lossy = direct.length < types[b].length;
        const expected = lossy ? types[b].replace(/[^\w ]/g, "") : types[b];
        expect(direct).toBe(expected);
      });
    }
    it(`${a} to flat`, () => {
      expect(Case.flat(types[a])).toBe("thisisniceandtidynathan");
    });
  }
});

describe("Case identification (Case.of)", () => {
  const names = Object.keys(types) as Exclude<BuiltInCaseType, "flat">[];
  for (const c of names) {
    it(`identifies ${c}`, () => {
      const actual = c === "sentence" ? Case.of(types[c], properNames) : Case.of(types[c]);
      expect(actual).toBe(c);
    });
  }

  it("returns undefined for unrecognized mixed casing", () => {
    expect(Case.of("foo_ Bar")).toBeUndefined();
    expect(Case.of("fOo_BaR")).toBeUndefined();
  });

  it("preserves default Case.of priorities", () => {
    expect(Case.of("foo")).toBe("lower");
    expect(Case.of("foo_bar")).toBe("snake");
    expect(Case.of("foo.bar")).toBe("dot");
    expect(Case.of("foo/bar")).toBe("path");
    expect(Case.of("foobar", { prefer: ["flat"] })).toBe("flat");
    expect(Case.of("Bread")).toBe("capital");
    expect(Case.of("Content-Type")).toBe("header");
  });

  it("supports Case.of options for ambiguous strings (#52)", () => {
    // Default returns "capital" for single capitalized word
    expect(Case.of(Case.pascal("Room"))).toBe("capital");

    // `prefer` elevates specified candidates while still falling back to remaining types
    expect(Case.of("Room", { prefer: ["pascal"] })).toBe("pascal");
    expect(Case.of("foo_bar", { prefer: ["pascal"] })).toBe("snake");

    // `types` restricts identification to only the specified candidates in order
    expect(Case.of("Room", { types: ["camel", "pascal", "snake"] })).toBe("pascal");
    expect(Case.of("Room", { types: ["camel", "snake"] })).toBeUndefined();
    expect(Case.of("foo", { types: ["snake", "lower"] })).toBe("snake");

    // Unknown type names are safely skipped
    expect(Case.of("Room", { types: ["nonexistent", "pascal"] })).toBe("pascal");
    expect(Case.of("foo_bar", { prefer: ["nonexistent"] })).toBe("snake");

    // `names` and `abbreviations` via options object
    expect(Case.of("Hello, Sue, how is Bob?", { names: ["Sue", "Bob"] })).toBe("sentence");
    expect(Case.of("The 12 oz. drink was cold.", { abbreviations: ["oz"] })).toBe("sentence");
    expect(
      Case.of("The 12 oz. drink was for Bob.", { names: ["Bob"], abbreviations: ["oz"] }),
    ).toBe("sentence");
  });
});

describe("Named exports", () => {
  it("exports all converters and utilities as named exports matching default Case", () => {
    expect(lower).toBe(Case.lower);
    expect(upper).toBe(Case.upper);
    expect(capital).toBe(Case.capital);
    expect(snake).toBe(Case.snake);
    expect(pascal).toBe(Case.pascal);
    expect(camel).toBe(Case.camel);
    expect(kebab).toBe(Case.kebab);
    expect(dot).toBe(Case.dot);
    expect(path).toBe(Case.path);
    expect(flat).toBe(Case.flat);
    expect(header).toBe(Case.header);
    expect(constant).toBe(Case.constant);
    expect(title).toBe(Case.title);
    expect(sentence).toBe(Case.sentence);
    expect(of).toBe(Case.of);
    expect(flip).toBe(Case.flip);
    expect(alternate).toBe(Case.alternate);
    expect(random).toBe(Case.random);
    expect(type).toBe(Case.type);
    expect(acronym).toBe(Case.acronym);
    expect(_).toBe(Case._);
  });

  it("removes deprecated squish alias", () => {
    expect(Case.squish).toBeUndefined();
  });
});

describe("Sentences", () => {
  it("capitalizes proper names", () => {
    expect(Case.sentence("IT'S FRIDAY, JOE!", ["Friday", "Joe"])).toBe("It's Friday, Joe!");
  });

  it("handles quotes", () => {
    const output = Case.sentence(
      'he walked in. "hi," he said! she replied, "yes?" "oh, nevermind."',
    );
    expect(output).toBe('He walked in. "Hi," he said! She replied, "Yes?" "Oh, nevermind."');
  });

  it("respects abbreviations", () => {
    expect(Case.sentence("the 12 oz. drink was cold", null, ["oz"])).toBe(
      "The 12 oz. drink was cold",
    );
  });
});

describe("flip", () => {
  it.each([
    ["low/high", "TEST THIS", "test this"],
    ["mixed", "Test This", "tEST tHIS"],
    ["junk", ".,?!_ ", ".,?!_ "],
  ])("%s", (_name, input, output) => {
    expect(Case.flip(input)).toBe(output);
    expect(Case.flip(output)).toBe(input);
  });
});

describe("alternate", () => {
  it("alternates letter case while preserving non-letters", () => {
    expect(Case.alternate("Hello, World!")).toBe("hElLo, WoRlD!");
    expect(Case.alternate("foo_bar123")).toBe("fOo_BaR123");
    expect(Case.alternate("résumé")).toBe("rÉsUmÉ");
    expect(Case.alternate(".,?!_ ")).toBe(".,?!_ ");
    expect(Case.alternate("")).toBe("");
  });
});

describe("random", () => {
  it("randomizes letter case while preserving length and punctuation", () => {
    expect(typeof Case.random).toBe("function");
    const str = "The quick brown fox jumps over the lazy dog.";
    const r1 = Case.random(str);
    const r2 = Case.random(str);
    expect(r1).not.toBe(r2);
    expect(r1.length).toBe(str.length);
    expect(r1.charAt(r1.length - 1)).toBe(".");
    expect(r2.charAt(r2.length - 1)).toBe(".");
  });
});

describe("Custom types (Case.type)", () => {
  it("registers, returns, and identifies custom case types", () => {
    expect(Case.bang).toBeUndefined();
    const bang = Case.type("bang", (s: string) => `${Case.upper(s, "!")}!`);
    expect(Case.bang).toBe(bang);
    expect(bang("hi there")).toBe("HI!THERE!");
    expect((Case.bang as typeof bang)("hi there")).toBe("HI!THERE!");
    expect(Case.of("TEST!THIS!")).toBe("bang");

    // Re-registering an existing custom type replaces the converter without duplicating _.types
    const countBefore = _.types.length;
    const bang2 = Case.type("bang", (s: string) => `${Case.lower(s, "!")}!`);
    expect(_.types.length).toBe(countBefore);
    expect(bang2("hi there")).toBe("hi!there!");
  });
});

describe("Acronym support (#19)", () => {
  it("preserves registered uppercase acronyms across converters", () => {
    expect(Case.acronym("HTTP", "API", "ID", "JSON", "URL")).toBe(Case);

    expect(Case.pascal("http_client")).toBe("HTTPClient");
    expect(Case.pascal("HTTP_CLIENT")).toBe("HTTPClient");
    expect(Case.pascal("httpClient")).toBe("HTTPClient");
    expect(Case.pascal("get_http_client")).toBe("GetHTTPClient");
    expect(Case.pascal("getHttpClient")).toBe("GetHTTPClient");
    expect(Case.pascal("http_api_url")).toBe("HTTPAPIURL");

    expect(Case.camel("http_client")).toBe("httpClient");
    expect(Case.camel("get_http_client")).toBe("getHTTPClient");
    expect(Case.camel("user_id")).toBe("userID");
    expect(Case.camel("id_card")).toBe("idCard");
    expect(Case.camel("http")).toBe("http");

    expect(Case.capital("http_client")).toBe("HTTP Client");
    expect(Case.header("http_client")).toBe("HTTP-Client");
    expect(Case.title("using http and api")).toBe("Using HTTP and API");
    expect(Case.sentence("the http api returned json")).toBe("The HTTP API returned JSON");

    expect(Case.snake("HTTPClient")).toBe("http_client");
    expect(Case.snake("HTTPAPI")).toBe("http_api");
    expect(Case.kebab("HTTPClient")).toBe("http-client");
    expect(Case.constant("HTTPClient")).toBe("HTTP_CLIENT");
    expect(Case.lower("HTTPClient")).toBe("http client");
    expect(Case.upper("HTTPClient")).toBe("HTTP CLIENT");

    expect(Case.of("HTTPClient")).toBe("pascal");
    expect(Case.of("getHTTPClient")).toBe("camel");
    expect(Case.of("HTTP-Client")).toBe("header");
  });

  it("handles mixed-case acronyms, overlaps, title small-word collisions, and empty args", () => {
    Case.acronym("OAuth", "iOS", "HTTP", "HTTPS", "IN", "");

    expect(Case.pascal("oauth_token")).toBe("OAuthToken");
    expect(Case.camel("oauth_token")).toBe("oauthToken");
    expect(Case.camel("get_oauth_token")).toBe("getOAuthToken");
    expect(Case.snake("OAuthTokenManager")).toBe("oauth_token_manager");
    expect(Case.capital("oauth_token")).toBe("OAuth Token");

    expect(Case.pascal("ios_app")).toBe("iOSApp");
    expect(Case.camel("ios_app")).toBe("iosApp");
    expect(Case.snake("iOSAppDelegate")).toBe("ios_app_delegate");
    expect(Case.capital("ios_app")).toBe("iOS App");

    // Longer acronym wins over prefix
    expect(Case.pascal("https_server")).toBe("HTTPSServer");
    expect(Case.camel("https_server")).toBe("httpsServer");
    expect(Case.camel("http_server")).toBe("httpServer");

    // Acronym colliding with improper title word stays preserved
    expect(Case.title("live in indiana")).toBe("Live IN Indiana");

    // Non-matching prefix in camel still decaps normally
    expect(Case.camel("https_only")).toBe("httpsOnly");
    Case._.acronyms.clear();
    Case.acronym("IO");
    expect(Case.camel("ion_beam")).toBe("ionBeam");
  });

  it("splits exact acronyms without breaking non-acronym words", () => {
    Case.acronym("HTTP", "ID", "OS");
    expect(Case.snake("getHTTPClientForServer")).toBe("get_http_client_for_server");
    expect(Case.snake("HTTPS")).toBe("https");
    expect(Case.snake("VALID")).toBe("valid");
    expect(Case.pascal("ANDROID")).toBe("Android");
    expect(Case.snake("BIOS")).toBe("bios");
    expect(Case.snake("getVALIDClient")).toBe("get_valid_client");
    expect(Case.applyAcronymsTest).toBeUndefined();
    expect(_.applyAcronyms("use http now")).toBe("use HTTP now");
  });

  it("supports per-call acronyms parameter and Case.of({ acronyms })", () => {
    // Per-call without any global registration
    expect(Case.pascal("http_client", ["HTTP"])).toBe("HTTPClient");
    expect(Case.camel("get_oauth_token", ["OAuth"])).toBe("getOAuthToken");
    expect(Case.snake("OAuthTokenManager", ["OAuth"])).toBe("oauth_token_manager");
    expect(Case.header("http_api", ["HTTP", "API"])).toBe("HTTP-API");
    expect(Case.title("working with oauth and ios", ["OAuth", "iOS"])).toBe(
      "Working With OAuth and iOS",
    );
    expect(Case.dot("iOSAppDelegate", ["iOS"])).toBe("ios.app.delegate");
    expect(Case.path("iOSAppDelegate", ["iOS"])).toBe("ios/app/delegate");
    expect(Case.flat("iOSAppDelegate", ["iOS"])).toBe("iosappdelegate");
    expect(Case.kebab("iOSAppDelegate", ["iOS"])).toBe("ios-app-delegate");
    expect(Case.constant("iOSAppDelegate", ["iOS"])).toBe("IOS_APP_DELEGATE");
    expect(Case.pascal("http_client", [""])).toBe("HttpClient");

    // Global registration stays untouched
    expect(Case.pascal("http_client")).toBe("HttpClient");

    // Per-call overrides global acronyms (and [] opts out completely)
    Case.acronym("HTTP");
    expect(Case.pascal("http_client")).toBe("HTTPClient");
    expect(Case.pascal("http_client", [])).toBe("HttpClient");
    expect(Case.pascal("http_api", ["API"])).toBe("HttpAPI");

    // Direct Map mutations invalidate the compiled cache
    expect(Case._.acronyms.delete("http")).toBe(true);
    expect(Case.pascal("http_client")).toBe("HttpClient");

    // Case.of({ acronyms }) works across converters without polluting fill/names
    expect(Case.of("HTTPClient", { acronyms: ["HTTP"] })).toBe("pascal");
    expect(Case.of("OAuth Token", { acronyms: ["OAuth"] })).toBe("capital");
    expect(Case.of("Use HTTP now.", { acronyms: ["HTTP"] })).toBe("sentence");
    expect(Case.of("hello world", { acronyms: ["HTTP"] })).toBe("lower");
    expect(Case.of("HELLO WORLD", { acronyms: ["HTTP"] })).toBe("upper");
    Case.acronym("HTTP");
    expect(Case.of("HttpClient", { acronyms: [] })).toBe("pascal");
  });

  it("handles leading uppercase acronyms in camel without global registration", () => {
    expect(Case.camel("HTTPClient")).toBe("httpClient");
    expect(Case.camel("HTTP2Server")).toBe("http2Server");
    expect(Case.camel("AWord")).toBe("aWord");
    expect(Case.pascal("HTTPClient")).toBe("HTTPClient");
  });
});

describe("Historical issues & edge cases", () => {
  it("#1 - single letter word decamel-izing", () => {
    expect(Case.snake("thisIsATest")).toBe("this_is_a_test");
    expect(Case.capital("thisIsATestByNASAEngineers")).toBe("This Is A Test By NASA Engineers");
  });

  it("#7 - diacritics", () => {
    expect(Case.upper("résumé")).toBe("RÉSUMÉ");
    expect(Case.lower("RÉSUMÉ")).toBe("résumé");
    expect(Case.snake("SíDéRá")).toBe("sí_dé_rá");
  });

  it("#13 - cap small words at start and/or end of title", () => {
    expect(Case.title("and i love you!")).toBe("And I Love You!");
    expect(Case.title("the challenge of")).toBe("The Challenge Of");
    expect(Case.title("FARTHER IN")).toBe("Farther In");
    expect(Case.title("and...")).toBe("And...");
  });

  it("caps small words after subtitle/clause punctuation in title", () => {
    expect(Case.title("the lord of the rings: a tale of two towers")).toBe(
      "The Lord of the Rings: A Tale of Two Towers",
    );
    expect(Case.title("star wars: the empire strikes back")).toBe(
      "Star Wars: The Empire Strikes Back",
    );
    expect(Case.title("part one - the awakening")).toBe("Part One - The Awakening");
    expect(Case.title("hello! a new beginning")).toBe("Hello! A New Beginning");
    expect(Case.title('he said: "a new hope"')).toBe('He Said: "A New Hope"');
    // Commas and abbreviations do not trigger subtitle capitalization
    expect(Case.title("lions, tigers, and bears")).toBe("Lions, Tigers, and Bears");
    expect(Case.title("foo v. bar")).toBe("Foo v. Bar");
  });

  it('#14 - Case.of("foo") -> "lower", not "snake"', () => {
    expect(Case.of("foo")).toBe("lower");
    expect(Case.of("foo_bar")).toBe("snake");
  });

  it("#15 - the apostrophe catastrophe", () => {
    const apostro = "we can't stop";
    expect(Case.capital("i'm")).toBe("I'm");
    expect(Case.capital(apostro)).toBe("We Can't Stop");
    expect(Case.title(apostro)).toBe("We Can't Stop");
    expect(Case.sentence(apostro)).toBe("We can't stop");
    expect(Case.upper(apostro)).toBe("WE CAN'T STOP");
    expect(Case.lower(apostro)).toBe(apostro);

    expect(Case.constant(apostro)).toBe("WE_CANT_STOP");
    expect(Case.kebab(apostro)).toBe("we-cant-stop");
    expect(Case.snake(apostro)).toBe("we_cant_stop");
    expect(Case.camel(apostro)).toBe("weCantStop");
    expect(Case.pascal(apostro)).toBe("WeCantStop");
  });

  it("#16 - no holes in lone words", () => {
    expect(Case.title("-30")).toBe("-30");
    expect(Case.capital("STOP!")).toBe("Stop!");
    expect(Case.upper("'quote'")).toBe("'QUOTE'");
    expect(Case.lower('"Quotes"')).toBe('"quotes"');

    expect(Case.constant("-30")).toBe("_30");
    expect(Case.snake("STOP!")).toBe("stop");
  });

  it("upper, lower, capital extra arguments", () => {
    expect(Case.lower("FOO-BAR", ".")).toBe("foo.bar");
    expect(Case.upper("Foo? Bar.", "-")).toBe("FOO-BAR");
    expect(Case.capital("don'tSpeak", "-")).toBe("Don't-Speak");

    expect(Case.capital("don't speak", "-", true)).toBe("Dont-Speak");
    expect(Case.lower("DON'T KEEP 'EM", "__", true)).toBe("dont__keep__em");
    expect(Case.upper("i'm not sure", "/", true)).toBe("IM/NOT/SURE");

    expect(Case.upper("I, Barnabas, ain't happy!", null, true)).toBe("I, BARNABAS, AINT HAPPY!");
    expect(Case.lower("I, Barnabas, ain't happy!", null, false)).toBe("i, barnabas, ain't happy!");
    expect(Case.capital("I, Barnabas, ain't happy!", " + ", true)).toBe(
      "I + Barnabas + Aint + Happy",
    );
  });

  it("#20 - empty string to converters", () => {
    expect(Case.lower("")).toBe("");
    expect(Case.upper("")).toBe("");
    expect(Case.capital("")).toBe("");
    expect(Case.pascal("")).toBe("");
    expect(Case.sentence("")).toBe("");
  });

  it("#22 - extra args to Case.of", () => {
    expect(Case.of("Hello, Sue, how is Bob?", ["Sue", "Bob"])).toBe("sentence");
    expect(Case.of("best. case. ever", ". ")).toBe("lower");
  });

  it("outliers (runtime coercion for non-string JS inputs)", () => {
    const asStr = (v: unknown) => v as string;
    expect(Case.lower(asStr(undefined))).toBe("");
    expect(Case.sentence(asStr(null))).toBe("");
    expect(Case.capital(asStr(false))).toBe("False");
    expect(Case.upper(asStr(true))).toBe("TRUE");
    expect(Case.pascal(asStr({}))).toBe("ObjectObject");
    expect(Case.snake(asStr([]))).toBe("");
    expect(Case.constant(asStr(0))).toBe("0");
    const date = Date.now().toString();
    expect(Case.title(asStr({ toString: () => date }))).toBe(date);
  });

  it("#26 - constant decamelizing and acronym+digit handling", () => {
    const { re } = Case._;
    expect(Case.of("hardOne")).toBe("camel");
    expect("hardOne".replace(re.relax, Case._.relax)).toBe("hard One");
    expect("thisIsHard".replace(re.relax, Case._.relax)).toBe("this Is Hard");
    expect(Case._.prep("hardOne", "_", false, true)).toBe("hard One");
    expect(Case.constant("hardOne")).toBe("HARD_ONE");
    expect(Case.constant("crapP4")).toBe("CRAP_P4");
    expect(Case.constant("useHTTP2")).toBe("USE_HTTP2");
    expect(Case.snake("HTTPServer")).toBe("http_server");
    expect("thisIsAPunk".replace(re.relax, Case._.relax)).toBe("this Is A Punk");
  });
});

describe("Internal helpers (Case._)", () => {
  it("supports unicodes with and without prefix and custom regexps", () => {
    expect(_.unicodes("0020-0026")).toBe("\\u0020-\\u0026");
    expect(_.unicodes("20,21", "00")).toBe("\\u0020\\u0021");

    const custom = _.regexps("_", "a-z", "A-Z", "Of");
    expect(custom.room.test("a_b")).toBe(true);
    expect(custom.room.test("a-b")).toBe(false);
    expect(custom.improper.test("Of")).toBe(true);
  });

  it("applyAcronyms returns input unchanged when no acronyms are registered", () => {
    expect(_.applyAcronyms("http client")).toBe("http client");
  });
});
