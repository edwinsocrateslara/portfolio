// Admission control for the voice avatar: what has to be true before a
// stranger's click is allowed to spend money.
//
// ── WHY THIS IS NOT LIKE THE CHAT ─────────────────────────────────────────
// The chat's ceiling is the Anthropic console spend cap (lib/chat-request.ts
// says so). Nuance has no such thing: no account-level spend cap, only a
// monthly limit on auto top-up. The balance is shared with the nuance-pilot
// journal, one account, one $10 of credit. So THESE CAPS ARE THE CEILING,
// and they are built to fail closed:
//
//   1. PER SESSION — the conversation's length, in seconds.
//   2. PER BROWSER, PER DAY — so one visitor cannot spend the day. Keyed by
//      a first-party cookie (Edwin, 22 Dec 2026), not the address: per-IP
//      could not tell one person calling twice from two colleagues on one
//      office network. Clearing cookies gets round it; the budget caps the
//      spend either way. A high PER-IP cap stays as an abuse backstop.
//   3. A DAILY MINUTE BUDGET, in the shared store — so everyone together
//      cannot spend more than the day's share. Charged at the FULL session
//      length when the token is minted, never refunded: pessimistic on
//      purpose, so a session that runs to its cap was already paid for.
//   4. A PRE-MINT /usage CHECK — Nuance's own balance, less a reserve the
//      journal keeps, must cover one more session; and the 4 concurrent slots
//      must leave one free for the journal.
//
// Any store or Nuance error refuses. Every refusal rolls back what the
// earlier steps counted, so a refused visitor is not charged a session.
//
// ── WHAT A MODIFIED CLIENT CAN STILL DO, said plainly ─────────────────────
// Nuance takes `max_session_seconds` from the BROWSER when it creates the
// conversation, not from the token. A visitor who mints a token here and
// starts it with their own client can ask for Nuance's maximum, 60 minutes
// ($6). sweepOverlong() closes most of that: every mint, status read and cron
// run ends any of the organization's conversations older than OVERLONG — set
// above the journal's 590 s cap so it never cuts the journal off. Between
// sweeps a session can overrun. The hard bound is the balance itself: keep
// auto top-up OFF, and the most this can ever cost is what is on the account.
//
// Imported by scripts/check-api.mjs under type-stripping: relative imports,
// no enums, no parameter properties.
import type { NuanceApi, TranscriptTurn } from "./nuance"
import { NuanceError, UUID } from "./nuance"
import type { Store } from "./store"

export const AVATAR_CAPS = {
  /** 1. One conversation: 600 s, 10 minutes (Edwin, 22 Dec 2026: 3 minutes
   *  was too short to talk anyone through the work). Nuance cues her to
   *  wrap up about 30 s before the end, natively. Billed by the second from
   *  when she starts (docs /limits), so $1.00 at most at $6 an hour, less if
   *  the visitor ends sooner. Kept a minute under OVERLONG, which ends any
   *  conversation past it. */
  sessionSeconds: 600,
  /** 2. Sessions one browser (the avatar_visitor cookie) may start in a UTC
   *  day. A call that never started is handed back (refundUnused). */
  perBrowserPerDay: 2,
  /** 2b. Sessions one address may start in a UTC day: an abuse backstop for
   *  a client that drops its cookie, set high so an office network is never
   *  the limit. At today's budget (6 calls) it cannot bind; it starts to
   *  matter if the budget is raised. */
  perIpPerDay: 8,
  /** 3. Session-seconds the whole site may mint in a UTC day: 60 minutes
   *  (Edwin, 22 Dec 2026, with 10-minute calls) — 6 full sessions, at most
   *  $6 a day at $6 an hour. Room for three visitors at their per-IP limit,
   *  so one visitor cannot spend the day. */
  dailyBudgetSeconds: 60 * 60,
  /** 4a. Balance kept for the journal, in millionths of a dollar: $2. A mint
   *  needs this PLUS one session's cost available. */
  reserveMicroUsd: 2_000_000,
  /** 4b. Concurrent slots left free for the journal. */
  keepFreeSessions: 1,
  /** Any conversation older than this is ended by sweepOverlong(). Above the
   *  journal's 590 s cap so the journal is never cut off. */
  overlongSeconds: 660,
  /** A minted session's ticket: how long the page has to report its id. */
  ticketSeconds: 15 * 60,
  /** How long a transcript is kept. */
  transcriptDays: 90,
  /** A retired persona, a refused review or a paused organization hides the
   *  panel for everyone for this long, then the next mint tries again. */
  disabledSeconds: 24 * 60 * 60,
} as const

