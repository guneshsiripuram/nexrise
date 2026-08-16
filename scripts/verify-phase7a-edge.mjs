// ============================================================
// NexRise — Phase 7A offline verification: trusted write boundary.
// Runs entirely OFFLINE against the pure shared modules under
// supabase/functions/_shared (no network, no DB writes, no deploy).
// Node 24 type-strips the .ts modules.
//
// Coverage:
//   A. Server-side validation (candidates, contact, assessment, placement)
//   B. Honeypots + email normalization + dedupe copy
//   C. Resume checks (size, extension, MIME, magic-byte sniffing, path safety)
//   D. Scoring parity: edge _shared/scoring.ts vs src/lib/scoring.js
//   E. Rate-limit RPC contract (fail-closed, allowed, denied)
//   F. functionsClient error normalization (requires Vite? NO — pure JS)
// ============================================================

import { fileURLToPath } from 'node:url'
import path from 'node:path'
import {
  validateCandidatePayload,
  validateContactPayload,
  validateAssessmentPayload,
  validatePlacementPayload,
  validateResumeFile,
  safeFileName,
  normalizeEmail,
  FRIENDLY_DUPLICATE_EMAIL,
  EDUCATION_OPTIONS,
  CAREER_GOAL_OPTIONS,
  CONTACT_SUBJECTS,
} from '../supabase/functions/_shared/validation.ts'
import { consumeRateLimit } from '../supabase/functions/_shared/rate_limit.ts'
import {
  scoreFrom as edgeScore,
  matchPath as edgeMatch,
  growthFor as edgeGrowth,
  salaryForecast as edgeSalary,
} from '../supabase/functions/_shared/scoring.ts'
import {
  scoreFrom as feScore,
  matchPath as feMatch,
  growthFor as feGrowth,
  salaryForecast as feSalary,
} from '../src/lib/scoring.js'
import { safeFileName as feSafeFileName } from '../src/lib/validation.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const results = []
const report = (name, ok, detail = '') => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}
const section = (t) => console.log(`\n--- ${t} ---`)

// ---------- A. Candidate payload ----------
section('A. submit-candidate validation')
{
  const valid = validateCandidatePayload({
    full_name: '  Priya Singh  ',
    email: '  PRIYA@Example.COM ',
    phone: '+91 98765 43210',
    education: 'B.Tech',
    skills: 'React, SQL',
    experience: '3',
    career_goal: 'Software Development',
  })
  report('candidate valid payload accepted', valid.ok && !valid.honeypot && valid.errors.length === 0, JSON.stringify(valid.data))
  report('candidate email normalized lower+trim', valid.ok && valid.data.email === 'priya@example.com', `got=${valid.data.email}`)
  report('candidate experience coerced to number', valid.ok && valid.data.experience === 3, `got=${valid.data.experience}`)
  report('candidate full_name trimmed', valid.ok && valid.data.full_name === 'Priya Singh', `got=${valid.data.full_name}`)

  report('candidate missing full_name rejected', !validateCandidatePayload({ email: 'a@b.com' }).ok)
  report('candidate malformed email rejected', !validateCandidatePayload({ full_name: 'A', email: 'not-an-email' }).ok)
  report('candidate oversize full_name rejected', !validateCandidatePayload({ full_name: 'x'.repeat(101), email: 'a@b.com' }).ok)
  report('candidate oversize skills rejected', !validateCandidatePayload({ full_name: 'A', email: 'a@b.com', skills: 'x'.repeat(1001) }).ok)
  report('candidate bad education enum rejected', !validateCandidatePayload({ full_name: 'A', email: 'a@b.com', education: 'PhD' }).ok)
  report('candidate bad career_goal enum rejected', !validateCandidatePayload({ full_name: 'A', email: 'a@b.com', career_goal: 'Influencer' }).ok)
  report('candidate experience 31 rejected', !validateCandidatePayload({ full_name: 'A', email: 'a@b.com', experience: 31 }).ok)
  report('candidate experience 1.5 rejected', !validateCandidatePayload({ full_name: 'A', email: 'a@b.com', experience: 1.5 }).ok)
  report('candidate experience null allowed', validateCandidatePayload({ full_name: 'A', email: 'a@b.com', experience: null }).ok)

  const hp = validateCandidatePayload({ full_name: 'Bot', email: 'bot@x.com', company: 'BotCorp' })
  report('candidate honeypot (company) silently accepted', hp.ok && hp.honeypot === true, 'no error, no data')
}

