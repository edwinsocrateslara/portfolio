// The page reports the conversation id its ticket started, so the transcript
// can be fetched later. Only an id bound to a ticket this site issued is
// recorded (lib/avatar/caps.ts recordStarted).
import { recordStarted } from "@/lib/avatar/caps"
import { avatarEnabled, avatarFake, avatarStore, json, notFound, smallJson } from "@/lib/avatar/server"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  if (!avatarEnabled()) return notFound()
  if (avatarFake()) return json({ ok: true })
  const store = avatarStore()
  const body = await smallJson(req)
  if (!store || !body) return json({ ok: false }, 400)
  const ok = await recordStarted(store, body.ticket, body.id).catch(() => false)
  return json({ ok }, ok ? 200 : 400)
}
