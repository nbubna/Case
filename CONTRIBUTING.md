# Contributing

## Important notes

Please don't edit files in the `dist` subdirectory. It is generated via Vite (`npm run build`), is not tracked in git, and is published to npm only. You'll find source code in the `src` subdirectory!

### Code style

Regarding code style like indentation and whitespace, **follow the conventions you see used in the source already.**

Run `npm run lint` and `npm run format:check` before submitting changes.

## Modifying the code

First, ensure that you have [Node.js](https://nodejs.org/) **22.12 or newer** and npm installed (required both for development with Vitest 5 and for the published library).

The project uses TypeScript 7 (native compiler) for `npm run typecheck`. `@typescript/typescript6` is installed alongside it because declaration bundling (`unplugin-dts`) still needs the JavaScript compiler API; `npm run typecheck` invokes TypeScript 7's `tsc` directly because the TS 6 package also registers a `tsc` bin.

1. Fork and clone the repo.
1. Run `npm install` to install all dependencies.
1. Run `npm run build` to build the library.
1. Run `npm test` to run the Vitest suite (or `npm run verify` to run the full CI gate).

Assuming that you don't see any red, you're ready to go. Just be sure to run `npm run verify` after making any changes, to ensure that nothing is broken and 100% coverage is maintained.

## Submitting pull requests

1. Create a new branch from `develop` (please don't work in `main` directly).
1. Add failing tests for the change you want to make. Run `npm test` to see the tests fail.
1. Fix stuff.
1. Run `npm run verify` to ensure build, lint, formatting, types, packaging, 100% coverage, and integration tests all pass.
1. Update the documentation to reflect any changes.
1. Push to your fork and submit a pull request.
