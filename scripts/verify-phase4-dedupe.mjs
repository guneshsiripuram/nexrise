import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// ============================================================
// NexRise — Phase 4 duplicate-email trigger BEHAVIORAL verification.
//
// Creates EXACTLY ONE test candidate under the reserved domain
// @nexrisetalent.com (full_name "DUP-CHECK", unique email each run),
// then proves the trigger behavior. It does NOT delete anything and
// does NOT touch real records. Cleanup is performed separately via
// supabase/cleanup-test-data.sql (SQL Editor) because no client role
// has a DELETE policy on candidates.
//
// Usage: node scripts/verify-phase4-dedupe.mjs
// Requires runtime env: VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD
// ============================================================

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = {}
for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !m[1].startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anonKey } = env
const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPassword = process.env.VERIFY_ADMIN_PASSWORD
if (!url || !anonKey) { console.error('FAIL | .env missing URL/key'); process.exit(1) }
if (!adminEmail || !adminPassword) { console.error('FAIL | set VERIFY_ADMIN_EMAIL/PASSWORD'); process.exit(1) }

const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

// Mirrors src/lib/supabaseClient.js friendlyDbErrorFor (23505 mapping).
const friendlyDbErrorFor = (error, table) => {
  if (error && error.code === '23505') {
    if (table === 'candidates') {
      return 'This email address is already registered. Please use a different email or contact us.'
    }
  }
  return 'We could not save your data right now. Please check your connection and try again.'
}

const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const admin = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const { error: le } = await admin.auth.signInWithPassword({ email: adminEmail, password: adminPassword })
if (le) { console.error(`admin login failed: ${le.message}`); process.exit(1) }

// Unique per-run test email (matches `dup[0-9]+@nexrisetalent.com` cleanup pattern).
const testEmail = `dup${Date.now()}@nexrisetalent.com`
const CASE_WS_EMAIL = `  DuP${Date.now()}@NexRisEtaLent.coM  `

console.log(`test email        : ${testEmail}`)
console.log(`case+ws variant   : "${CASE_WS_EMAIL}"\n`)

// ---- TEST 1: brand-new email -> insert succeeds (anon path) ----
const ins1 = await anon.from('candidates').insert({
  full_name: 'DUP-CHECK',
  email: testEmail,
})
report('TEST1 new email inserted (anon)', !ins1.error, ins1.error ? `${ins1.error.code}: ${ins1.error.message}` : 'ok')

// ---- TEST 2: exact same email -> 23505 + friendly mapping ----
const ins2 = await anon.from('candidates').insert({
  full_name: 'DUP-CHECK',
  email: testEmail,
})
const friendly2 = friendlyDbErrorFor(ins2.error, 'candidates')
report(
  'TEST2 exact-dup email rejected 23505',
  !!ins2.error && ins2.error.code === '23505',
  ins2.error ? `${ins2.error.code}: ${ins2.error.message}` : 'UNEXPECTED: insert succeeded'
)
report(
  'TEST2 friendly frontend mapping',
  friendly2 === 'This email address is already registered. Please use a different email or contact us.',
  `"${friendly2}"`
)

// ---- TEST 3: same email, different case + surrounding whitespace -> 23505 ----
const ins3 = await anon.from('candidates').insert({
  full_name: 'DUP-CHECK',
  email: CASE_WS_EMAIL,
})
report(
  'TEST3 case+whitespace variant rejected 23505',
  !!ins3.error && ins3.error.code === '23505',
  ins3.error ? `${ins3.error.code}: ${ins3.error.message}` : 'UNEXPECTED: insert succeeded'
)

// ---- TEST 4: the 3 real Aarav candidates unchanged ----
const { data: cands, error: ce } = await admin.from('candidates').select('id, full_name, email, created_at').order('created_at')
if (ce) {
  report('candidates query', false, ce.message)
} else {
  const real = cands.filter((c) => c.full_name === 'Aarav Sharma')
  const realOk =
    real.length === 3 &&
    real.every((c) => c.email === 'aarav.demo@student.com') &&
    real.some((c) => c.id === '8523a59b-89e8-4dfc-bfe5-f35f9c819e22') &&
    real.some((c) => c.id === '0cd39b81-fcbe-4c50-916c-a25e5968131b') &&
    real.some((c) => c.id === '8034671e-3ba2-432b-bb97-10f2f21a552f')
  report(
    'TEST4 three real Aarav rows intact (exact email)',
    realOk,
    realOk ? '3x Aarav Sharma / aarav.demo@student.com, ids verified' : `real=${real.map((c) => `${c.id}|${c.email}`).join(', ')}`
  )
  const total = cands.length
  const testRows = cands.filter((c) => c.full_name === 'DUP-CHECK' && c.email === testEmail)
  report(
    'TEST4 exactly one DUP-CHECK test row created',
    total === 4 && testRows.length === 1,
    `total candidates=${total}, test rows=${testRows.length}`
  )
}

// ---- TEST 5: dependent counts unchanged (only the test candidate added) ----
for (const [table, expected] of [
  ['candidate_resumes', 4],
  ['career_assessments', 3],
  ['placements', 2],
]) {
  const { count, error } = await admin.from(table).select('id', { count: 'exact', head: true })
  report(`TEST5 ${table} count unchanged (${expected})`, !error && count === expected, error ? error.message : `count=${count}`)
}
const { data: storageObjects, error: soe } = await admin.storage.from('resumes').list('0cd39b81-fcbe-4c50-916c-a25e5968131b', { limit: 100 })
report('TEST5 storage objects unchanged (3)', !soe && (storageObjects || []).length === 3, soe ? soe.message : `count=${(storageObjects || []).length}`)

// ---- TEST 6: RLS unchanged ----
const { data: anonSel, error: anonSelErr } = await anon.from('candidates').select('id').limit(1)
report('TEST6 anon SELECT blocked', !!anonSelErr && anonSelErr.code === '42501', anonSelErr ? `${anonSelErr.code}: ${anonSelErr.message}` : `UNEXPECTED rows=${anonSel?.length}`)
const { data: adminSel, error: adminSelErr } = await admin.from('candidates').select('id').limit(1)
report('TEST6 admin SELECT allowed', !adminSelErr, adminSelErr ? adminSelErr.message : `ok rows=${adminSel?.length}`)

const failed = results.filter((r) => !r).length
console.log(`\nSUMMARY | ${results.length - failed}/${results.length} duplicate-email behavior checks passed`)
console.log(`\nCLEANUP REQUIRED (run in SQL Editor):`)
console.log(`  delete from public.candidates`)
console.log(`  where full_name = 'DUP-CHECK' and email = '${testEmail}';`)
process.exit(failed ? 1 : 0)
