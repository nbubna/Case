/**
 * Integration smoke test: Node CommonJS require(esm) (Node >= 22.12.0).
 */
const mod = require("case");
const Case = mod.default;
const { camel, snake, of } = mod;

if (Case.snake("Foo bar!") !== "foo_bar") {
  throw new Error("require(esm) default export failed");
}
if (camel("foo_bar") !== "fooBar" || snake("fooBar") !== "foo_bar") {
  throw new Error("require(esm) named exports failed");
}
if (of("Room", { prefer: ["pascal"] }) !== "pascal") {
  throw new Error("require(esm) Case.of options failed");
}

console.log("cjs-require integration OK");
