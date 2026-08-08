import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = {}
for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !m[1].startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}
const client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const { error: le } = await client.auth.signInWithPassword({
  email: process.env.VERIFY_ADMIN_EMAIL,
  password: process.env.VERIFY_ADMIN_PASSWORD,
})
if (le) {
  console.log('FAIL | admin login:', le.message)
  process.exit(1)
}

const TEST_EMAIL_RE = /^(verify|rt2?|brt|deltest)[0-9]+@nexrisetalent\.com$/
const mask = (email) => (email ? `${email.slice(0, 4)}***${email.slice(email.lastIndexOf('@'))}` : '(none)')
const isTestEmail = (e) => !!e && TEST_EMAIL_RE.test(e)
const isTestCandidate = (c) => isTestEmail(c.email) || /^VERIFY-/.test(c.full_name || '') || c.full_name === 'DELETE-TEST'

// candidates
const { data: cands, error: ce } = await client.from('candidates').select('full_name, email')
if (ce) console.log('FAIL | candidates:', ce.message)
const cTest = (cands || []).filter(isTestCandidate)
console.log(`candidates: total=${(cands || []).length}, still-test=${cTest.length}`)
for (const c of cTest) console.log(`  TEST-REMAINING: ${c.full_name} <${mask(c.email)}>`)
console.log('  real rows (sample):', (cands || []).filter((c) => !isTestCandidate(c)).slice(0, 5).map((c) => `${c.full_name} <${mask(c.email)}>`).join(', ') || 'none')

// contact_submissions
const { data: cons, error: coe } = await client.from('contact_submissions').select('name, email, subject')
if (coe) console.log('FAIL | contact_submissions:', coe.message)
const coTest = (cons || []).filter((c) => isTestEmail(c.email) || c.subject === 'VERIFY Subject')
console.log(`contact_submissions: total=${(cons || []).length}, still-test=${coTest.length}`)
for (const c of coTest) console.log(`  TEST-REMAINING: ${c.name} <${mask(c.email)}>`)
console.log('  real rows (sample):', (cons || []).filter((c) => !isTestEmail(c.email)).slice(0, 5).map((c) => `${c.name} <${mask(c.email)}>`).join(', ') || 'none')

// career_assessments (no email column)
const { data: ass, error: ae } = await client.from('career_assessments').select('candidate_name, recommendation')
if (ae) console.log('FAIL | career_assessments:', ae.message)
const aTest = (ass || []).filter((a) => a.candidate_name === 'VERIFY Candidate' || a.recommendation === 'VERIFY recommended action.')
console.log(`career_assessments: total=${(ass || []).length}, still-test=${aTest.length}`)
for (const a of aTest) console.log(`  TEST-REMAINING: ${a.candidate_name}`)
console.log('  real rows (sample):', (ass || []).filter((a) => a.candidate_name !== 'VERIFY Candidate').slice(0, 5).map((a) => a.candidate_name).join(', ') || 'none')

process.exit(0)
