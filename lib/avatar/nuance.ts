// Nuance's REST API, server side. NUANCE_API_KEY is read here and nowhere
// else; this module is imported only by route handlers and the gates (which
// pass their own fetch). Shapes from docs.nuancelabs.ai/openapi.json, read
// 19 December 2026 — NOTE the nuance-pilot's `available_credits` shape is
// gone: the balance is `billing.available`, in MILLIONTHS OF A DOLLAR.
import { sessionTokenRequest } from "./persona"

const API = "https://api.nuancelabs.ai"

export class NuanceError extends Error {
  status: number
  code: string | null
  constructor(status: number, code: string | null, detail: string) {
    super(`Nuance ${status}${code ? ` ${code}` : ""}: ${detail}`)
    this.name = "NuanceError"
    this.status = status
    this.code = code
  }
}

export type Usage = {
  active_sessions: number
  limits: { concurrent_sessions: number; hourly_conversations: number }
  /** null when the organization has no billing; treated as no balance. */
  billing: { available: number; per_hour: number } | null
}

export type ActiveConversation = { id: string; status: string; started_at: string | null }

export type TranscriptTurn = { role: string; content: string; start: number; end: number }

export interface NuanceApi {
  usage(): Promise<Usage>
  mint(endUserId: string): Promise<{ token: string }>
  active(): Promise<ActiveConversation[]>
  /** Ends it like a hang-up; safe twice. null when Nuance does not know it
   *  (gone, or not this organization's). */
  end(id: string): Promise<boolean>
  /** null until Nuance has written it; throws 404 for an id that is not ours. */
  transcript(id: string): Promise<{ turns: TranscriptTurn[] } | null>
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function nuanceApi(key = process.env.NUANCE_PORTFOLIO_API_KEY, fetchImpl: typeof fetch = fetch): NuanceApi | null {
  if (!key) return null
  const auth = { Authorization: `Bearer ${key}` }

  async function call(path: string, init: RequestInit = {}): Promise<Response> {
    const res = await fetchImpl(`${API}${path}`, {
      ...init,
      headers: { ...auth, ...(init.headers ?? {}) },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    })
    if (res.ok || res.status === 404) return res
    const body = (await res.json().catch(() => null)) as
      | { code?: string; detail?: unknown; error?: { code?: string; message?: string } }
      | null
    // Safety refusals carry the code in error.code (docs /errors#safety-refusals).
    const code = body?.code ?? body?.error?.code ?? null
    const detail = typeof body?.detail === "string" ? body.detail : body?.error?.message ?? res.statusText
    throw new NuanceError(res.status, code, detail)
  }

  return {
    async usage() {
      return (await (await call("/usage")).json()) as Usage
    },
    async mint(endUserId) {
      const res = await call("/session-tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sessionTokenRequest(endUserId)),
      })
      if (res.status === 404) throw new NuanceError(404, null, "session-tokens not found")
      return (await res.json()) as { token: string }
    },
    async active() {
      return ((await (await call("/conversations/active")).json()) as { items: ActiveConversation[] }).items
    },
    async end(id) {
      if (!UUID.test(id)) return false
      // Content-Length: 0 on an empty POST, or Nuance answers 411.
      const res = await call(`/conversation/${id}/end`, { method: "POST", body: "" })
      return res.status !== 404
    },
    async transcript(id) {
      if (!UUID.test(id)) throw new NuanceError(400, "bad_id", "not a conversation id")
      const res = await call(`/conversation/${id}/transcript`)
      if (res.status === 404) throw new NuanceError(404, "not_found", "no such conversation")
      return (await res.json()) as { turns: TranscriptTurn[] } | null
    },
  }
}