export type Refusal =
  | "off"
  | "store-down"
  | "disabled"
  | "ip-limit"
  | "browser-limit"
  | "budget"
  | "nuance-down"
  | "low-balance"
  | "busy"

export type Admission =
  | { ok: true; token: string; ticket: string; maxSessionSeconds: number }
  | { ok: false; status: number; reason: Refusal; detail?: string }

export type Deps = {
  enabled: boolean
  store: Store | null
  nuance: NuanceApi | null
  /** Hashed client address (lib/chat-request.ts clientKey). Never the address. */
  clientKey: string
  /** The browser's avatar_visitor cookie, a random UUID the server issued.
   *  Also the end_user_id Nuance gets. */
  browserKey: string
  now?: number
  caps?: typeof AVATAR_CAPS
  newTicket?: () => string
  /** False only off production (the session route passes !avatarDebug()):
   *  Edwin testing on a preview kept hitting his own limit (22 Dec 2026).
   *  Lifts the per-browser and per-IP counts; the daily budget and Nuance's
   *  balance still apply there. */
  visitorLimits?: boolean
}

const day = (now: number) => new Date(now).toISOString().slice(0, 10)
export const KEYS = {
  disabled: "avatar:disabled",
  ip: (d: string, k: string) => `avatar:ip:${d}:${k}`,
  browser: (d: string, k: string) => `avatar:browser:${d}:${k}`,
  budget: (d: string) => `avatar:budget:${d}`,
  ticket: (t: string) => `avatar:ticket:${t}`,
  usageOk: "avatar:usage-ok",
  pending: "avatar:pending",
  transcript: (id: string) => `avatar:transcript:${id}`,
  index: "avatar:transcripts",
}

const DISABLING = new Set([
  // The persona is gone (Sam and Sonia went this way).
  "persona_unavailable",
  "unknown_persona",
  "reserved_persona",
  "persona_not_served",
  // The prompt cannot start: a refused review, or today's reviews used up.
  "app_review_refused",
  "app_review_held",
  "instructions_refused",
  // The organization cannot start anything.
  "organization_paused",
  "organization_suspended",
])

/** Does the balance and the slot count allow one more session? */
export function usageAllows(
  u: { active_sessions: number; limits: { concurrent_sessions: number }; billing: { available: number; per_hour: number } | null },
  caps: typeof AVATAR_CAPS = AVATAR_CAPS
): "ok" | "low-balance" | "busy" {
  if (!u.billing) return "low-balance"
  const cost = Math.ceil((u.billing.per_hour * caps.sessionSeconds) / 3600)
  if (u.billing.available < caps.reserveMicroUsd + cost) return "low-balance"
  if (u.active_sessions >= u.limits.concurrent_sessions - caps.keepFreeSessions) return "busy"
  return "ok"
}

