-- ============================================================
-- NexRise Talent Solutions — 002 Student Journey
-- Adds resume uploads and placement pipeline for the
-- student-facing demo journey (Registration → Resume →
-- Assessment → Result → Digital Twin → AI Interview →
-- Training/Placement).
--
-- Run this in: Supabase Dashboard -> SQL Editor -> New query
-- (After 001_admin_auth_rls.sql. Safe to re-run.)
-- ============================================================

-- ------------------------------------------------------------
-- 1. Link existing assessments to candidates (backwards compatible)
-- ------------------------------------------------------------
alter table public.career_assessments
  add column if not exists candidate_id uuid
  references public.candidates (id) on delete cascade;

create index if not exists idx_assessments_candidate_id
  on public.career_assessments (candidate_id);

-- ------------------------------------------------------------
-- 2. RESUME UPLOADS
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

-- Any student can log their resume upload
create policy "resumes_public_insert"
  on public.candidate_resumes for insert
  to anon, authenticated
  with check (true);

-- Only NexRise admins can view uploads
create policy "resumes_admin_select"
  on public.candidate_resumes for select
  to authenticated
  using (public.is_admin());

create index if not exists idx_resumes_created_at
  on public.candidate_resumes (created_at desc);

create index if not exists idx_resumes_candidate_id
  on public.candidate_resumes (candidate_id);

-- ------------------------------------------------------------
-- 3. PLACEMENT PIPELINE (Training/Placement step)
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

-- Any student can create their placement profile
create policy "placements_public_insert"
  on public.placements for insert
  to anon, authenticated
  with check (true);

-- Only NexRise admins can view the pipeline
create policy "placements_admin_select"
  on public.placements for select
  to authenticated
  using (public.is_admin());

create index if not exists idx_placements_created_at
  on public.placements (created_at desc);

create index if not exists idx_placements_candidate_id
  on public.placements (candidate_id);

-- ------------------------------------------------------------
-- 4. STORAGE BUCKET for resume files
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

-- Anyone can upload a resume file into the resumes bucket
create policy "resumes_storage_insert"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'resumes');

-- Only NexRise admins can read/access resume files
create policy "resumes_storage_select"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'resumes' and public.is_admin());

-- Only NexRise admins can delete resume files
drop policy if exists "resumes_storage_delete" on storage.objects;
create policy "resumes_storage_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'resumes' and public.is_admin());

-- ------------------------------------------------------------
-- 5. REALTIME (live admin dashboard updates)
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

-- ------------------------------------------------------------
-- 6. VERIFICATION QUERIES (expect "1 rows" / policy lists)
-- ------------------------------------------------------------
select count(*) as candidate_resumes_table from public.candidate_resumes;
select count(*) as placements_table from public.placements;
select name from storage.buckets where id = 'resumes';
select policyname from pg_policies where tablename = 'candidate_resumes' order by policyname;
select policyname from pg_policies where tablename = 'placements' order by policyname;
select policyname from pg_policies where tablename = 'objects' order by policyname;
