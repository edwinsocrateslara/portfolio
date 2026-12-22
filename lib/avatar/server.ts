// What every avatar route shares: the flag, the store, the Nuance client, and
// a small-body reader. Server only.
//
// ── THE FLAG ──────────────────────────────────────────────────────────────
// AVATAR_PANEL=on turns the feature on. Anything else — unset included — is
// off: the panel is not rendered and every route answers 404, so the code can
// land on main without being live. The pages are prerendered, so turning it
// on or off takes a redeploy, not just an env change.
import { nuanceApi } from "./nuance"
import { supabaseStore } from "./store"

export const avatarEnabled = () => process.env.AVATAR_PANEL === "on"

// ── FAKE MODE ─────────────────────────────────────────────────────────────
// AVATAR_FAKE=1 runs a scripted conversation in the page instead of Nuance:
// no key, no store, no credit. It exists so the panel can be looked at, and
// the browser tools run against it, without spending money. REFUSED on
// Vercel production: there it is off whatever the variable says.
export const avatarFake = () =>
  avatarEnabled() && process.env.AVATAR_FAKE === "1" && process.env.VERCEL_ENV !== "production"

// ── THE PREVIEW SHOWS ITS FAILURES ───────────────────────────────────────
// A failure hides the panel without a word — right for a visitor, useless to
// Edwin testing (22 Dec 2026). Off production, the routes say why and the
// panel shows it. Previews are behind Vercel's login; production never does.
export const avatarDebug = () => avatarEnabled() && process.env.VERCEL_ENV !== "production"

export const avatarStore = () => supabaseStore()
export const avatarNuance = () => nuanceApi()

export const notFound = () => new Response(null, { status: 404 })

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  })

/** A JSON body of at most `max` bytes, or null. sendBeacon posts text/plain,
 *  so the content type is not required. */
export async function smallJson(req: Request, max = 2_048): Promise<Record<string, unknown> | null> {
  const declared = Number(req.headers.get("content-length") ?? 0)
  if (declared > max) return null
  const raw = await req.text().catch(() => "")
  if (!raw || raw.length > max) return null
  try {
    const v = JSON.parse(raw)
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null
  } catch {
    return null
  }
}
