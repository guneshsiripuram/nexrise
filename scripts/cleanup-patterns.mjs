// ============================================================
// NexRise — Single source of truth for identifying verification-script
// TEST artifacts (DB rows + Storage objects).
//
// Used by:
//   scripts/verify-cleanup.mjs      (read-only check)
//   scripts/cleanup-test-files.mjs  (storage deletion script)
//
// The SQL in supabase/cleanup-test-data.sql mirrors these exact predicates.
// If you change a pattern here, update the SQL to match (and vice versa).
//
// Safety contract: every pattern combines an EXPLICIT test identifier
// (exact name / subject / recommendation value used by scripts/verify-*.mjs)
// with the reserved test email domain `@nexrisetalent.com`. Real records
// (Aarav Sharma / Gunesh / Simhadri, @student.com / @gmail.com emails,
// Sripuram_Gunesh_Resume_Optimized.pdf) never match.
// ============================================================

// Explicit test candidate full_names created by scripts/verify-*.mjs.
export const EXPLICIT_TEST_CANDIDATE_NAMES = [
  'VERIFY-Candidate',        // verify-integration.mjs
  'VERIFY-Realtime',         // verify-integration.mjs
  'VERIFY-Realtime2',        // older integration run
  'VERIFY-BrowserRealtime',  // verify-browser.mjs
  'VERIFY-SECURITY',         // verify-security.mjs
  'VERIFY-ADMIN-RT',         // verify-security.mjs (admin realtime)
  'VERIFY-NONADMIN-RT',      // verify-security.mjs (non-admin realtime)
  'VERIFY-AUTHZ-RT',         // verify-authz-security.mjs
  'VERIFY-DIAG-RT',          // diag-realtime-rls.mjs
  'VERIFY-DEEP-RT',          // diag-realtime-deep.mjs
  'DELETE-TEST',             // delete-policy probe
  'DUP-CHECK',               // duplicate-email trigger behavior (phase4 dedupe)
  'PHASE5-E2E',              // phase5 end-to-end production flow verification
]

// Email prefixes + reserved test domain used by every verify script.
// `rt2?` covers both `rt` and `rt2`.
export const VERIFY_CANDIDATE_EMAIL_RE =
  /^(verify|rt2?|brt|deltest|secv|secrt|secna|authz|diag|deep|dup|phase5)[0-9]+@nexrisetalent\.com$/

// Journey-flow test candidates (verify-journey.mjs + ad-hoc probes).
export const JOURNEY_TEST_CANDIDATE_NAMES = ['DBG Journey', 'REST-probe-insert', 'REST-probe']
export const JOURNEY_EMAIL_RE = /^(journey|dbg)[0-9]+@nexrisetalent\.com$/

// Candidate predicate == UNION of SQL sections 1 and 5.
export const isTestCandidate = (c) => {
  const name = c?.full_name || ''
  const email = c?.email || ''
  if (name.startsWith('VERIFY-Journey ')) return true
  if (JOURNEY_TEST_CANDIDATE_NAMES.includes(name)) return true
  if (JOURNEY_EMAIL_RE.test(email)) return true
  return EXPLICIT_TEST_CANDIDATE_NAMES.includes(name) && VERIFY_CANDIDATE_EMAIL_RE.test(email)
}

// Contact submissions — explicit (name, subject) pairs + test email domain.
export const TEST_CONTACTS = [
  { name: 'VERIFY Contact', subject: 'VERIFY Subject', emailRe: /^(verify)[0-9]+@nexrisetalent\.com$/ },
  { name: 'VERIFY-SECURITY', subject: 'VERIFY Subject', emailRe: /^secv[0-9]+@nexrisetalent\.com$/ },
  { name: 'PHASE5-E2E', subject: 'General Query', emailRe: /^phase5[0-9]+@nexrisetalent\.com$/ },
]
export const isTestContact = (c) =>
  TEST_CONTACTS.some(
    (t) => c?.name === t.name && c?.subject === t.subject && t.emailRe.test(c?.email || ''),
  )

// Career assessments — no email column, so matched by exact
// (candidate_name, recommendation) pairs the scripts insert.
export const TEST_ASSESSMENTS = [
  { candidateName: 'VERIFY Candidate', recommendation: 'VERIFY recommended action.' },
  { candidateName: 'VERIFY-SECURITY', recommendation: 'VERIFY security action.' },
]
export const isTestAssessment = (a) =>
  a?.candidate_name?.startsWith('VERIFY-Journey ') ||
  a?.candidate_name === 'probe-assess' ||
  a?.candidate_name === 'PHASE5-E2E' ||
  TEST_ASSESSMENTS.some(
    (t) => a?.candidate_name === t.candidateName && a?.recommendation === t.recommendation,
  )

// Placements — journey-flow only.
export const isTestPlacement = (p) =>
  p?.candidate_name?.startsWith('VERIFY-Journey ') ||
  p?.candidate_name === 'probe-place' ||
  p?.candidate_name === 'PHASE5-E2E'

// candidate_resumes metadata rows for test uploads.
export const isTestResumeRow = (r) =>
  r?.candidate_name?.startsWith('VERIFY-Journey ') ||
  r?.candidate_name === 'PHASE5-E2E' ||
  ['DBG Journey', 'REST-probe-insert'].includes(r?.candidate_name) ||
  r?.original_name === 'x.txt' ||
  r?.file_path?.includes('journey-resume.txt') ||
  r?.file_path?.startsWith('probe/')

// Storage objects in the `resumes` bucket created by test scripts.
// Real resumes (.pdf named *Sripuram_Gunesh_Resume_Optimized.pdf*) never match.
export const TEST_OBJECT_PATTERNS = [
  /(^|\/)journey-resume\.txt$/, // journey test uploads (any candidate folder)
  /^smoke-test-.*\.txt$/,       // ad-hoc storage probe file
  /^probe\/.*$/,                // ad-hoc probe path (probe/x.txt metadata)
  /(^|\/)phase5-e2e-resume\.pdf$/, // phase5 e2e production-flow test upload
]

// Defensive guard: real resumes that must never be treated as deletable.
export const NEVER_DELETE_SUBSTRINGS = ['Sripuram_Gunesh_Resume_Optimized']

export const isTestObjectPath = (p) =>
  TEST_OBJECT_PATTERNS.some((re) => re.test(p)) &&
  !NEVER_DELETE_SUBSTRINGS.some((s) => p.includes(s))
