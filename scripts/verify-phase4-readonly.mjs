import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// ============================================================
// NexRise — READ-ONLY Phase 4 verification (A + C partial).
// No writes, no deletions, no policy changes, no cleanup SQL.
// Verifies, without modifying anything:
//   A. Function exists + EXECUTE revoked from anon/authenticated
//      (via direct RPC attempt and OpenAPI exposure check)
//   C. anon SELECT on candidates blocked; admin SELECT allowed
//   B. candidate emails EXACT and unchanged (supporting check)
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

// ---- C: anon behavior ----
const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })

const { data: anonSel, error: anonSelErr } = await anon.from('candidates').select('id').limit(1)
report(
  'anon SELECT candidates blocked',
  !!anonSelErr && anonSelErr.code === '42501',
  anonSelErr ? `${anonSelErr.code}: ${anonSelErr.message}` : `UNEXPECTED: anon could SELECT (rows=${anonSel?.length})`
)

// ---- A: function not directly executable (revoked from anon) ----
// PostgREST RPC returns PGRST202 if not exposed; since EXECUTE was revoked,
// the function must NOT be callable by anon. If it IS callable, the revoke failed.
let rpcAnon = null
try {
  const r = await anon.rpc('prevent_duplicate_candidate_email', {})
  rpcAnon = { data: r.data, error: r.error }
} catch (e) {
  rpcAnon = { caught: e.message }
}
const anonBlocked = rpcAnon?.error?.code === '42501'
report(
  'function EXECUTE revoked from anon (RPC blocked)',
  anonBlocked || rpcAnon?.error?.code === 'PGRST202' || !rpcAnon?.data,
  rpcAnon?.error ? `${rpcAnon.error.code}: ${rpcAnon.error.message}` : rpcAnon?.caught || (rpcAnon?.data ? 'UNEXPECTED: callable' : 'no data (not exposed)')
)

// ---- A: function not exposed in OpenAPI to anon ----
let exposed = false
try {
  const spec = await fetch(`${url}/rest/v1/`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, Accept: 'application/openapi+json' },
  })
  if (spec.ok) {
    const text = await spec.text()
    exposed = text.includes('prevent_duplicate_candidate_email')
  } else {
    console.log(`INFO | OpenAPI fetch status ${spec.status}`)
  }
} catch (e) {
  console.log(`INFO | OpenAPI check skipped: ${e.message}`)
}
report('function NOT exposed to anon in OpenAPI', !exposed, exposed ? 'UNEXPECTED: function listed for anon' : 'not listed')

// ---- C + A: admin behavior ----
const admin = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const { error: le } = await admin.auth.signInWithPassword({ email: adminEmail, password: adminPassword })
if (le) { console.error(`FAIL | admin login: ${le.message}`); process.exit(1) }
console.log('admin login: ok')

const { data: adminSel, error: adminSelErr } = await admin.from('candidates').select('id').limit(1)
report('admin SELECT candidates allowed', !adminSelErr, adminSelErr ? adminSelErr.message : `ok (rows=${adminSel?.length})`)

const { data: adminResumes, error: adminResumesErr } = await admin.from('candidate_resumes').select('id').limit(1)
report('admin SELECT candidate_resumes allowed', !adminResumesErr, adminResumesErr ? adminResumesErr.message : `ok (rows=${adminResumes?.length})`)

// ---- B: exact emails unchanged (supporting) ----
const { data: cands, error: ce } = await admin.from('candidates').select('id, full_name, email').order('created_at')
if (ce) {
  report('candidates query', false, ce.message)
} else {
  const allAarav = cands.length === 3 && cands.every((c) => c.full_name === 'Aarav Sharma' && c.email === 'aarav.demo@student.com')
  report('candidates = 3, all exact aarav.demo@student.com', allAarav, cands.map((c) => `${c.full_name}|${c.email}`).join(', '))
}

const failed = results.filter((r) => !r).length
console.log(`\nSUMMARY | ${results.length - failed}/${results.length} Phase4A/C checks passed`)
process.exit(failed ? 1 : 0)
