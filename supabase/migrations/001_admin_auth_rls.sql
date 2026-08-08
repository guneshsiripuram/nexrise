-- ============================================================
-- NexRise Talent Solutions — Migration 001: Admin authorization + RLS hardening
-- Run in: Supabase Dashboard -> SQL Editor -> New query -> Run
--
-- SAFE TO RUN MULTIPLE TIMES (idempotent).
-- Does NOT delete tables, data, indexes, realtime config or the admin user.
--
-- What it does:
--   1. Creates public.admin_users (explicit admin allow-list linked to auth.users)
--   2. Creates a server-side public.is_admin() helper (returns a boolean only)
--   3. Replaces the blanket "authenticated USING (true)" SELECT policies with
--      admin-only SELECT on candidates, contact_submissions, career_assessments
--   4. Keeps public (anon) INSERT policies so the public forms still work
--   5. Grants admin access to the existing NexRise admin account (by email)
-- ============================================================

-- 1. Admin users allow-list
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       text not null default 'admin' check (role in ('admin', 'super_admin')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- No anon/authenticated policies are created on admin_users:
-- the table is only readable through the security-definer helper below.

-- 2. Server-side admin check (returns a boolean; never leaks table data)
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- 3. CANDIDATES — keep public INSERT, make SELECT admin-only
drop policy if exists "candidates_public_insert" on public.candidates;
create policy "candidates_public_insert"
  on public.candidates for insert
  to anon, authenticated
  with check (true);

drop policy if exists "candidates_admin_select" on public.candidates;
create policy "candidates_admin_select"
  on public.candidates for select
  to authenticated
  using (public.is_admin());

-- 4. CONTACT SUBMISSIONS — keep public INSERT, make SELECT admin-only
drop policy if exists "contact_public_insert" on public.contact_submissions;
create policy "contact_public_insert"
  on public.contact_submissions for insert
  to anon, authenticated
  with check (true);

drop policy if exists "contact_admin_select" on public.contact_submissions;
create policy "contact_admin_select"
  on public.contact_submissions for select
  to authenticated
  using (public.is_admin());

-- 5. CAREER ASSESSMENTS — keep public INSERT, make SELECT admin-only
drop policy if exists "assessments_public_insert" on public.career_assessments;
create policy "assessments_public_insert"
  on public.career_assessments for insert
  to anon, authenticated
  with check (true);

drop policy if exists "assessments_admin_select" on public.career_assessments;
create policy "assessments_admin_select"
  on public.career_assessments for select
  to authenticated
  using (public.is_admin());

-- 6. Grant the existing NexRise admin account administrator access
insert into public.admin_users (user_id, role)
select id, 'admin'
from auth.users
where email = 'guneshsiripuram48@gmail.com'
on conflict (user_id) do nothing;

-- 7. Verification output (expected after running):
--    admin_users             | 1
--    candidates policies     | 2   (public insert + admin select)
--    contact policies        | 2
--    assessment policies     | 2
select 'admin_users' as check_name, count(*) from public.admin_users
union all
select 'candidates policies', count(*) from pg_policies where tablename = 'candidates'
union all
select 'contact policies', count(*) from pg_policies where tablename = 'contact_submissions'
union all
select 'assessment policies', count(*) from pg_policies where tablename = 'career_assessments';
