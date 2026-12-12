import { describe, expect, it } from "vitest";
import Case from "../src/prototype";
import "../prototype-types/prototype.d.ts";

describe("case/prototype (String.prototype helpers)", () => {
  it("attaches to<Type>Case methods to String.prototype", () => {
    expect("this_is_nice".toCamelCase()).toBe("thisIsNice");
    expect("thisIsNice".toSnakeCase()).toBe("this_is_nice");
    expect("thisIsNice".toPascalCase()).toBe("ThisIsNice");
    expect("thisIsNice".toKebabCase()).toBe("this-is-nice");
    expect("thisIsNice".toHeaderCase()).toBe("This-Is-Nice");
    expect("thisIsNice".toConstantCase()).toBe("THIS_IS_NICE");
    expect("foo v. bar".toTitleCase()).toBe("Foo v. Bar");
    expect("IT'S FRIDAY, JOE!".toSentenceCase(["Friday", "Joe"])).toBe("It's Friday, Joe!");
    expect("the 12 oz. can".toSentenceCase(null, ["oz"])).toBe("The 12 oz. can");
    expect("fooBar".toLowerCase()).toBe("foo bar");
    expect("foo_bar".toUpperCase()).toBe("FOO BAR");
  });

  it("forwards extra arguments on to<Type>Case methods", () => {
    expect("best_case_ever".toCapitalCase(". ")).toBe("Best. Case. Ever");
    expect("i'm not sure".toUpperCase("/", true)).toBe("IM/NOT/SURE");
  });

  it("automatically attaches String.prototype helpers for custom Case.type registrations", () => {
    Case.type("bang", (s: string) => `${Case.upper(s, "!")}!`);
    expect(("bang" as string & { toBangCase(): string }).toBangCase()).toBe("BANG!");
  });
});
