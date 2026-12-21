// The daily cron (vercel.json): fetch transcripts that are due, end any
// conversation that has run past the overlong bound, and delete what has
// expired from the store. Vercel signs cron calls
// with CRON_SECRET; anything else is refused.
import { sweepOverlong, sweepTranscripts } from "@/lib/avatar/caps"
import { avatarEnabled, avatarNuance, avatarStore, json, notFound } from "@/lib/avatar/server"

export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function GET(req: Request) {
  if (!avatarEnabled()) return notFound()
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return notFound()
  const store = avatarStore()
  const nuance = avatarNuance()
  if (!store || !nuance) return json({ ok: false }, 503)
  await sweepOverlong(nuance, Date.now()).catch(() => {})
  const saved = await sweepTranscripts(store, nuance, Date.now(), 50).catch(() => 0)
  // Postgres has no TTL: expired counters, tickets and 90-day transcripts are
  // deleted here, once a day.
  const removed = await store.cleanup().catch(() => 0)
  return json({ ok: true, saved, removed })
}
