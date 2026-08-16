import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// ============================================================
// NexRise — READ-ONLY LIVE INVENTORY (cleanup preparation).
// No writes, no deletes, no policy changes. Admin creds only via
// runtime env (VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD).
// PII minimized in output (email shown in masked form).
// ============================================================

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = {}
for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !m[1].startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}
const url = env.VITE_SUPABASE_URL
const anonKey = env.VITE_SUPABASE_ANON_KEY
const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPass = process.env.VERIFY_ADMIN_PASSWORD
if (!url || !anonKey) { console.error('FAIL | .env missing URL/key'); process.exit(1) }
if (!adminEmail || !adminPass) { console.error('FAIL | set VERIFY_ADMIN_EMAIL/PASSWORD'); process.exit(1) }

const admin = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const { error: le } = await admin.auth.signInWithPassword({ email: adminEmail, password: adminPass })
if (le) { console.error(`admin login failed: ${le.message}`); process.exit(1) }
console.log('admin login: ok\n')

const maskEmail = (e) => {
  if (!e) return ''
  const [u, d] = e.split('@')
  if (!d) return '??'
  return `${u.slice(0, 3)}…${u.slice(-2)}@${d}`
}

const C = async (t, cols) => {
  const { data, error } = await admin.from(t).select(cols).order('created_at', { ascending: true })
  if (error) return { error }
  return { data }
}

// ---- candidates ----
const { data: candidates, error: ce } = await C('candidates', 'id, full_name, email, created_at')
console.log('========== candidates ==========')
if (ce) { console.log(`ERROR: ${ce.message}`) } else {
  console.log(`total: ${candidates.length}`)
  for (const c of candidates) {
    console.log(`  ${c.full_name} | ${maskEmail(c.email)} | ${c.created_at} | ${c.id}`)
  }
}

// ---- contact_submissions ----
const { data: contacts, error: ke } = await C('contact_submissions', 'id, name, email, subject, created_at')
console.log('\n========== contact_submissions ==========')
if (ke) { console.log(`ERROR: ${ke.message}`) } else {
  console.log(`total: ${contacts.length}`)
  for (const c of contacts) {
    console.log(`  ${c.name} | ${maskEmail(c.email)} | subject=${c.subject} | ${c.created_at} | ${c.id}`)
  }
}

// ---- career_assessments ----
const { data: assessments, error: ae } = await C('career_assessments', 'id, candidate_id, candidate_name, readiness_score, created_at')
console.log('\n========== career_assessments ==========')
if (ae) { console.log(`ERROR: ${ae.message}`) } else {
  console.log(`total: ${assessments.length}`)
  for (const a of assessments) {
    console.log(`  ${a.candidate_name} | cand=${a.candidate_id || '(none)'} | score=${a.readiness_score} | ${a.created_at} | ${a.id}`)
  }
}

// ---- candidate_resumes ----
const { data: resumes, error: re } = await C('candidate_resumes', 'id, candidate_id, candidate_name, original_name, file_path, created_at')
console.log('\n========== candidate_resumes ==========')
if (re) { console.log(`ERROR: ${re.message}`) } else {
  console.log(`total: ${resumes.length}`)
  for (const r of resumes) {
    console.log(`  cand=${r.candidate_id || '(none)'} | ${r.candidate_name} | orig=${r.original_name} | path=${r.file_path} | ${r.created_at} | ${r.id}`)
  }
}

// ---- placements ----
const { data: placements, error: pe } = await C('placements', 'id, candidate_id, candidate_name, status, stage, created_at')
console.log('\n========== placements ==========')
if (pe) { console.log(`ERROR: ${pe.message}`) } else {
  console.log(`total: ${placements.length}`)
  for (const p of placements) {
    console.log(`  ${p.candidate_name} | cand=${p.candidate_id || '(none)'} | ${p.status}/${p.stage} | ${p.created_at} | ${p.id}`)
  }
}

// ---- storage: recursive listing ----
console.log('\n========== storage: resumes bucket (recursive) ==========')
const objects = []
const walk = async (prefix) => {
  const { data, error } = await admin.storage.from('resumes').list(prefix || '', { limit: 1000 })
  if (error) { console.log(`  LIST ERROR at "${prefix}": ${error.message}`); return }
  for (const o of data || []) {
    const full = prefix ? `${prefix}/${o.name}` : o.name
    if (o.id === null || o.metadata?.mimetype === 'inode/directory') {
      await walk(full)
    } else {
      objects.push({ name: full, size: o.metadata?.size ?? '?', mime: o.metadata?.mimetype ?? '?' })
    }
  }
}
await walk('')
console.log(`total objects: ${objects.length}`)
for (const o of objects.sort((a, b) => a.name.localeCompare(b.name))) {
  console.log(`  ${o.name} | ${o.size} bytes | ${o.mime}`)
}

process.exit(0)
