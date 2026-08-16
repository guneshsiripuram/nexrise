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
const admin = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const { error: le } = await admin.auth.signInWithPassword({
  email: process.env.VERIFY_ADMIN_EMAIL,
  password: process.env.VERIFY_ADMIN_PASSWORD,
})
if (le) { console.error('login failed:', le.message); process.exit(1) }

const { data: cands, error: ce } = await admin
  .from('candidates')
  .select('id, full_name, email, created_at')
  .order('created_at')
if (ce) { console.error('candidates err:', ce.message); process.exit(1) }
console.log('=== candidates (exact emails) ===')
for (const c of cands) {
  console.log(`${c.id} | "${c.full_name}" | email="${c.email}" | lower="${(c.email || '').toLowerCase()}" | ${c.created_at}`)
}

const emails = cands.map((c) => (c.email || '').toLowerCase())
const uniq = [...new Set(emails)]
console.log(`\nemails: total=${emails.length} distinct-normalized=${uniq.length}`)
if (uniq.length !== cands.length) console.log('>>> DUPLICATE NORMALIZED EMAILS PRESENT -> a UNIQUE index on lower(email) would FAIL on existing rows')

for (const table of ['candidate_resumes', 'career_assessments', 'placements']) {
  const { data, error } = await admin.from(table).select('candidate_id')
  if (error) { console.error(`${table} err:`, error.message); continue }
  const by = {}
  for (const r of data || []) by[r.candidate_id || '(none)'] = (by[r.candidate_id || '(none)'] || 0) + 1
  console.log(`\n=== ${table}: ${(data || []).length} rows by candidate_id ===`)
  console.log(JSON.stringify(by, null, 2))
  for (const c of cands) console.log(`  candidate ${c.id.slice(0, 8)} -> ${by[c.id] || 0} ${table} rows`)
}

const { data: storage, error: se } = await admin.storage.from('resumes').list('', { limit: 500 })
console.log('\n=== storage top-level (should be candidate-id folders) ===')
console.log(storage ? storage.map((o) => o.name).join(', ') : se.message)