// ---------- B. Contact payload ----------
section('B. submit-contact validation')
{
  const valid = validateContactPayload({
    name: 'Rahul',
    email: 'rahul@example.com',
    phone: '+91 12345 67890',
    subject: 'General Query',
    message: '  Hello NexRise team!  ',
  })
  report('contact valid payload accepted', valid.ok && !valid.honeypot, JSON.stringify(valid.data))
  report('contact message trimmed', valid.ok && valid.data.message === 'Hello NexRise team!', `got=${valid.data.message}`)
  report('contact missing message rejected', !validateContactPayload({ name: 'R', email: 'r@x.com' }).ok)
  report('contact bad subject enum rejected', !validateContactPayload({ name: 'R', email: 'r@x.com', message: 'm', subject: 'Bogus' }).ok)
  report('contact subject "General Query" accepted', validateContactPayload({ name: 'R', email: 'r@x.com', message: 'm', subject: 'General Query' }).ok)

  const hp = validateContactPayload({ name: 'Bot', email: 'bot@x.com', message: 'spam', website: 'http://spam.com' })
  report('contact honeypot (website) silently accepted', hp.ok && hp.honeypot === true, 'no error, no data')
}

// ---------- B. Assessment payload ----------
section('B. submit-assessment validation')
{
  const withId = validateAssessmentPayload({
    candidate_id: '8523a59b-89e8-4dfc-bfe5-f35f9c819e22',
    candidate_name: 'Aarav',
    education: 'B.Tech',
    skills: 'React, SQL',
    experience: 1,
    career_goal: 'Software Development',
  })
  report('assessment with candidate_id accepted', withId.ok && withId.data.candidate_id === '8523a59b-89e8-4dfc-bfe5-f35f9c819e22')

  const noId = validateAssessmentPayload({ candidate_name: 'Demo', education: 'B.Sc', skills: 'SQL' })
  report('assessment without candidate_id accepted (demo flow)', noId.ok && noId.data.candidate_id === null)

  report('assessment malformed candidate_id rejected', !validateAssessmentPayload({ candidate_id: 'nope', candidate_name: 'A' }).ok)
  report('assessment missing candidate_name rejected', !validateAssessmentPayload({ candidate_id: '8523a59b-89e8-4dfc-bfe5-f35f9c819e22' }).ok)
  report('assessment experience 99 rejected', !validateAssessmentPayload({ candidate_name: 'A', experience: 99 }).ok)
}

// ---------- B. Placement payload ----------
section('B. submit-placement validation')
{
  const valid = validatePlacementPayload({
    candidate_id: '8523a59b-89e8-4dfc-bfe5-f35f9c819e22',
    candidate_name: 'Aarav',
    career_goal: 'Software Development',
    status: 'Applied',
    stage: 'Profile created',
  })
  report('placement valid accepted', valid.ok && valid.data.status === 'Applied' && valid.data.stage === 'Profile created', JSON.stringify(valid.data))
  report('placement forged status rejected', !validatePlacementPayload({ candidate_id: '8523a59b-89e8-4dfc-bfe5-f35f9c819e22', candidate_name: 'A', status: 'Offer', stage: 'Profile created' }).ok)
  report('placement forged stage rejected', !validatePlacementPayload({ candidate_id: '8523a59b-89e8-4dfc-bfe5-f35f9c819e22', candidate_name: 'A', status: 'Applied', stage: 'Interview' }).ok)
  report('placement missing candidate_id rejected', !validatePlacementPayload({ candidate_name: 'A', status: 'Applied', stage: 'Profile created' }).ok)
  report('placement malformed candidate_id rejected', !validatePlacementPayload({ candidate_id: 'x', candidate_name: 'A', status: 'Applied', stage: 'Profile created' }).ok)
}

