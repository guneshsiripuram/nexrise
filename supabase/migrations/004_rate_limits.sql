-- ============================================================
-- NexRise Talent Solutions — Migration 004 (APPLIED in Phase 7B)
-- Rate limiter for the trusted write boundary (Phase 7A/7B).
--
-- STATUS: APPROVED in Phase 7B Step 3. Apply via Supabase Dashboard
-- -> SQL Editor BEFORE deploying the Edge Functions, because the
-- functions FAIL CLOSED when the consume_rate_limit RPC is
-- unavailable.
--
-- Purpose:
--   Provide a distributed, single-source-of-truth rate limiter that the
--   Supabase Edge Functions (submit-candidate, submit-contact,
--   submit-assessment, submit-placement, upload-resume) call on every write.
--   The Edge Runtime has no distributed KV store, and third-party services
--   (e.g. Upstash Redis) are not approved, so the app's own Postgres database
--   holds the counters.
--
-- Design:
--   - rate_limits: append-only counter rows (actor_key, window, created_at).
--   - consume_rate_limit(p_actor, p_window_seconds, p_max_requests):
--     SECURITY DEFINER, serialized per actor with pg_advisory_xact_lock
--     (same pattern as migration 003), prunes expired rows, returns FALSE
--     when the actor is already at the limit, otherwise records one request
--     and returns TRUE.
--   - EXECUTE revoked from public/anon/authenticated; granted ONLY to
--     service_role (which the Edge Functions use). anon/authenticated can
--     never touch the table or call the RPC directly.
--
-- SAFE TO RUN MULTIPLE TIMES (idempotent).
-- Does NOT modify any existing table, policy, or data.
-- ============================================================

create table if not exists public.rate_limits (
  id             bigint generated always as identity primary key,
  actor_key      text not null,
  window_seconds integer not null,
  created_at     timestamptz not null default now()
);

alter table public.rate_limits enable row level security;
-- No policies: RLS blocks every role; only the SECURITY DEFINER function
-- (owner postgres) and service_role may touch this table.

create index if not exists idx_rate_limits_actor_created
  on public.rate_limits (actor_key, created_at);

create or replace function public.consume_rate_limit(
  p_actor text,
  p_window_seconds integer default 600,
  p_max_requests integer default 20
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  used integer;
begin
  if p_actor is null or length(btrim(p_actor)) = 0 then
    raise exception 'actor is required' using errcode = 'P0001';
  end if;
  if p_window_seconds is null or p_window_seconds < 1 then
    p_window_seconds := 600;
  end if;
  if p_max_requests is null or p_max_requests < 1 then
    p_max_requests := 20;
  end if;

  -- Serialize concurrent requests from the same actor so the check-and-insert
  -- below is atomic across all Edge Function instances.
  perform pg_advisory_xact_lock(hashtextextended('rate:' || p_actor, 0));

  -- Prune expired rows for this actor (keep the table bounded).
  delete from public.rate_limits
   where actor_key = p_actor
     and created_at < now() - make_interval(secs => p_window_seconds);

  select count(*)
    into used
    from public.rate_limits
   where actor_key = p_actor
     and created_at >= now() - make_interval(secs => p_window_seconds);

  if used >= p_max_requests then
    return false;
  end if;

  insert into public.rate_limits (actor_key, window_seconds)
  values (p_actor, p_window_seconds);

  return true;
end;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer) from public;
revoke all on function public.consume_rate_limit(text, integer, integer) from anon;
revoke all on function public.consume_rate_limit(text, integer, integer) from authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;

-- ============================================================
-- VERIFICATION (run immediately after applying; read-only):
--   1. select consume_rate_limit('verify-check', 60, 1)  -> true  (first call)
--   2. select consume_rate_limit('verify-check', 60, 1)  -> false (second call within 60s)
--   3. select count(*) from public.rate_limits where actor_key = 'verify-check'; -> 1 row
--   Note: with max_requests=1, the second call is blocked (returns false) and inserts
--   nothing, so the counter holds exactly 1 row.
--   Cleanup: delete from public.rate_limits where actor_key = 'verify-check';
--
-- ROLLBACK (run ONLY if you need to undo migration 004 entirely):
--   drop table if exists public.rate_limits;
--   drop function if exists public.consume_rate_limit(text, integer, integer);
-- ============================================================
