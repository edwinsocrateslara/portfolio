// Lets the offline gates import the app's own TypeScript.
//
// WHY. check:render and check:intent assert against the REAL functions rather
// than a copy, which is the only version of those gates worth having. Node
// runs the .ts directly — but Node's ESM resolver requires a file extension,
// while every import in this repo is written extensionless because the bundler
// resolves them. So `import { ICON_STROKE } from "./icons"` inside a file a
// gate imports fails with ERR_MODULE_NOT_FOUND, and the gate dies.
//
// That is not hypothetical. check-intent.mjs carries a note explaining it
// tests a predicate rather than the matcher precisely because of this, and the
// icon work broke check:render the moment lib/inline-markdown.ts imported a
// stroke token. The failure is loud, but it is triggered by an ordinary import
// in app code, which makes it a tax on writing normal code to keep a gate
// alive. This removes the tax.
//
// WHAT IT DOES NOT DO: it never invents a module. It only runs after normal
// resolution has already failed with ERR_MODULE_NOT_FOUND, and only for a
// relative specifier. A genuinely missing import still fails, with the
// original error.
//
//   node --import ./scripts/ts-extensionless.mjs scripts/check-render.mjs
//
// registerHooks, NOT register (19 December). `module.register()` is
// deprecated (DEP0205) and printed a warning on every gate that loads this.
// `module.registerHooks()` runs the same resolve hook synchronously, on this
// thread. It exists from Node 22.15 and 23.5; on an older Node, which
// package.json's ">=22.6" still admits, this falls back to register() and
// the off-thread hook in ts-extensionless-hooks.mjs, warning and all, rather
// than failing the gate.
//
// The OTHER warning, MODULE_TYPELESS_PACKAGE_JSON, was not this file's: Node
// met lib/*.ts with no package type, failed to parse it as CommonJS and
// re-parsed it as ESM, on every gate that reads app TypeScript, this loader or
// not. package.json now says "type": "module" (same day), which is what the
// code already was. Every script is .mjs and the scripts/setups/*.js snippets
// are read as text and run in the page, so nothing was CommonJS to break; the
// build and the dev server were run under it before it landed.
import * as nodeModule from "node:module"

const EXTENSIONS = [".ts", ".tsx", "/index.ts"]

function resolve(specifier, context, next) {
  try {
    return next(specifier, context)
  } catch (err) {
    if (err?.code !== "ERR_MODULE_NOT_FOUND") throw err
    if (!specifier.startsWith(".") && !specifier.startsWith("/")) throw err
    for (const ext of EXTENSIONS) {
      try { return next(specifier + ext, context) } catch { /* try the next */ }
    }
    throw err
  }
}

if (typeof nodeModule.registerHooks === "function") {
  nodeModule.registerHooks({ resolve })
} else {
  nodeModule.register("./ts-extensionless-hooks.mjs", import.meta.url)
}
