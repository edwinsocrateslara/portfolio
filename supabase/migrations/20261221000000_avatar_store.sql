-- The voice panel's shared store (lib/avatar/store.ts supabaseStore).
--
-- WHAT IT HOLDS: the counters that make a shared Nuance balance safe (per-IP
-- per day, the daily minute budget), the one-use session tickets, the
-- "persona retired" marker, a 60-second usage cache, the queue of
-- transcripts to fetch, and the transcripts themselves (90 days).
--
-- WHY FUNCTIONS: the server calls these through Supabase's REST API
-- (/rest/v1/rpc/...) over HTTPS — no Postgres connections from serverless,
-- so nothing to pool. Each one is a single statement, so a counter's
-- read-modify-write is atomic.
--
-- EXPIRY. Postgres has no TTL. Every row carries expires_at; every read
-- ignores expired rows, so an expired row is gone the moment it expires as
-- far as the app can tell. avatar_cleanup() deletes them for real and runs
-- from the daily Vercel cron (/api/avatar/sweep).
--
-- ACCESS: row level security on, no policies, and execute revoked from
-- anon and authenticated — only the server's secret key reaches any of it.
--
-- Apply once, in the Supabase SQL editor or with `supabase db push`.

create table if not exists public.avatar_kv (
  key        text primary key,
  value      text not null,
  expires_at timestamptz not null
);
create index if not exists avatar_kv_expires_at on public.avatar_kv (expires_at);

create table if not exists public.avatar_zset (
  set_key    text not null,
  member     text not null,
  score      double precision not null,
  -- null: no expiry (the pending queue, whose members leave by zrem).
  expires_at timestamptz,
  primary key (set_key, member)
);
create index if not exists avatar_zset_due on public.avatar_zset (set_key, score);
create index if not exists avatar_zset_expires_at on public.avatar_zset (expires_at);

alter table public.avatar_kv enable row level security;
alter table public.avatar_zset enable row level security;
revoke all on public.avatar_kv, public.avatar_zset from anon, authenticated;

-- INCRBY with a TTL set when the key is created and never extended — the
-- semantics of Redis SET NX EX + INCRBY. An expired counter restarts at p_by.
create or replace function public.avatar_incr(p_key text, p_by bigint, p_ttl integer)
returns bigint
language sql
as $$
  insert into public.avatar_kv as k (key, value, expires_at)
  values (p_key, p_by::text, now() + make_interval(secs => p_ttl))
  on conflict (key) do update set
    value = case when k.expires_at <= now() then excluded.value
                 else (k.value::bigint + p_by)::text end,
    expires_at = case when k.expires_at <= now() then excluded.expires_at
                      else k.expires_at end
  returning value::bigint;
$$;

create or replace function public.avatar_get(p_key text)
returns text
language sql
stable
as $$
  select value from public.avatar_kv where key = p_key and expires_at > now();
$$;

create or replace function public.avatar_set(p_key text, p_value text, p_ttl integer)
returns void
language sql
as $$
  insert into public.avatar_kv (key, value, expires_at)
  values (p_key, p_value, now() + make_interval(secs => p_ttl))
  on conflict (key) do update set value = excluded.value, expires_at = excluded.expires_at;
$$;

create or replace function public.avatar_del(p_key text)
returns void
language sql
as $$
  delete from public.avatar_kv where key = p_key;
$$;

create or replace function public.avatar_zadd(p_set text, p_score double precision, p_member text, p_ttl integer default null)
returns void
language sql
as $$
  insert into public.avatar_zset (set_key, member, score, expires_at)
  values (p_set, p_member, p_score,
          case when p_ttl is null then null else now() + make_interval(secs => p_ttl) end)
  on conflict (set_key, member) do update set score = excluded.score, expires_at = excluded.expires_at;
$$;

-- Members with score <= p_max, lowest first, as one JSON array of strings.
create or replace function public.avatar_zdue(p_set text, p_max double precision, p_limit integer)
returns jsonb
language sql
stable
as $$
  select coalesce(jsonb_agg(member order by score, member), '[]'::jsonb)
  from (
    select member, score from public.avatar_zset
    where set_key = p_set and score <= p_max and (expires_at is null or expires_at > now())
    order by score, member
    limit p_limit
  ) due;
$$;

create or replace function public.avatar_zrem(p_set text, p_member text)
returns void
language sql
as $$
  delete from public.avatar_zset where set_key = p_set and member = p_member;
$$;

-- Deletes what has expired. Returns how many rows went.
create or replace function public.avatar_cleanup()
returns integer
language sql
as $$
  with a as (delete from public.avatar_kv where expires_at <= now() returning 1),
       b as (delete from public.avatar_zset where expires_at is not null and expires_at <= now() returning 1)
  select ((select count(*) from a) + (select count(*) from b))::integer;
$$;

-- The transcripts, readable in the Supabase table editor. security_invoker:
-- it runs with the reader's rights, so anon still sees nothing.
create or replace view public.avatar_transcripts
with (security_invoker = true) as
  select substring(key from length('avatar:transcript:') + 1) as conversation_id,
         value::jsonb as transcript,
         expires_at
  from public.avatar_kv
  where key like 'avatar:transcript:%' and expires_at > now();
revoke all on public.avatar_transcripts from anon, authenticated;

revoke execute on function
  public.avatar_incr(text, bigint, integer),
  public.avatar_get(text),
  public.avatar_set(text, text, integer),
  public.avatar_del(text),
  public.avatar_zadd(text, double precision, text, integer),
  public.avatar_zdue(text, double precision, integer),
  public.avatar_zrem(text, text),
  public.avatar_cleanup()
from public, anon, authenticated;

-- The server's secret key acts as service_role. Granted explicitly rather
-- than left to Supabase's default privileges.
grant select, insert, update, delete on public.avatar_kv, public.avatar_zset to service_role;
grant select on public.avatar_transcripts to service_role;
grant execute on function
  public.avatar_incr(text, bigint, integer),
  public.avatar_get(text),
  public.avatar_set(text, text, integer),
  public.avatar_del(text),
  public.avatar_zadd(text, double precision, text, integer),
  public.avatar_zdue(text, double precision, integer),
  public.avatar_zrem(text, text),
  public.avatar_cleanup()
to service_role;