/** Mint one session, or say why not. */
export async function admit(deps: Deps): Promise<Admission> {
  const caps = deps.caps ?? AVATAR_CAPS
  const now = deps.now ?? Date.now()
  if (!deps.enabled) return { ok: false, status: 404, reason: "off" }
  const { store, nuance } = deps
  if (!store) return { ok: false, status: 503, reason: "store-down" }
  if (!nuance) return { ok: false, status: 503, reason: "nuance-down" }

  const d = day(now)
  const ipKey = KEYS.ip(d, deps.clientKey)
  const browserKey = KEYS.browser(d, deps.browserKey)
  const counted = deps.visitorLimits !== false
  const budgetKey = KEYS.budget(d)
  const undo: (() => Promise<unknown>)[] = []
  // `detail` is what Nuance said, for the preview's failure panel only; the
  // route drops it on production.
  const refuse = async (status: number, reason: Refusal, detail?: string): Promise<Admission> => {
    for (const u of undo.reverse()) await u().catch(() => {})
    return { ok: false, status, reason, ...(detail ? { detail: detail.slice(0, 300) } : {}) }
  }

  try {
    if (await store.get(KEYS.disabled)) return refuse(503, "disabled")

    // 2. Per browser, then the per-IP backstop. Counted first and rolled
    //    back on any later refusal. Not on a preview (visitorLimits false):
    //    there it is Edwin, testing.
    if (counted) {
      const mine = await store.incrBy(browserKey, 1, 2 * 86_400)
      undo.push(() => store.incrBy(browserKey, -1, 2 * 86_400))
      if (mine > caps.perBrowserPerDay) return refuse(429, "browser-limit")
      const ours = await store.incrBy(ipKey, 1, 2 * 86_400)
      undo.push(() => store.incrBy(ipKey, -1, 2 * 86_400))
      if (ours > caps.perIpPerDay) return refuse(429, "ip-limit")
    }

    // 3. The day's budget, charged at the full session length.
    const spent = await store.incrBy(budgetKey, caps.sessionSeconds, 2 * 86_400)
    undo.push(() => store.incrBy(budgetKey, -caps.sessionSeconds, 2 * 86_400))
    if (spent > caps.dailyBudgetSeconds) return refuse(429, "budget")
  } catch {
    return refuse(503, "store-down")
  }

  // Best effort, never a reason to refuse: end anything running too long.
  await sweepOverlong(nuance, now, caps).catch(() => {})

  // 4. Nuance's own numbers, read right before the mint.
  try {
    const verdict = usageAllows(await nuance.usage(), caps)
    if (verdict !== "ok") return refuse(503, verdict)
  } catch {
    return refuse(503, "nuance-down")
  }

  let token: string
  try {
    // end_user_id: the browser's cookie, so Nuance's per-user pause after
    // policy endings lands on that visitor and not on the whole site.
    token = (await nuance.mint(`web-${deps.browserKey}`)).token
  } catch (e) {
    const code = e instanceof NuanceError ? e.code : null
    const detail = e instanceof Error ? e.message : String(e)
    if (code && DISABLING.has(code)) {
      await store.set(KEYS.disabled, code, caps.disabledSeconds).catch(() => {})
      return refuse(503, "disabled", detail)
    }
    if (code === "credits_spent") return refuse(503, "low-balance", detail)
    if (code === "start_limit" || code === "concurrency_limit") return refuse(503, "busy", detail)
    return refuse(503, "nuance-down", detail)
  }

  const ticket = (deps.newTicket ?? (() => crypto.randomUUID()))()
  try {
    // What this mint counted, so refundUnused can hand it back.
    const t: Ticket = { at: now, ...(counted ? { refund: [browserKey, ipKey] } : {}) }
    await store.set(KEYS.ticket(ticket), JSON.stringify(t), caps.ticketSeconds)
  } catch {
    // The token is minted but unbound: the session can run, its transcript
    // cannot be recorded. Refusing would waste the mint; the budget already
    // counted it. So it proceeds.
  }
  return { ok: true, token, ticket, maxSessionSeconds: caps.sessionSeconds }
}

/** Whether to show the panel at all. No IP check — that is per click — and
 *  Nuance's numbers are cached for a minute in the store, so page views do
 *  not become /usage calls. */
export async function availability(deps: Omit<Deps, "clientKey" | "browserKey">): Promise<boolean> {
  return (await availabilityVerdict(deps)) === "ok"
}

/** Why the panel is or is not offered: "ok", or the reason, with the
 *  Nuance code that disabled it. Shown on the preview's failure panel. */
