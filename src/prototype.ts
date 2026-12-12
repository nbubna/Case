/*
 * Opt-in String.prototype helpers (formerly Case.plus / toCase.js).
 *
 * Use at your own risk: this modifies String.prototype, including
 * toUpperCase and toLowerCase.
 */
import Case from "case";
import type { CaseConverter } from "case";

const { _ } = Case;

function attach(name: string): void {
  const fnName = `to${_.cap(name)}Case`;
  const prototype = String.prototype as unknown as Record<
    string,
    (this: string, ...args: unknown[]) => string
  >;
  prototype[fnName] = function (this: string, ...args: unknown[]): string {
    const converter = Case[name] as (str: string, ...rest: unknown[]) => string;
    return converter.call(Case, this, ...args);
  };
}

for (const name of _.types) {
  attach(name);
}

const originalType = Case.type;
Case.type = function <F extends CaseConverter>(name: string, fn: F): F {
  const registered = originalType(name, fn);
  attach(name);
  return registered;
};

export default Case;
