import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'
import {
  isTestCandidate,
  isTestContact,
  isTestAssessment,
  isTestPlacement,
  isTestResumeRow,
  isTestObjectPath,
} from './cleanup-patterns.mjs'

// ============================================================
// NexRise — Verify whether verification-script TEST data is gone.
// READ-ONLY. Never modifies anything.
//
// Checks (as admin):
//   DB rows   -> candidates / candidate_resumes / career_assessments /
//                placements / contact_submissions must contain 0 test rows
//                (SQL cleanup from supabase/cleanup-test-data.sql)
//   Storage   -> resumes bucket must contain 0 test objects
//                (cleanup via scripts/cleanup-test-files.mjs --delete)
//
// Test-artifact definitions are imported from scripts/cleanup-patterns.mjs,
// which MIRRORS supabase/cleanup-test-data.sql (single source of truth).
//
// BEFORE cleanup (test data still present) this script should report
// remaining test artifacts and FAIL (exit 1). AFTER cleanup it should
// report ZERO remaining test artifacts and PASS (exit 0).
//
// Usage: node scripts/verify-cleanup.mjs
// Requires runtime env: VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD
// ============================================================

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = {}
for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !m[1].startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}

const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPassword = process.env.VERIFY_ADMIN_PASSWORD
if (!adminEmail || !adminPassword) {
  console.error('Set VERIFY_ADMIN_EMAIL and VERIFY_ADMIN_PASSWORD first.')
  process.exit(1)
}

const results = []
const counts = { candidates: 0, contacts: 0, assessments: 0, resumes: 0, placements: 0, storage: 0 }
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const admin = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const { error: signInErr } = await admin.auth.signInWithPassword({
  email: adminEmail,
  password: adminPassword,
})
if (signInErr) {
  console.error(`Admin sign-in failed: ${signInErr.message}`)
  process.exit(1)
}

// ---- DB row checks ----
const { data: candidates, error: ce } = await admin.from('candidates').select('full_name, email')
if (ce) {
  report('candidates query', false, ce.message)
} else {
  const bad = candidates.filter(isTestCandidate)
  counts.candidates = bad.length
  report('no test candidate rows', bad.length === 0, bad.length ? bad.map((c) => c.full_name).join(', ') : 'clean')
}

const { data: resumes, error: re } = await admin
  .from('candidate_resumes')
  .select('candidate_name, original_name, file_path')
if (re) {
  report('candidate_resumes query', false, re.message)
} else {
  const bad = resumes.filter(isTestResumeRow)
  counts.resumes = bad.length
  report('no test resume rows', bad.length === 0, bad.length ? bad.map((r) => r.file_path).join(', ') : 'clean')
}

const { data: assessments, error: ae } = await admin
  .from('career_assessments')
  .select('candidate_name, recommendation')
if (ae) {
  report('career_assessments query', false, ae.message)
} else {
  const bad = assessments.filter(isTestAssessment)
  counts.assessments = bad.length
  report('no test assessment rows', bad.length === 0, bad.length ? bad.map((a) => a.candidate_name).join(', ') : 'clean')
}

const { data: placements, error: pe } = await admin.from('placements').select('candidate_name')
if (pe) {
  report('placements query', false, pe.message)
} else {
  const bad = placements.filter(isTestPlacement)
  counts.placements = bad.length
  report('no test placement rows', bad.length === 0, bad.length ? bad.map((p) => p.candidate_name).join(', ') : 'clean')
}

const { data: contacts, error: ke } = await admin.from('contact_submissions').select('name, email, subject')
if (ke) {
  report('contact_submissions query', false, ke.message)
} else {
  const bad = contacts.filter(isTestContact)
  counts.contacts = bad.length
  report('no test contact rows', bad.length === 0, bad.length ? bad.map((c) => c.name).join(', ') : 'clean')
}

// ---- Storage object check ----
const testObjects = []
const recurse = async (prefix) => {
  const { data, error } = await admin.storage.from('resumes').list(prefix || '', { limit: 500 })
  if (error) {
    report('storage list', false, error.message)
    return
  }
  for (const o of data || []) {
    const full = prefix ? `${prefix}/${o.name}` : o.name
    if (o.id === null || o.metadata?.mimetype === 'inode/directory') {
      await recurse(full)
    } else if (isTestObjectPath(full)) {
      testObjects.push(full)
    }
  }
}
await recurse('')
counts.storage = testObjects.length
report('no test files in resumes bucket', testObjects.length === 0, testObjects.length ? testObjects.join(', ') : 'clean')

const failed = results.filter((r) => !r).length
const totalRemaining = counts.candidates + counts.contacts + counts.assessments + counts.resumes + counts.placements + counts.storage
console.log(`\nREMAINING TEST ARTIFACTS (must be ZERO after cleanup):`)
console.log(`  candidates:            ${counts.candidates}`)
console.log(`  contact submissions:   ${counts.contacts}`)
console.log(`  career assessments:    ${counts.assessments}`)
console.log(`  candidate_resumes:     ${counts.resumes}`)
console.log(`  placements:            ${counts.placements}`)
console.log(`  storage objects:       ${counts.storage}`)
console.log(`  TOTAL:                 ${totalRemaining}`)
if (totalRemaining === 0) {
  console.log('\nSTATE: CLEAN — zero test artifacts remaining (EXPECTED AFTER CLEANUP).')
} else {
  console.log('\nSTATE: TEST ARTIFACTS STILL PRESENT (EXPECTED BEFORE CLEANUP — run the cleanup, then re-run this script).')
}
console.log(`\nSUMMARY | ${results.length - failed}/${results.length} cleanup checks passed`)
console.log('Note: DB row checks reflect the SQL cleanup; storage checks reflect scripts/cleanup-test-files.mjs --delete.')
process.exit(failed ? 1 : 0)