export async function availabilityVerdict(deps: Omit<Deps, "clientKey" | "browserKey">): Promise<string> {
  const caps = deps.caps ?? AVATAR_CAPS
  const now = deps.now ?? Date.now()
  if (!deps.enabled) return "off"
  if (!deps.store) return "store-down: no Supabase URL or key"
  if (!deps.nuance) return "nuance-down: no Nuance key"
  try {
    const disabled = await deps.store.get(KEYS.disabled)
    if (disabled) return `disabled: Nuance said ${disabled} (for up to 24 hours; delete the avatar:disabled row to retry)`
    const spent = Number((await deps.store.get(KEYS.budget(day(now)))) ?? 0)
    if (spent + caps.sessionSeconds > caps.dailyBudgetSeconds) return `budget: ${spent} of ${caps.dailyBudgetSeconds} seconds used today`
    const cached = await deps.store.get(KEYS.usageOk)
    if (cached !== null) return cached === "1" ? "ok" : cached === "0" ? "low-balance or busy" : cached
    await sweepOverlong(deps.nuance, now, caps).catch(() => {})
    const verdict = usageAllows(await deps.nuance.usage(), caps)
    await deps.store.set(KEYS.usageOk, verdict === "ok" ? "1" : verdict, 60)
    return verdict
  } catch (e) {
    return `store or nuance unreachable: ${e instanceof Error ? e.message : String(e)}`.slice(0, 300)
  }
}

/** End every conversation of the organization that has run past
 *  OVERLONG. The bound on a client that asked Nuance for more than the cap. */
export async function sweepOverlong(nuance: NuanceApi, now: number, caps: typeof AVATAR_CAPS = AVATAR_CAPS) {
  for (const c of await nuance.active()) {
    if (!c.started_at) continue
    if (now - Date.parse(c.started_at) > caps.overlongSeconds * 1000) await nuance.end(c.id)
  }
}

type Ticket = { at: number; id?: string; refund?: string[] }

async function readTicket(store: Store, ticket: unknown): Promise<Ticket | null> {
  if (typeof ticket !== "string" || !UUID.test(ticket)) return null
  const raw = await store.get(KEYS.ticket(ticket))
  return raw ? (JSON.parse(raw) as Ticket) : null
}

/** The page reports its conversation id. Bound to the ticket, once: so only
 *  a conversation THIS site minted is ever recorded — never the journal's. */
export async function recordStarted(store: Store, ticket: unknown, id: unknown, now = Date.now()): Promise<boolean> {
  if (typeof id !== "string" || !UUID.test(id)) return false
  const t = await readTicket(store, ticket)
  if (!t || (t.id && t.id !== id)) return false
  if (!t.id) {
    await store.set(KEYS.ticket(ticket as string), JSON.stringify({ ...t, id }), AVATAR_CAPS.ticketSeconds)
    // Due for its transcript a few minutes on: after the longest session.
    await store.zadd(KEYS.pending, now + (AVATAR_CAPS.sessionSeconds + 60) * 1000, `${id}|${now}`)
  }
  return true
}

/** A call that never started is handed back (Edwin, 22 Dec 2026): a
 *  blocked microphone or a failed connect should not cost the visitor one of
 *  their calls. "Never started" means no conversation was ever reported for
 *  the ticket (recordStarted). Hands back the per-browser and per-IP counts
 *  — NOT the budget, which stays charged — and spends the ticket, so it
 *  works once. A modified client that starts a conversation and never
 *  reports it gets its count back; the budget still bounds what that costs. */
export async function refundUnused(store: Store, ticket: unknown): Promise<boolean> {
  const t = await readTicket(store, ticket)
  if (!t || t.id) return false
  await store.del(KEYS.ticket(ticket as string))
  for (const key of t.refund ?? []) await store.incrBy(key, -1, 2 * 86_400)
  return true
}

/** The page ended its conversation (or is closing). Ends it on Nuance's side
 *  too, and makes its transcript due now. */