// ---------- C. Resume checks ----------
section('C. upload-resume checks')
{
  const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a])
  const docBytes = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0x00, 0x00])
  const docxBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00])
  const exeBytes = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00])

  const pdfOk = await validateResumeFile(new File([pdfBytes], 'resume.pdf', { type: 'application/pdf' }))
  report('resume PDF (magic + ext + mime) accepted', pdfOk.ok && pdfOk.kind === 'pdf')

  const docOk = await validateResumeFile(new File([docBytes], 'resume.doc', { type: 'application/msword' }))
  report('resume DOC (OLE magic) accepted', docOk.ok && docOk.kind === 'doc')

  const docxOk = await validateResumeFile(new File([docxBytes], 'resume.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }))
  report('resume DOCX (zip magic) accepted', docxOk.ok && docxOk.kind === 'docx')

  const noExt = await validateResumeFile(new File([pdfBytes], 'resume.exe', { type: 'application/pdf' }))
  report('resume disallowed extension rejected', !noExt.ok)

  const renamed = await validateResumeFile(new File([exeBytes], 'resume.pdf', { type: 'application/pdf' }))
  report('resume renamed executable (bad magic) rejected', !renamed.ok, renamed.error || '')

  const badMime = await validateResumeFile(new File([pdfBytes], 'resume.pdf', { type: 'application/x-msdownload' }))
  report('resume disallowed declared MIME rejected', !badMime.ok)

  const big = new Uint8Array(6 * 1024 * 1024)
  big.set([0x25, 0x50, 0x44, 0x46])
  const bigOk = await validateResumeFile(new File([big], 'huge.pdf', { type: 'application/pdf' }))
  report('resume over 5 MB rejected', !bigOk.ok, bigOk.error || '')

  const none = await validateResumeFile(null)
  report('resume missing file rejected', !none.ok)

  report('safeFileName matches frontend exactly', safeFileName('..\\..\\evil.pdf') === feSafeFileName('..\\..\\evil.pdf'), `edge=${safeFileName('..\\..\\evil.pdf')} fe=${feSafeFileName('..\\..\\evil.pdf')}`)
  report('safeFileName removes all path separators', !/[\\/]/.test(safeFileName('..\\..\\evil.pdf')) && !/[\\/]/.test(safeFileName('a/b/c.pdf')))
  report('safeFileName normalizes whitespace', safeFileName('a  b   c.pdf') === 'a b c.pdf', `got=${safeFileName('a  b   c.pdf')}`)
  report('safeFileName default for empty', safeFileName('') === 'resume', `got=${safeFileName('')}`)
  report('normalizeEmail lower+trim', normalizeEmail('  A@B.COM  ') === 'a@b.com')
}

// ---------- D. Scoring parity ----------
section('D. scoring parity (edge vs frontend)')
{
  const eduSet = EDUCATION_OPTIONS
  const skillsSets = [[], ['React'], ['React', 'SQL', 'Python', 'Communication'], ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']]
  const expSet = [0, 1, 3, 6, 10, 30, null]
  let parityChecks = 0
  let parityFails = 0
  for (const edu of eduSet) {
    for (const skills of skillsSets) {
      for (const exp of expSet) {
        const a = edgeScore({ education: edu, skills, experience: exp })
        const b = feScore({ education: edu, skills, experience: exp })
        parityChecks += 1
        if (a !== b) parityFails += 1
      }
    }
  }
  report(`scoreFrom parity across ${parityChecks} cases`, parityFails === 0, parityFails ? `${parityFails} mismatches` : 'identical')

  const known = edgeScore({ education: 'B.Tech', skills: ['React', 'SQL', 'Python'], experience: 1 })
  report('known score case = 76 (B.Tech + 3 skills + 1yr)', known === 76, `got=${known}`)

  const goalRolePairs = [
    ['Software Development', 'Aarav Sharma'],
    ['AI & Machine Learning', 'Demo User'],
    ['Data & Analytics', 'Riya'],
    ['Digital Marketing', 'Sam'],
    ['UI/UX Design', 'Joe'],
    ['Finance', 'Kim'],
    ['HR & Talent', 'Lee'],
    ['Business & Management', 'Bob'],
    ['Unknown Goal', 'Zed'],
  ]
  let matchChecks = 0
  let matchFails = 0
  for (const [goal, name] of goalRolePairs) {
    const a = edgeMatch(goal, name)
    const b = feMatch(goal, name)
    matchChecks += 1
    if (a.role !== b.role || a.action !== b.action || a.skills.join('|') !== b.skills.join('|')) matchFails += 1
  }
  report(`matchPath parity across ${matchChecks} cases`, matchFails === 0, matchFails ? `${matchFails} mismatches` : 'identical')

  let growthFails = 0
  for (const s of [0, 42, 54, 55, 74, 75, 96]) {
    if (edgeGrowth(s) !== feGrowth(s)) growthFails += 1
  }
  report('growthFor parity', growthFails === 0)

  let salFails = 0
  for (const r of ['Software Engineer', 'AI/ML Engineer', 'Data Analyst', 'Unknown Role']) {
    for (const exp of [0, 1, 5, 10, 20]) {
      if (edgeSalary(exp, r) !== feSalary(exp, r)) salFails += 1
    }
  }
  report('salaryForecast parity', salFails === 0)
}

// ---------- E. Rate limit RPC contract ----------
section('E. rate-limit contract')
{
  const makeSupabase = (data, error = null) => ({
    rpc: async () => ({ data, error }),
  })
  const allowed = await consumeRateLimit(makeSupabase(true), 'test-actor', 600, 5)
  report('rate limit allowed when RPC true', allowed.ok === true)

  const denied = await consumeRateLimit(makeSupabase(false), 'test-actor', 600, 5)
  report('rate limit denied when RPC false', denied.ok === false && denied.message.includes('Too many requests'))

  const broken = await consumeRateLimit(makeSupabase(null, { message: 'function does not exist' }), 'test-actor', 600, 5)
  report('rate limit FAILS CLOSED when RPC missing/errors', broken.ok === false && broken.message.includes('verify request limits'))

  const unattr = await consumeRateLimit(makeSupabase(true), 'unknown', 600, 5)
  report('rate limit rejects unattributable actor', unattr.ok === false)
}

// ---------- F. Dedupe copy + enums ----------
section('F. dedupe copy + enums')
{
  report('FRIENDLY_DUPLICATE_EMAIL exact copy', FRIENDLY_DUPLICATE_EMAIL === 'This email address is already registered. Please use a different email or contact us.')
  report('education enum has 10 options', EDUCATION_OPTIONS.length === 10 && EDUCATION_OPTIONS.includes('B.Tech') && EDUCATION_OPTIONS.includes('Others'))
  report('career goal enum has 8 options', CAREER_GOAL_OPTIONS.length === 8 && CAREER_GOAL_OPTIONS.includes('Software Development'))
  report('contact subject enum has 5 options', CONTACT_SUBJECTS.length === 5 && CONTACT_SUBJECTS.includes('General Query'))
}

// ---------- G. Entry points static sanity ----------
section('G. entry point structure')
{
  const fs = await import('node:fs')
  const names = ['submit-candidate', 'submit-contact', 'submit-assessment', 'submit-placement', 'upload-resume']
  let missing = 0
  for (const n of names) {
    const p = path.join(root, 'supabase', 'functions', n, 'index.ts')
    if (!fs.existsSync(p)) missing += 1
  }
  report('all 5 edge functions exist', missing === 0, missing ? `${missing} missing` : names.join(', '))

  const srcs = names.map((n) => fs.readFileSync(path.join(root, 'supabase', 'functions', n, 'index.ts'), 'utf8'))
  const noHardcodedKey = srcs.every((s) => !/SUPABASE_SERVICE_ROLE_KEY\s*=\s*['"][^'"]{8,}/.test(s) && !/service_role.{0,40}['"][A-Za-z0-9._-]{40,}/.test(s))
  report('no hardcoded service_role key in entry points', noHardcodedKey)
  report('all entry points read key from Deno.env', srcs.every((s) => s.includes("Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')")))
  report('all entry points use service_role client', srcs.every((s) => s.includes('SERVICE_ROLE_KEY as string')))
  report('no function exposes service_role to browser bundles', srcs.every((s) => !s.includes('import.meta.env')))
}

const failed = results.filter((r) => !r).length
console.log(`\nSUMMARY | ${results.length - failed}/${results.length} Phase7A offline checks passed`)
process.exit(failed ? 1 : 0)
