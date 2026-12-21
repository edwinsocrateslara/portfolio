// Answers Amelia's read_section calls from lib/edwin-context.md — the file the
// chat reads, through lib/avatar/sections.ts. The page relays each call here
// and sends the result back to her. show_link is answered by the page itself.
import { clientKey, rateLimit } from "@/lib/chat-request"
import { answerReadSection } from "@/lib/avatar/sections"
import { avatarEnabled, json, notFound, smallJson } from "@/lib/avatar/server"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  if (!avatarEnabled()) return notFound()
  if (!rateLimit(`avatar-tool:${await clientKey(req)}`)) {
    return json({ error: { message: "Too many lookups. Try again in a moment." } }, 429)
  }
  const body = await smallJson(req)
  if (!body || body.name !== "read_section") {
    return json({ error: { message: "Unknown tool." } }, 400)
  }
  return json(answerReadSection(body.arguments))
}
