-- ============================================================
-- NexRise Talent Solutions — Migration 003: Candidate email deduplication
-- Run in: Supabase Dashboard -> SQL Editor -> New query -> Run
--
-- Purpose:
--   Enforce "one candidate record per normalized email" for all NEW
--   inserts and future updates of candidates.email, WITHOUT touching the
--   3 pre-existing real candidates that legitimately share
--   aarav.demo@student.com.
--
-- SAFE TO RUN MULTIPLE TIMES (idempotent: create or replace / if not exists /
-- drop trigger if exists).
--
-- Does NOT:
--   - modify, merge, normalize, or delete ANY existing candidate row
--   - change any RLS policy, table, column, index, or storage/auth config
--   - grant SELECT to anon
--   - change admin SELECT behavior
--
-- Concurrency note (read carefully):
--   A plain BEFORE INSERT trigger that checks EXISTS() has a race window:
--   two concurrent INSERTs of the same email can both observe "not yet
--   present" and both commit. To close that race this trigger acquires a
--   PostgreSQL advisory transaction lock keyed on the normalized email
--   (pg_advisory_xact_lock) BEFORE the existence check, so concurrent
--   same-email inserts are serialized. This is as safe as possible without
--   a UNIQUE index. It is NOT equivalent to a true unique index (which is
--   intentionally not created because the database currently contains
--   3 legitimate duplicate email rows). Full uniqueness would require
--   deduplicating those 3 rows first, then adding a UNIQUE index on
--   lower(email) and removing this trigger.
-- ============================================================

-- 1. Guard function (SECURITY DEFINER, trigger-only)
--    - Runs as the function owner (postgres, the table owner) so the
--      existence check can read candidates WITHOUT granting anon SELECT.
--    - set search_path = public prevents search-path hijacking.
--    - pg_advisory_xact_lock(hashtextextended(norm, 0)) serializes
--      concurrent same-email inserts; the lock is auto-released at
--      transaction end (commit or rollback).
--    - Compares lower(btrim(email)) = lower(btrim(new.email)): case- and
--      whitespace-insensitive. No provider-specific normalization
--      (no Gmail dot removal, no plus-address stripping).
--    - `and id <> new.id` allows a row to UPDATE its own email to its own
--      normalized value while rejecting adoption of another candidate's
--      email.
--    - Raises a CONSTANT message with errcode 23505 (unique_violation);
--      PostgREST returns this code + message to the client. No row data
--      is ever interpolated into the error, so no candidate information
--      leaks through error messages.
create or replace function public.prevent_duplicate_candidate_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  norm text := lower(btrim(new.email));
begin
  perform pg_advisory_xact_lock(hashtextextended(norm, 0));

  if exists (
    select 1 from public.candidates
    where lower(btrim(email)) = norm
      and id <> new.id
  ) then
    raise exception 'This email address is already registered.'
      using errcode = '23505';
  end if;

  new.email := norm;
  return new;
end;
$$;

-- 2. Trigger-only invocation: direct EXECUTE is revoked from every role.
--    The trigger mechanism itself does not require an EXECUTE grant, so
--    revoking it blocks direct calls (e.g. select public.prevent_duplicate_candidate_email())
--    while leaving the trigger fully functional.
revoke all on function public.prevent_duplicate_candidate_email() from public;
revoke all on function public.prevent_duplicate_candidate_email() from anon;
revoke all on function public.prevent_duplicate_candidate_email() from authenticated;

-- 3. Attach the trigger to INSERT and to UPDATEs of candidates.email.
drop trigger if exists trg_candidates_prevent_duplicate_email on public.candidates;
create trigger trg_candidates_prevent_duplicate_email
  before insert or update of email on public.candidates
  for each row execute function public.prevent_duplicate_candidate_email();

-- 4. Fast lookup support for the trigger's existence check.
--    NON-UNIQUE by design: a unique index would fail against the 3 real
--    duplicate rows. This index keeps the per-insert check cheap and is the
--    natural building block for a future unique index after an approved
--    deduplication of the legacy rows.
create index if not exists idx_candidates_email_norm
  on public.candidates (lower(btrim(email)));

-- 5. VERIFICATION (run immediately after applying; read-only queries):
--    - candidates table must show 3 rows, all "Aarav Sharma" with the
--      exact email "aarav.demo@student.com" (unchanged).
--    - dependent counts must remain: candidate_resumes = 4,
--      career_assessments = 3, placements = 2.
--    - policies unchanged: candidates must keep exactly 2 policies
--      (candidates_public_insert + candidates_admin_select).
select 'candidates', count(*) from public.candidates
union all
select 'candidate_resumes', count(*) from public.candidate_resumes
union all
select 'career_assessments', count(*) from public.career_assessments
union all
select 'placements', count(*) from public.placements;

select 'candidates policies', count(*) from pg_policies where tablename = 'candidates'
union all
select 'contact policies', count(*) from pg_policies where tablename = 'contact_submissions'
union all
select 'assessment policies', count(*) from pg_policies where tablename = 'career_assessments'
union all
select 'resume policies', count(*) from pg_policies where tablename = 'candidate_resumes'
union all
select 'placement policies', count(*) from pg_policies where tablename = 'placements';

-- ============================================================
-- ROLLBACK (run ONLY if you need to undo migration 003 entirely):
--   drop trigger if exists trg_candidates_prevent_duplicate_email on public.candidates;
--   drop function if exists public.prevent_duplicate_candidate_email();
--   drop index if exists idx_candidates_email_norm;
-- Rollback touches no data: existing rows are preserved exactly.
-- ============================================================
