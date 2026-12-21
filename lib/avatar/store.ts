// The shared store: a Supabase Postgres, spoken to through its REST API
// (/rest/v1/rpc/...) with fetch — no client library, because eight calls do
// not earn a dependency, and no Postgres connection, so serverless has
// nothing to pool. The tables and functions are
// supabase/migrations/20261221000000_avatar_store.sql.
//
// SUPABASE, NOT UPSTASH (Edwin, 21 December 2026): he already runs Supabase
// and would rather not add a service. His account is on a PAID plan, so the
// free plan's pause-after-a-quiet-week does not apply — that pause would
// have taken the store down and hidden the panel, and it is why the choice
// is safe. If the project ever moves to a free plan, that risk returns.
//
// WHY A SHARED STORE AT ALL. The chat's limiter (lib/chat-request.ts) is an
// in-process bucket: each serverless instance keeps its own, which is fine for
// fairness and useless for money. A daily minute budget and a per-IP daily
// limit have to be ONE count across every instance, so they live here.
//
// FAILS CLOSED. Every caller treats a store error as "no session": a budget
// that cannot be read is not a budget that has room.
//
// Env: SUPABASE_URL, and SUPABASE_SECRET_KEY (a new-style sb_secret_ key) or
// SUPABASE_SERVICE_ROLE_KEY (a legacy JWT). Server-only: never NEXT_PUBLIC_.

export interface Store {
  /** INCRBY, creating the key with a TTL if it did not exist. Returns the new value. */
  incrBy(key: string, by: number, ttlSeconds: number): Promise<number>
  get(key: string): Promise<string | null>
  set(key: string, value: string, ttlSeconds: number): Promise<void>
  del(key: string): Promise<void>
  /** With ttlSeconds, the member leaves the set when it expires. */
  zadd(key: string, score: number, member: string, ttlSeconds?: number): Promise<void>
  /** Members with score <= max, lowest first, at most `limit`. */
  zdue(key: string, max: number, limit: number): Promise<string[]>
  zrem(key: string, member: string): Promise<void>
  /** Deletes what has expired; returns how many entries went. Reads already
   *  ignore expired entries — this is housekeeping. */
  cleanup(): Promise<number>
}

export class StoreError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "StoreError"
  }
}

export function supabaseStore(
  env: Record<string, string | undefined> = process.env,
  fetchImpl: typeof fetch = fetch
): Store | null {
  const url = env.SUPABASE_URL
  const key = env.SUPABASE_SECRET_KEY ?? env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  // A new secret key is not a JWT and goes in apikey alone; a legacy
  // service_role key is a JWT and also goes in Authorization.
  const headers: Record<string, string> = { apikey: key, "Content-Type": "application/json" }
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`

  async function rpc(fn: string, args: Record<string, unknown>): Promise<unknown> {
    let res: Response
    try {
      res = await fetchImpl(`${url!.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
        cache: "no-store",
        signal: AbortSignal.timeout(4_000),
      })
    } catch (e) {
      throw new StoreError(`store unreachable: ${(e as Error).message}`)
    }
    if (!res.ok) throw new StoreError(`store answered ${res.status}`)
    // A void function answers 204 with no body.
    const text = await res.text()
    return text ? JSON.parse(text) : null
  }

  return {
    async incrBy(key, by, ttl) {
      const n = Number(await rpc("avatar_incr", { p_key: key, p_by: by, p_ttl: ttl }))
      if (!Number.isFinite(n)) throw new StoreError("store returned a non-number count")
      return n
    },
    async get(key) {
      const v = await rpc("avatar_get", { p_key: key })
      return typeof v === "string" ? v : null
    },
    async set(key, value, ttl) {
      await rpc("avatar_set", { p_key: key, p_value: value, p_ttl: ttl })
    },
    async del(key) {
      await rpc("avatar_del", { p_key: key })
    },
    async zadd(key, score, member, ttl) {
      await rpc("avatar_zadd", { p_set: key, p_score: score, p_member: member, p_ttl: ttl ?? null })
    },
    async zdue(key, max, limit) {
      const v = await rpc("avatar_zdue", { p_set: key, p_max: max, p_limit: limit })
      if (!Array.isArray(v)) throw new StoreError("store returned a non-list")
      return v.map(String)
    },
    async zrem(key, member) {
      await rpc("avatar_zrem", { p_set: key, p_member: member })
    },
    async cleanup() {
      return Number(await rpc("avatar_cleanup", {})) || 0
    },
  }
}

/** For the gates: the same interface, in memory, with a clock the caller
 *  controls, and a switch that makes every call fail like an outage. */
export function memoryStore(clock: () => number = Date.now) {
  const kv = new Map<string, { v: string; until: number }>()
  const z = new Map<string, Map<string, { score: number; until: number }>>()
  const state = { down: false }
  const live = (k: string) => {
    const e = kv.get(k)
    if (e && e.until <= clock()) kv.delete(k)
    return kv.get(k)
  }
  const guard = () => {
    if (state.down) throw new StoreError("store unreachable (simulated)")
  }
  const store: Store = {
    async incrBy(key, by, ttl) {
      guard()
      const e = live(key)
      const v = Number(e?.v ?? 0) + by
      kv.set(key, { v: String(v), until: e?.until ?? clock() + ttl * 1000 })
      return v
    },
    async get(key) {
      guard()
      return live(key)?.v ?? null
    },
    async set(key, value, ttl) {
      guard()
      kv.set(key, { v: value, until: clock() + ttl * 1000 })
    },
    async del(key) {
      guard()
      kv.delete(key)
    },
    async zadd(key, score, member, ttl) {
      guard()
      if (!z.has(key)) z.set(key, new Map())
      z.get(key)!.set(member, { score, until: ttl == null ? Infinity : clock() + ttl * 1000 })
    },
    async zdue(key, max, limit) {
      guard()
      return [...(z.get(key) ?? new Map<string, { score: number; until: number }>())]
        .filter(([, e]) => e.score <= max && e.until > clock())
        .sort((a, b) => a[1].score - b[1].score)
        .slice(0, limit)
        .map(([m]) => m)
    },
    async zrem(key, member) {
      guard()
      z.get(key)?.delete(member)
    },
    async cleanup() {
      guard()
      let n = 0
      for (const [k, e] of kv) if (e.until <= clock()) (kv.delete(k), n++)
      for (const set of z.values()) for (const [m, e] of set) if (e.until <= clock()) (set.delete(m), n++)
      return n
    },
  }
  return { store, state, kv, z }
}
