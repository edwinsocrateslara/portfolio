// The page's conversation ended — End, her goodbye, the time limit, or the
// tab closing (sendBeacon). Ends it on Nuance's side too, then tries for the
// transcript; if Nuance has not written it yet, the daily sweep gets it.
import { recordEnded, sweepTranscripts } from "@/lib/avatar/caps"
import { avatarEnabled, avatarFake, avatarNuance, avatarStore, json, notFound, smallJson } from "@/lib/avatar/server"

export const dynamic = "force-dynamic"
export const maxDuration = 20

export async function POST(req: Request) {
  if (!avatarEnabled()) return notFound()
  if (avatarFake()) return json({ ok: true })
  const store = avatarStore()
  const nuance = avatarNuance()
  const body = await smallJson(req)
  if (!store || !nuance || !body) return json({ ok: false }, 400)
  const ok = await recordEnded(store, nuance, body.ticket, body.id).catch(() => false)
  if (ok) {
    // "Ready shortly after the conversation ends" (Nuance /transcript). Two
    // tries a few seconds apart; whatever is still missing waits for the cron.
    for (const wait of [3_000, 6_000]) {
      await new Promise((r) => setTimeout(r, wait))
      if ((await sweepTranscripts(store, nuance).catch(() => 0)) > 0) break
    }
  }
  return json({ ok })
}