export async function recordEnded(store: Store, nuance: NuanceApi, ticket: unknown, id: unknown, now = Date.now()): Promise<boolean> {
  const t = await readTicket(store, ticket)
  if (!t || !t.id || t.id !== id) return false
  await nuance.end(t.id).catch(() => false)
  await store.del(KEYS.ticket(ticket as string))
  // Re-scored to now: due at the next sweep.
  await store.zadd(KEYS.pending, now, `${t.id}|${t.at}`)
  return true
}

export type QA = { question: string; answer: string; at: string }

/** A transcript as question, answer and timestamp. Consecutive turns by the
 *  same speaker are joined; her opening (before anyone asked) is an answer
 *  to an empty question, so nothing she said is lost. */
export function toPairs(turns: TranscriptTurn[], startedAtMs: number): QA[] {
  const pairs: QA[] = []
  let q: { text: string; start: number } | null = null
  let a = ""
  const flush = () => {
    if (!q && !a) return
    pairs.push({
      question: q?.text ?? "",
      answer: a.trim(),
      at: new Date(startedAtMs + Math.round((q?.start ?? 0) * 1000)).toISOString(),
    })
    q = null
    a = ""
  }
  for (const t of [...turns].sort((x, y) => x.start - y.start)) {
    const text = String(t.content ?? "").trim()
    if (!text) continue
    if (t.role === "user") {
      if (a) flush()
      q = q ? { text: `${q.text} ${text}`, start: q.start } : { text, start: t.start }
    } else {
      a = a ? `${a} ${text}` : text
    }
  }
  flush()
  return pairs
}

/** Fetch the transcripts that are due and keep them. Run by every ended
 *  session and by the daily cron. A transcript not ready yet is retried in an
 *  hour; one still missing after 3 days, or that Nuance does not know, is
 *  dropped. 3 days of hourly retries bounds the pending set; it is not a
 *  claim about how long Nuance keeps anything. */
/** The daily cron's work (/api/avatar/sweep). It is ALSO what keeps the
 *  free Supabase project awake (Edwin, 22 Dec 2026): a free project pauses
 *  after a week without database activity, stays paused until restored by
 *  hand, and the panel is dark meanwhile. So the store is queried on EVERY
 *  run — a quiet day with nothing to fetch included, and with no Nuance key
 *  too — by cleanup(), a DELETE on both tables, which is the heartbeat. Its
 *  failure is not swallowed: storeOk false makes the route answer 503, so a
 *  run against a paused or unreachable store shows as failed in Vercel's
 *  cron log. Nuance's parts may fail quietly; they retry tomorrow. */
export async function dailySweep(store: Store, nuance: NuanceApi | null, now = Date.now()) {
  if (nuance) await sweepOverlong(nuance, now).catch(() => {})
  const saved = nuance ? await sweepTranscripts(store, nuance, now, 50).catch(() => 0) : 0
  try {
    return { storeOk: true, saved, removed: await store.cleanup() }
  } catch {
    return { storeOk: false, saved, removed: 0 }
  }
}

export async function sweepTranscripts(store: Store, nuance: NuanceApi, now = Date.now(), limit = 10) {
  let saved = 0
  for (const member of await store.zdue(KEYS.pending, now, limit)) {
    const [id, at] = member.split("|")
    const startedAt = Number(at)
    let tr: { turns: TranscriptTurn[] } | null
    try {
      tr = await nuance.transcript(id)
    } catch (e) {
      if (e instanceof NuanceError && e.status === 404) await store.zrem(KEYS.pending, member)
      continue
    }
    if (!tr) {
      await store.zrem(KEYS.pending, member)
      if (now - startedAt < 3 * 86_400_000) await store.zadd(KEYS.pending, now + 3_600_000, member)
      continue
    }
    const record = { id, startedAt: new Date(startedAt).toISOString(), pairs: toPairs(tr.turns, startedAt) }
    await store.set(KEYS.transcript(id), JSON.stringify(record), AVATAR_CAPS.transcriptDays * 86_400)
    // The index entry expires with the transcript it points to.
    await store.zadd(KEYS.index, startedAt, id, AVATAR_CAPS.transcriptDays * 86_400)
    await store.zrem(KEYS.pending, member)
    saved++
  }
  return saved
}
