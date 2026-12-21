// The voice panel's store, end to end: supabase/migrations/*_avatar_store.sql
// applied to a real Postgres, served by a real PostgREST (the REST layer
// Supabase runs), and driven by lib/avatar/store.ts supabaseStore — the code
// the panel uses. check:api tests what the adapter SENDS; this tests what the
// SQL DOES with it.
//
// NOT PART OF THE BUILD: it needs Docker. Run it after any change to the
// migration or the adapter:
//
//   node --import ./scripts/ts-extensionless.mjs scripts/test-avatar-store.mjs
//
// It starts two containers and a network, all named avatar-store-test-*, and
// removes them when it finishes, pass or fail. No Supabase account is
// touched. What it cannot test: Supabase's API gateway in front of
// PostgREST, which is what reads the apikey header for a new sb_secret_ key.
// Here the server key is a legacy-style JWT for service_role.
import { execFileSync } from "child_process"
import { readFileSync, readdirSync } from "fs"
import { createHmac } from "crypto"
import { createServer } from "http"

const { supabaseStore } = await import("../lib/avatar/store.ts")

const NAME = "avatar-store-test"
const PORT = 3391
// Supabase's gateway serves PostgREST under /rest/v1; bare PostgREST serves
// it at /. A pass-through on GATEWAY strips the prefix, so the adapter's
// real URLs are the ones exercised.
const GATEWAY = 3392
const SECRET = "a-test-only-jwt-secret-that-is-at-least-32-chars"
const docker = (...args) => execFileSync("docker", args, { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url")
const jwt = (role) => {
  const head = b64({ alg: "HS256", typ: "JWT" })
  const body = b64({ role, exp: Math.floor(Date.now() / 1000) + 3600 })
  return `${head}.${body}.${createHmac("sha256", SECRET).update(`${head}.${body}`).digest("base64url")}`
}

const problems = []
let ran = 0
const expect = (name, cond, detail = "") => {
  ran++
  if (!cond) problems.push(`${name}${detail ? ` — ${detail}` : ""}`)
}

function teardown() {
  for (const c of [`${NAME}-rest`, `${NAME}-db`]) {
    try { docker("rm", "-f", c) } catch {}
  }
  try { docker("network", "rm", NAME) } catch {}
}

// Supabase's roles and its default grants in public — the ones the
// migration's revokes have to beat.
const BOOTSTRAP = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role authenticator login password 'test' noinherit;
grant anon, authenticated, service_role to authenticator;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`

let gateway = null
teardown()
try {
  docker("network", "create", NAME)
  docker("run", "-d", "--name", `${NAME}-db`, "--network", NAME, "-e", "POSTGRES_PASSWORD=test", "postgres:17-alpine")
  for (let i = 0; ; i++) {
    try { docker("exec", `${NAME}-db`, "pg_isready", "-U", "postgres", "-h", "127.0.0.1"); break } catch {}
    if (i > 60) throw new Error("Postgres did not start")
    await sleep(1000)
  }
  await sleep(1500)
  const psql = (sql) => execFileSync("docker", ["exec", "-i", `${NAME}-db`, "psql", "-v", "ON_ERROR_STOP=1", "-U", "postgres", "-q"], { input: sql, encoding: "utf8" })
  psql(BOOTSTRAP)
  const migration = readdirSync("supabase/migrations").find((f) => f.endsWith("_avatar_store.sql"))
  psql(readFileSync(`supabase/migrations/${migration}`, "utf8"))

  docker("run", "-d", "--name", `${NAME}-rest`, "--network", NAME, "-p", `${PORT}:3000`,
    "-e", `PGRST_DB_URI=postgres://authenticator:test@${NAME}-db:5432/postgres`,
    "-e", "PGRST_DB_SCHEMAS=public", "-e", "PGRST_DB_ANON_ROLE=anon", "-e", `PGRST_JWT_SECRET=${SECRET}`,
    "postgrest/postgrest")
  for (let i = 0; ; i++) {
    try { if ((await fetch(`http://localhost:${PORT}/`)).status < 500) break } catch {}
    if (i > 60) throw new Error("PostgREST did not start")
    await sleep(1000)
  }
  const version = docker("exec", `${NAME}-db`, "psql", "-U", "postgres", "-tAc", "show server_version")

  gateway = createServer(async (req, res) => {
    if (!req.url.startsWith("/rest/v1/")) return res.writeHead(404).end()
    const chunks = []
    for await (const c of req) chunks.push(c)
    const headers = { "Content-Type": req.headers["content-type"] ?? "application/json" }
    if (req.headers.authorization) headers.Authorization = req.headers.authorization
    const r = await fetch(`http://localhost:${PORT}${req.url.slice("/rest/v1".length)}`, {
      method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined,
    })
    res.writeHead(r.status, { "Content-Type": r.headers.get("content-type") ?? "text/plain" }).end(Buffer.from(await r.arrayBuffer()))
  })
  await new Promise((r) => gateway.listen(GATEWAY, r))
  const store = supabaseStore({ SUPABASE_URL: `http://localhost:${GATEWAY}`, SUPABASE_SERVICE_ROLE_KEY: jwt("service_role") })

  // Counters: atomic, TTL from creation, never extended.
  expect("incr creates at by", (await store.incrBy("c1", 170, 2)) === 170)
  expect("incr adds", (await store.incrBy("c1", 170, 2)) === 340)
  expect("incr subtracts (the refund on refusal)", (await store.incrBy("c1", -170, 2)) === 170)
  const burst = await Promise.all(Array.from({ length: 20 }, () => store.incrBy("c2", 1, 60)))
  expect("20 concurrent increments: every count 1..20 exactly once", [...burst].sort((a, b) => a - b).join(",") === Array.from({ length: 20 }, (_, i) => i + 1).join(","), burst.join(","))
  await sleep(2200)
  expect("an expired counter reads as absent", (await store.get("c1")) === null)
  expect("an expired counter restarts at by, not old + by", (await store.incrBy("c1", 5, 60)) === 5)

  // Key/value with expiry.
  await store.set("k1", '{"a":1}', 60)
  expect("set then get", (await store.get("k1")) === '{"a":1}')
  await store.set("k1", "v2", 1)
  expect("set overwrites value and expiry", (await store.get("k1")) === "v2")
  expect("get of a missing key is null", (await store.get("nope")) === null)
  await store.del("k1")
  expect("del", (await store.get("k1")) === null)

  // Sorted sets: due order, limit, expiry, removal.
  await store.zadd("q", 30, "c")
  await store.zadd("q", 10, "a")
  await store.zadd("q", 20, "b")
  await store.zadd("q", 99, "late")
  expect("zdue: due members, lowest first", JSON.stringify(await store.zdue("q", 50, 10)) === '["a","b","c"]')
  expect("zdue: limit", JSON.stringify(await store.zdue("q", 50, 2)) === '["a","b"]')
  expect("zdue: nothing due is an empty list", JSON.stringify(await store.zdue("q", 5, 10)) === "[]")
  await store.zadd("q", 5, "c")
  expect("zadd moves an existing member", JSON.stringify(await store.zdue("q", 50, 10)) === '["c","a","b"]')
  await store.zrem("q", "a")
  expect("zrem", JSON.stringify(await store.zdue("q", 50, 10)) === '["c","b"]')
  await store.zadd("idx", 1, "short", 1)
  await store.zadd("idx", 2, "kept", 60)

  // A transcript is readable through the view.
  await store.set("avatar:transcript:abc", JSON.stringify([{ question: "Q", answer: "A" }]), 60)

  await sleep(2200)
  expect("an expired zset member is not due", JSON.stringify(await store.zdue("idx", 50, 10)) === '["kept"]')
  const removed = await store.cleanup()
  expect("cleanup deletes expired rows (c2 is live; k1 is gone; short expired)", removed >= 1, `${removed}`)
  const left = docker("exec", `${NAME}-db`, "psql", "-U", "postgres", "-tAc",
    "select (select count(*) from avatar_kv where expires_at <= now()) + (select count(*) from avatar_zset where expires_at <= now())")
  expect("after cleanup no expired row remains", left === "0", left)
  const view = await (await fetch(`http://localhost:${PORT}/avatar_transcripts`, { headers: { Authorization: `Bearer ${jwt("service_role")}` } })).json()
  expect("the transcripts view shows the transcript", Array.isArray(view) && view.some((r) => r.conversation_id === "abc" && r.transcript[0].answer === "A"), JSON.stringify(view))

  // Nobody else gets in: anon (no key) and authenticated (a signed-in user).
  for (const [who, headers] of [["anon", {}], ["authenticated", { Authorization: `Bearer ${jwt("authenticated")}` }]]) {
    const rpc = await fetch(`http://localhost:${PORT}/rpc/avatar_get`, { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ p_key: "c2" }) })
    expect(`${who} cannot call the functions`, rpc.status === 401 || rpc.status === 403 || rpc.status === 404, `${rpc.status}`)
    for (const table of ["avatar_kv", "avatar_zset", "avatar_transcripts"]) {
      const r = await fetch(`http://localhost:${PORT}/${table}`, { headers })
      const body = r.ok ? await r.json() : null
      expect(`${who} cannot read ${table}`, !r.ok || (Array.isArray(body) && body.length === 0), `${r.status} ${JSON.stringify(body)?.slice(0, 80)}`)
    }
  }

  // A store that is down fails closed.
  const down = supabaseStore({ SUPABASE_URL: "http://localhost:1", SUPABASE_SERVICE_ROLE_KEY: jwt("service_role") })
  let closed = false
  try { await down.incrBy("x", 1, 1) } catch (e) { closed = e.name === "StoreError" }
  expect("an unreachable store throws StoreError", closed)

  console.log(`  Postgres ${version}, PostgREST ${docker("image", "inspect", "postgrest/postgrest", "--format", "{{index .Config.Labels \"org.opencontainers.image.version\"}}") || "(version label absent)"}`)
} catch (e) {
  problems.push(`setup: ${e.message}`)
} finally {
  gateway?.close()
  teardown()
}

if (problems.length) {
  console.error(`\ntest-avatar-store — ${problems.length} problem(s)\n`)
  for (const p of problems) console.error(`  x ${p}`)
  process.exit(1)
}
console.log(`test-avatar-store — PASS, ${ran} cases against Postgres + PostgREST: counters (atomic under 20 concurrent calls, TTL from creation), values, sorted sets, expiry, cleanup, the transcripts view, and no access for anon or signed-in users`)
