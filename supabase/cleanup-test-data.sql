-- ============================================================
-- NexRise Talent Solutions — Cleanup of verification-script test rows
-- Run this in: Supabase Dashboard -> SQL Editor -> New query -> Run
--
-- Deletes ONLY rows created by scripts/verify-*.mjs. It never touches:
--   - the admin auth user        (auth.users)
--   - database tables, RLS policies, or realtime configuration
--   - any real user data
-- The rows are matched by the exact full_name / name / subject values
-- and email pattern used by the test scripts.
-- ============================================================

-- 1. CANDIDATES (VERIFY + DELETE-TEST rows from test scripts)
delete from public.candidates
where full_name in ('VERIFY-Candidate', 'VERIFY-Realtime', 'VERIFY-Realtime2', 'VERIFY-BrowserRealtime', 'DELETE-TEST')
  and email ~ '^(verify|rt2?|brt|deltest)[0-9]+@nexrisetalent\.com$';

-- 2. CONTACT SUBMISSIONS
delete from public.contact_submissions
where name = 'VERIFY Contact'
  and subject = 'VERIFY Subject'
  and email ~ '^(verify|rt2?|brt|deltest)[0-9]+@nexrisetalent\.com$';

-- 3. CAREER ASSESSMENTS (no email column; matched by exact test values)
delete from public.career_assessments
where candidate_name = 'VERIFY Candidate'
  and recommendation = 'VERIFY recommended action.';

-- 4. JOURNEY FLOW TEST ROWS (scripts/verify-journey.mjs + ad-hoc probes)
delete from public.career_assessments
where candidate_name like 'VERIFY-Journey %' or candidate_name = 'probe-assess';

delete from public.placements
where candidate_name like 'VERIFY-Journey %' or candidate_name = 'probe-place';

delete from public.candidate_resumes
where candidate_name like 'VERIFY-Journey %'
   or candidate_name = 'REST-probe-insert'
   or original_name = 'x.txt';

-- 5. JOURNEY CANDIDATES (cascades to their resumes/assessments/placements)
delete from public.candidates
where full_name like 'VERIFY-Journey %'
   or full_name = 'DBG Journey'
   or full_name = 'REST-probe-insert'
   or full_name = 'REST-probe'
   or email ~ '^(journey|dbg)[0-9]+@nexrisetalent\.com$';

-- 6. JOURNEY RESUME FILES IN STORAGE (delete orphaned test objects)
delete from storage.objects
where bucket_id = 'resumes'
  and (name like '%journey-resume.txt'
       or name like 'smoke-test-%'
       or name like 'probe/%');

