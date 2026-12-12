#!/usr/bin/env node
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function run(cmd, cwd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit" });
}

run("npm run build", root);

for (const dir of ["integration/npm-esm", "integration/cjs-require"]) {
  const cwd = join(root, dir);
  run("npm install", cwd);
}

run("npm run typecheck", join(root, "integration/npm-esm"));
run("npm run start", join(root, "integration/npm-esm"));
run("npm start", join(root, "integration/cjs-require"));

// Verify the minified IIFE browser build exposes global `Case` directly (not `Case.default`).
const iifeSource = readFileSync(join(root, "dist/Case.min.js"), "utf8");
const sandbox = {};
vm.runInNewContext(iifeSource, sandbox);
if (!sandbox.Case || sandbox.Case.camel("foo_bar") !== "fooBar") {
  throw new Error("IIFE global Case smoke test failed");
}
if (sandbox.Case.constant("useHTTP2") !== "USE_HTTP2") {
  throw new Error("IIFE constant(useHTTP2) smoke test failed");
}
sandbox.Case.type("bang", (s) => `${sandbox.Case.upper(s, "!")}!`);
if (sandbox.Case.bang("hi there") !== "HI!THERE!") {
  throw new Error("IIFE custom Case.type smoke test failed");
}
console.log("\nbrowser IIFE integration OK");

console.log("\nAll integration smoke tests passed.");
