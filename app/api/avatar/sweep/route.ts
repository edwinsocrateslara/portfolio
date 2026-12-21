// The daily cron (vercel.json): fetch transcripts that are due, end any
// conversation that has run past the overlong bound, delete what has expired
// — and keep the free Supabase project awake (dailySweep, lib/avatar/caps.ts).
// Vercel signs cron calls with CRON_SECRET; anything else is refused.
import { dailySweep } from "@/lib/avatar/caps"
import { avatarEnabled, avatarNuance, avatarStore, json, notFound } from "@/lib/avatar/server"

export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function GET(req: Request) {
  if (!avatarEnabled()) return notFound()
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return notFound()
  const store = avatarStore()
  // No store configured: nothing to keep awake, and a failed run says so.
  if (!store) return json({ ok: false, store: "unconfigured" }, 503)
  // A missing Nuance key does NOT skip the store: the heartbeat still runs.
  const r = await dailySweep(store, avatarNuance(), Date.now())
  if (!r.storeOk) {
    console.error("avatar sweep: the Supabase store did not answer — paused or unreachable")
    return json({ ok: false, store: "down", saved: r.saved }, 503)
  }
  return json({ ok: true, saved: r.saved, removed: r.removed })
}
