-- ============================================================
-- NexRise Talent Solutions — Cleanup of verification-script test rows
-- Run this in: Supabase Dashboard -> SQL Editor -> New query -> Run
--
-- Deletes ONLY rows created by scripts/verify-*.mjs / probes. It never touches:
--   - the admin auth user        (auth.users)
--   - database tables, RLS policies, or realtime configuration
--   - any real user data (e.g. "Aarav Sharma" demo candidates + PDFs)
-- The rows are matched by the exact full_name / name / subject values
-- and email pattern used by the test scripts.
--
-- IMPORTANT: This file handles DATABASE ROWS ONLY.
-- Resume FILES in the `resumes` storage bucket must be removed with the
-- safe Storage-API script instead (direct storage.objects deletes are
-- blocked by storage.protect_delete()):
--     node scripts/cleanup-test-files.mjs          (dry run)
--     node scripts/cleanup-test-files.mjs --delete (actually delete)
-- Suggested order: (1) run the script with --delete, (2) run this SQL,
-- then (3) node scripts/verify-cleanup.mjs
--
-- These predicates MIRROR scripts/cleanup-patterns.mjs (the single source
-- of truth for the JS cleanup tooling). Keep both in sync.
-- ============================================================

-- 1. CANDIDATES (VERIFY + DELETE-TEST rows from test scripts)
delete from public.candidates
where full_name in ('VERIFY-Candidate', 'VERIFY-Realtime', 'VERIFY-Realtime2', 'VERIFY-BrowserRealtime',
                    'VERIFY-SECURITY', 'VERIFY-ADMIN-RT', 'VERIFY-NONADMIN-RT', 'VERIFY-AUTHZ-RT',
                    'VERIFY-DIAG-RT', 'VERIFY-DEEP-RT', 'DELETE-TEST', 'DUP-CHECK', 'PHASE5-E2E')
  and email ~ '^(verify|rt2?|brt|deltest|secv|secrt|secna|authz|diag|deep|dup|phase5)[0-9]+@nexrisetalent\.com$';

-- 2. CONTACT SUBMISSIONS
delete from public.contact_submissions
where (name = 'VERIFY Contact' and subject = 'VERIFY Subject'
       and email ~ '^(verify|rt2?|brt|deltest)[0-9]+@nexrisetalent\.com$')
   or (name = 'VERIFY-SECURITY' and subject = 'VERIFY Subject'
       and email ~ '^secv[0-9]+@nexrisetalent\.com$')
   or (name = 'PHASE5-E2E' and subject = 'General Query'
       and email ~ '^phase5[0-9]+@nexrisetalent\.com$');

-- 3. CAREER ASSESSMENTS (no email column; matched by exact test values)
delete from public.career_assessments
where (candidate_name = 'VERIFY Candidate' and recommendation = 'VERIFY recommended action.')
   or (candidate_name = 'VERIFY-SECURITY' and recommendation = 'VERIFY security action.')
   or candidate_name = 'PHASE5-E2E';

-- 4. JOURNEY FLOW TEST ROWS (scripts/verify-journey.mjs + ad-hoc probes)
delete from public.career_assessments
where candidate_name like 'VERIFY-Journey %' or candidate_name = 'probe-assess';

delete from public.placements
where candidate_name like 'VERIFY-Journey %' or candidate_name = 'probe-place'
   or candidate_name = 'PHASE5-E2E';

-- Resume metadata rows for test uploads (matched by name AND by file path,
-- which also catches the "DBG Journey" debug run)
delete from public.candidate_resumes
where candidate_name like 'VERIFY-Journey %'
   or candidate_name in ('DBG Journey', 'REST-probe-insert', 'PHASE5-E2E')
   or original_name = 'x.txt'
   or file_path like '%journey-resume.txt'
   or file_path like 'probe/%'
   or file_path like '%phase5-e2e-resume.pdf';

-- 5. JOURNEY CANDIDATES (cascades to their resumes/assessments/placements)
delete from public.candidates
where full_name like 'VERIFY-Journey %'
   or full_name in ('DBG Journey', 'REST-probe-insert', 'REST-probe')
   or email ~ '^(journey|dbg)[0-9]+@nexrisetalent\.com$';
