-- ============================================================
-- NexRise Talent Solutions — Supabase Schema & RLS Policies
-- Run this in: Supabase Dashboard -> SQL Editor -> New query
-- (You can run the whole file at once.)
--
-- NOTE: For an already-existing project, prefer the incremental
-- migration in supabase/migrations/001_admin_auth_rls.sql.
-- ============================================================

-- ------------------------------------------------------------
-- 0. ADMIN AUTHORIZATION (allow-list linked to auth.users)
-- ------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       text not null default 'admin' check (role in ('admin', 'super_admin')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Only the security-definer helper below may read this table.
-- No anon/authenticated policies are created on it.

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

-- ------------------------------------------------------------
-- 1. CANDIDATES
-- ------------------------------------------------------------
create table if not exists public.candidates (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null,
  email       text not null,
  phone       text,
  education   text,
  skills      text,
  experience  integer,
  career_goal text,
  created_at  timestamptz not null default now()
);

alter table public.candidates enable row level security;

-- Anyone can submit the candidate registration form
create policy "candidates_public_insert"
  on public.candidates for insert
  to anon, authenticated
  with check (true);

-- Only explicitly registered NexRise admins can view the list
create policy "candidates_admin_select"
  on public.candidates for select
  to authenticated
  using (public.is_admin());

-- ------------------------------------------------------------
-- 2. CONTACT SUBMISSIONS
-- ------------------------------------------------------------
create table if not exists public.contact_submissions (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  phone      text,
  subject    text,
  message    text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_submissions enable row level security;

create policy "contact_public_insert"
  on public.contact_submissions for insert
  to anon, authenticated
  with check (true);

-- Only explicitly registered NexRise admins can view the list
create policy "contact_admin_select"
  on public.contact_submissions for select
  to authenticated
  using (public.is_admin());

-- ------------------------------------------------------------
-- 3. CAREER ASSESSMENTS (AI Career Twin demo results)
-- ------------------------------------------------------------
create table if not exists public.career_assessments (
  id                 uuid primary key default gen_random_uuid(),
  candidate_id       uuid references public.candidates (id) on delete cascade,
  candidate_name     text not null,
  education          text,
  skills             text,
  experience         integer,
  career_goal        text,
  readiness_score    integer,
  recommended_career text,
  recommended_skills text,
  recommendation     text,
  created_at         timestamptz not null default now()
);

alter table public.career_assessments enable row level security;

create policy "assessments_public_insert"
  on public.career_assessments for insert
  to anon, authenticated
  with check (true);

create policy "assessments_admin_select"
  on public.career_assessments for select
  to authenticated
  using (public.is_admin());

-- ------------------------------------------------------------
-- 4. REALTIME (so the admin dashboard updates live)
--    If a table is already in the publication this errors out —
--    in that case just comment out the line for that table.
-- ------------------------------------------------------------
alter publication supabase_realtime add table public.candidates;
alter publication supabase_realtime add table public.contact_submissions;
alter publication supabase_realtime add table public.career_assessments;

-- ------------------------------------------------------------
-- 5. HELPFUL INDEXES
-- ------------------------------------------------------------
create index if not exists idx_candidates_created_at
  on public.candidates (created_at desc);
create index if not exists idx_contact_created_at
  on public.contact_submissions (created_at desc);
create index if not exists idx_assessments_created_at
  on public.career_assessments (created_at desc);
create index if not exists idx_assessments_candidate_id
  on public.career_assessments (candidate_id);

-- ------------------------------------------------------------
-- 6. STUDENT JOURNEY — RESUME UPLOADS
-- ------------------------------------------------------------
create table if not exists public.candidate_resumes (
  id             uuid primary key default gen_random_uuid(),
  candidate_id   uuid references public.candidates (id) on delete cascade,
  candidate_name text,
  original_name  text not null,
  file_path      text not null,
  file_size      integer,
  mime_type      text,
  created_at     timestamptz not null default now()
);

alter table public.candidate_resumes enable row level security;

create policy "resumes_public_insert"
  on public.candidate_resumes for insert
  to anon, authenticated
  with check (true);

create policy "resumes_admin_select"
  on public.candidate_resumes for select
  to authenticated
  using (public.is_admin());

create index if not exists idx_resumes_created_at
  on public.candidate_resumes (created_at desc);

create index if not exists idx_resumes_candidate_id
  on public.candidate_resumes (candidate_id);

-- ------------------------------------------------------------
-- 7. STUDENT JOURNEY — PLACEMENT PIPELINE
-- ------------------------------------------------------------
create table if not exists public.placements (
  id             uuid primary key default gen_random_uuid(),
  candidate_id   uuid references public.candidates (id) on delete cascade,
  candidate_name text not null,
  career_goal    text,
  status         text not null default 'Applied',
  stage          text,
  created_at     timestamptz not null default now()
);

alter table public.placements enable row level security;

create policy "placements_public_insert"
  on public.placements for insert
  to anon, authenticated
  with check (true);

create policy "placements_admin_select"
  on public.placements for select
  to authenticated
  using (public.is_admin());

create index if not exists idx_placements_created_at
  on public.placements (created_at desc);

create index if not exists idx_placements_candidate_id
  on public.placements (candidate_id);

-- ------------------------------------------------------------
-- 8. STORAGE BUCKET for resume files
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

create policy "resumes_storage_insert"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'resumes');

create policy "resumes_storage_select"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'resumes' and public.is_admin());

drop policy if exists "resumes_storage_delete" on storage.objects;
create policy "resumes_storage_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'resumes' and public.is_admin());

-- ------------------------------------------------------------
-- 9. REALTIME for journey tables
-- ------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'candidate_resumes'
  ) then
    alter publication supabase_realtime add table public.candidate_resumes;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'placements'
  ) then
    alter publication supabase_realtime add table public.placements;
  end if;
end $$;
