import { defineConfig } from "vite";
import { resolve } from "node:path";
import dts from "unplugin-dts/vite";
import pkg from "./package.json" with { type: "json" };

const banner = `/*! ${pkg.name} - v${pkg.version} - ${new Date().toISOString().slice(0, 10)}
* Copyright (c) ${new Date().getFullYear()} ${(pkg.author as { name: string }).name}; Licensed ${pkg.license} */\n`;

// Build modes:
// - default: ESM (`dist/Case.mjs`) + rolled-up declaration (`dist/index.d.ts`)
// - iife:    unminified browser IIFE (`dist/Case.js`) exposing `window.Case`
// - min:     minified browser IIFE (`dist/Case.min.js`) exposing `window.Case`
// - prototype: opt-in String.prototype subpath (`dist/prototype.mjs`)
export default defineConfig(({ mode }) => {
  if (mode === "iife" || mode === "min") {
    const minBuild = mode === "min";
    return {
      build: {
        emptyOutDir: false,
        minify: minBuild,
        sourcemap: true,
        lib: {
          entry: resolve(import.meta.dirname, "src/browser.ts"),
          name: "Case",
          formats: ["iife"],
          fileName: () => (minBuild ? "Case.min.js" : "Case.js"),
        },
        rolldownOptions: {
          output: {
            banner,
            exports: "default",
            comments: { legal: true },
            strict: true,
          },
        },
      },
    };
  }

  if (mode === "prototype") {
    return {
      resolve: {
        alias: {
          case: resolve(import.meta.dirname, "src/case.ts"),
        },
      },
      build: {
        emptyOutDir: false,
        minify: false,
        sourcemap: true,
        lib: {
          entry: resolve(import.meta.dirname, "src/prototype.ts"),
          formats: ["es"],
          fileName: () => "prototype.mjs",
        },
        rolldownOptions: {
          external: ["case"],
          output: {
            banner,
            comments: { legal: true },
            strict: true,
          },
        },
      },
    };
  }

  return {
    plugins: [
      dts({
        entryRoot: "src",
        include: ["src/case.ts", "src/internals.ts", "src/types.ts"],
        // unplugin-dts points API Extractor at the installed `typescript` package, which is the
        // native TS 7 compiler without lib files. Let API Extractor use its own bundled TypeScript.
        bundleTypes: { invokeOptions: { typescriptCompilerFolder: undefined } },
        insertTypesEntry: true,
      }),
    ],
    build: {
      emptyOutDir: true,
      minify: false,
      sourcemap: true,
      lib: {
        entry: resolve(import.meta.dirname, "src/case.ts"),
        formats: ["es"],
        fileName: () => "Case.mjs",
      },
      rolldownOptions: {
        output: {
          banner,
          comments: { legal: true },
          strict: true,
        },
      },
    },
  };
});
