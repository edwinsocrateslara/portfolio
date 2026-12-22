// Whether the panel should show at all: flag, budget, a retired persona,
// Nuance's balance and free slots (cached a minute). Read once per visit by
// the panel; nothing about the visitor is involved.
import { availabilityVerdict } from "@/lib/avatar/caps"
import { avatarDebug, avatarEnabled, avatarFake, avatarNuance, avatarStore, json, notFound } from "@/lib/avatar/server"

export const dynamic = "force-dynamic"

export async function GET() {
  if (!avatarEnabled()) return notFound()
  if (avatarFake()) return json({ available: true, ...(avatarDebug() ? { debug: true, reason: "ok (fake)" } : {}) })
  const reason = await availabilityVerdict({
    enabled: avatarEnabled(),
    store: avatarStore(),
    nuance: avatarNuance(),
  })
  return json({ available: reason === "ok", ...(avatarDebug() ? { debug: true, reason } : {}) })
}
