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

  const visitor = visitorOf(req)
  const result = await admit({
    enabled: avatarEnabled(),
    store: avatarStore(),
    nuance: avatarNuance(),
    clientKey: key,
    browserKey: visitor.id,
    // No per-visitor limits on a preview, where the visitor is Edwin
    // testing; always on production (avatarDebug is off there).
    visitorLimits: !avatarDebug(),
  })
  let res: Response
  if (!result.ok) {
    // Nuance's words go to the preview only (avatarDebug); never production.
    const detail = avatarDebug() ? { detail: result.detail ?? null } : {}
    res = json({ ok: false, reason: result.reason, ...detail }, result.status)
  } else res = json(result)
  if (visitor.fresh) res.headers.append("Set-Cookie", visitorCookie(visitor.id))
  return res
}

// ── THE VISITOR COOKIE ────────────────────────────────────────────────────
// What the per-browser limit counts by, and the end_user_id Nuance gets
// (Edwin, 22 Dec 2026). A random UUID this route issues: nothing about the
// visitor is in it. HttpOnly — the page never reads it; scoped to the
// avatar's own routes; kept 2 days, as long as a day's count needs. A value
// that is not one of ours is replaced, never trusted.
const COOKIE = "avatar_visitor"
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

function visitorOf(req: Request): { id: string; fresh: boolean } {
  const raw = (req.headers.get("cookie") ?? "")
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1)
  return raw && UUID_RE.test(raw) ? { id: raw, fresh: false } : { id: crypto.randomUUID(), fresh: true }
}

const visitorCookie = (id: string) =>
  `${COOKIE}=${id}; Path=/api/avatar; Max-Age=${2 * 86_400}; HttpOnly; Secure; SameSite=Lax`
