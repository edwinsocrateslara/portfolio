// The shared store: Upstash Redis through Vercel's marketplace, spoken to over
// its REST API with fetch — no client library, because six commands do not
// earn a dependency.
//
// WHY A SHARED STORE AT ALL. The chat's limiter (lib/chat-request.ts) is an
// in-process bucket: each serverless instance keeps its own, which is fine for
// fairness and useless for money. A daily minute budget and a per-IP daily
// limit have to be ONE count across every instance, so they live here.
//
// FAILS CLOSED. Every caller treats a store error as "no session": a budget
// that cannot be read is not a budget that has room.
//
// Env: Vercel's Upstash integration sets KV_REST_API_URL / KV_REST_API_TOKEN;
// a direct Upstash database sets UPSTASH_REDIS_REST_URL / _TOKEN. Either.

export interface Store {
  /** INCRBY, creating the key with a TTL if it did not exist. Returns the new value. */
  incrBy(key: string, by: number, ttlSeconds: number): Promise<number>
  get(key: string): Promise<string | null>
  set(key: string, value: string, ttlSeconds: number): Promise<void>
  del(key: string): Promise<void>
  zadd(key: string, score: number, member: string): Promise<void>
  /** Members with score <= max, lowest first, at most `limit`. */
  zdue(key: string, max: number, limit: number): Promise<string[]>
  zrem(key: string, member: string): Promise<void>
}

export class StoreError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "StoreError"
  }
}

type Cmd = (string | number)[]

export function upstashStore(
  env: Record<string, string | undefined> = process.env,
  fetchImpl: typeof fetch = fetch
): Store | null {
  const url = env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL
  const token = env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null

  async function pipeline(cmds: Cmd[]): Promise<unknown[]> {
    let res: Response
    try {
      res = await fetchImpl(`${url!.replace(/\/$/, "")}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(cmds),
        cache: "no-store",
        signal: AbortSignal.timeout(4_000),
      })
    } catch (e) {
      throw new StoreError(`store unreachable: ${(e as Error).message}`)
    }
    if (!res.ok) throw new StoreError(`store answered ${res.status}`)
    const out = (await res.json()) as { result?: unknown; error?: string }[]
    const failed = out.find((r) => r.error)
    if (failed) throw new StoreError(`store error: ${failed.error}`)
    return out.map((r) => r.result)
  }

  return {
    async incrBy(key, by, ttl) {
      // SET NX first so the TTL exists from the key's first moment; a crash
      // between INCRBY and EXPIRE can then never leave a counter that lives
      // forever.
      const r = await pipeline([["SET", key, 0, "EX", ttl, "NX"], ["INCRBY", key, by]])
      return Number(r[1])
    },
    async get(key) {
      const r = await pipeline([["GET", key]])
      return (r[0] as string | null) ?? null
    },
    async set(key, value, ttl) {
      await pipeline([["SET", key, value, "EX", ttl]])
    },
    async del(key) {
      await pipeline([["DEL", key]])
    },
    async zadd(key, score, member) {
      await pipeline([["ZADD", key, score, member]])
    },
    async zdue(key, max, limit) {
      const r = await pipeline([["ZRANGE", key, "-inf", max, "BYSCORE", "LIMIT", 0, limit]])
      return (r[0] as string[]) ?? []
    },
    async zrem(key, member) {
      await pipeline([["ZREM", key, member]])
    },
  }
}

/** For the gates: the same interface, in memory, with a clock the caller
 *  controls, and a switch that makes every call fail like an outage. */
export function memoryStore(clock: () => number = Date.now) {
  const kv = new Map<string, { v: string; until: number }>()
  const z = new Map<string, Map<string, number>>()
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
    async zadd(key, score, member) {
      guard()
      if (!z.has(key)) z.set(key, new Map())
      z.get(key)!.set(member, score)
    },
    async zdue(key, max, limit) {
      guard()
      return [...(z.get(key) ?? new Map<string, number>())]
        .filter(([, s]) => s <= max)
        .sort((a, b) => a[1] - b[1])
        .slice(0, limit)
        .map(([m]) => m)
    },
    async zrem(key, member) {
      guard()
      z.get(key)?.delete(member)
    },
  }
  return { store, state, kv, z }
}
