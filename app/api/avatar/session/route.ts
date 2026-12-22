// Mints one Nuance session for one click, through every cap in
// lib/avatar/caps.ts. The page gets a session token, never the API key.
import { clientKey, rateLimit } from "@/lib/chat-request"
import { admit, AVATAR_CAPS } from "@/lib/avatar/caps"
import { avatarDebug, avatarEnabled, avatarFake, avatarNuance, avatarStore, json, notFound } from "@/lib/avatar/server"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  if (!avatarEnabled()) return notFound()
  const key = await clientKey(req)
  // The in-process bucket first: cheap, and it keeps a hammering client off
  // the store and off Nuance. Fairness only; the ceiling is in admit().
  if (!rateLimit(`avatar:${key}`)) return json({ ok: false, reason: "rate" }, 429)

  if (avatarFake()) {
    return json({ ok: true, fake: true, token: "fake", ticket: crypto.randomUUID(), maxSessionSeconds: AVATAR_CAPS.sessionSeconds })
  }

  const result = await admit({
    enabled: avatarEnabled(),
    store: avatarStore(),
    nuance: avatarNuance(),
    clientKey: key,
    // No per-visitor limit on a preview, where the visitor is Edwin testing;
    // always on production (avatarDebug is off there).
    ipLimit: !avatarDebug(),
  })
  if (!result.ok) {
    // Nuance's words go to the preview only (avatarDebug); never production.
    const detail = avatarDebug() ? { detail: result.detail ?? null } : {}
    return json({ ok: false, reason: result.reason, ...detail }, result.status)
  }
  return json(result)
}
