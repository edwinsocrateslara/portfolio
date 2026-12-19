// The resolve hook for the register() FALLBACK only — Node older than 22.15,
// which has no registerHooks. Runs on the loader thread; see
// ts-extensionless.mjs for why it exists and for the synchronous copy that
// normally runs instead. Keep the two in step.
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context)
  } catch (err) {
    if (err?.code !== "ERR_MODULE_NOT_FOUND") throw err
    if (!specifier.startsWith(".") && !specifier.startsWith("/")) throw err
    for (const ext of [".ts", ".tsx", "/index.ts"]) {
      try { return await next(specifier + ext, context) } catch { /* try the next */ }
    }
    throw err
  }
}
