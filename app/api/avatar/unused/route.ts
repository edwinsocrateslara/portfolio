// The page reports a call that never started (a blocked microphone, a failed
// connect), and its per-browser and per-IP counts are handed back — once, and
// only for a ticket with no conversation reported (lib/avatar/caps.ts
// refundUnused). The day's budget stays charged.
import { refundUnused } from "@/lib/avatar/caps"
import { avatarEnabled, avatarFake, avatarStore, json, notFound, smallJson } from "@/lib/avatar/server"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  if (!avatarEnabled()) return notFound()
  if (avatarFake()) return json({ ok: true })
  const store = avatarStore()
  const body = await smallJson(req)
  if (!store || !body) return json({ ok: false }, 400)
  const ok = await refundUnused(store, body.ticket).catch(() => false)
  return json({ ok }, ok ? 200 : 400)
}
