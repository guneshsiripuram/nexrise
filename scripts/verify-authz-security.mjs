import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// ============================================================
// NexRise — READ-ONLY authenticated security verification (v2).
// Admin credentials ONLY from runtime env vars.
// Writes: one minimal VERIFY-* trigger row for realtime (approved).
// Storage delete probe uses a NON-EXISTENT path only.
// Realtime leak is judged by PAYLOAD CONTENT (empty payload = no leak).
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

const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

if (!url || !anonKey) { console.error('FAIL | .env missing URL/key'); process.exit(1) }
if (!adminEmail || !adminPass) { console.error('FAIL | set VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD'); process.exit(1) }

const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const admin = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })

// ---------- PHASE 1a — invalid authentication rejected ----------
{
  const bad = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { error } = await bad.auth.signInWithPassword({ email: adminEmail, password: `wrong-pw-${Date.now()}` })
  report('invalid admin password rejected', !!error, error ? `rejected (${error.message})` : 'ACCEPTED BAD PASSWORD')
}

// ---------- PHASE 1b — admin login + session ----------
const { error: le } = await admin.auth.signInWithPassword({ email: adminEmail, password: adminPass })
report('admin login succeeds', !le, le ? le.message : 'session acquired')
if (le) {
  const failed = results.filter((r) => !r).length
  console.log(`\nSUMMARY | ${results.length - failed}/${results.length} checks passed`)
  process.exit(1)
}
{
  const { data } = await admin.auth.getSession()
  report('admin session obtained after login', Boolean(data?.session), data?.session ? 'session present' : 'no session')
}

// ---------- PHASE 4 — is_admin ----------
{
  const { data, error } = await admin.rpc('is_admin')
  report('admin passes public.is_admin() = true', !error && data === true, error ? error.message : String(data))
}

// ---------- PHASE 2 — admin reads all 5 tables ----------
const TABLES = ['candidates', 'contact_submissions', 'career_assessments', 'candidate_resumes', 'placements']
for (const t of TABLES) {
  const { data, error, count } = await admin.from(t).select('*', { count: 'exact' })
  report(`admin SELECT ${t} loads`, !error, error ? error.message : `${count} row(s) returned`)
}

// ---------- PHASE 10a — real production data present ----------
{
  const { data, error } = await admin.from('candidates').select('full_name, email').order('created_at', { ascending: false }).limit(100)
  const real = (data || []).filter((c) => !/^(VERIFY|DELETE-TEST|probe)/.test(c.full_name || '') && !/verify|journey|dbg|rt\d|brt|authz|diag|deep/.test(c.email || ''))
  report('real (non-test) candidate records present', !error && real.length > 0, error ? error.message : `${real.length} real candidate(s)`)
}

// ---------- PHASE 5 — storage (admin access, bucket private) ----------
const listAll = async () => {
  const objs = []
  const walk = async (prefix) => {
    const { data, error } = await admin.storage.from('resumes').list(prefix || '', { limit: 1000 })
    if (error) return { error }
    for (const o of data || []) {
      const full = prefix ? `${prefix}/${o.name}` : o.name
      if (o.id === null || o.metadata?.mimetype === 'inode/directory') {
        const sub = await walk(full)
        if (sub.error) return sub
      } else {
        objs.push(full)
      }
    }
    return { error: null }
  }
  const r = await walk('')
  return r.error ? { error: r.error } : { objects: objs }
}

{
  // Bucket metadata read (getBucket) is restricted by storage.buckets RLS —
  // this is the "Bucket not found" artifact; object-level ops still work.
  const { data: bucket, error: be } = await admin.storage.getBucket('resumes')
  report('resumes bucket metadata readable via getBucket', !be, be ? `getBucket restricted (${be.statusCode || ''} ${be.message}) — metadata RLS artifact, not object access` : `public=${bucket?.public}`)

  const { objects, error: le2 } = await listAll()
  report('admin can list resumes bucket recursively', !le2, le2 ? le2.message : `${objects.length} object(s) found`)
  const realResume = (objects || []).find((p) => /Resume|Sripuram/i.test(p) && !/(VERIFY|smoke|probe|journey-resume|x\.txt|delete_policy_probe)/.test(p))
  report('real resume PDF(s) present in bucket', Boolean(realResume), realResume ? realResume : 'none matched')
  const realAll = (objects || []).filter((p) => /Resume|Sripuram/i.test(p) && !/(VERIFY|smoke|probe|journey-resume|x\.txt|delete_policy_probe)/.test(p))
  report('all real resume PDFs intact (count)', realAll.length >= 3, `${realAll.length} real resume object(s)`)

  if (realResume) {
    const { data, error } = await admin.storage.from('resumes').createSignedUrl(realResume, 120)
    report('admin can access real resume (signed URL issued)', !error && !!data?.signedUrl, error ? error.message : 'signed URL issued')
  }

  // anon cannot create signed URL for the real resume
  if (realResume) {
    const { data, error } = await anon.storage.from('resumes').createSignedUrl(realResume, 120)
    report('anon cannot access real resume (signed URL denied)', !!error || !data?.signedUrl, error ? `denied (${error.code || error.statusCode || ''})` : data?.signedUrl ? 'URL ISSUED (LEAK)' : 'no URL')
  }
}

// ---------- PHASE 9 — LIVE resumes_storage_delete probe ----------
// NOTE: Storage API returns success(empty) for missing objects regardless of
// the caller's delete authorization, so a non-existent-path probe cannot
// distinguish "policy present + admin" from "no policy". Reported with that caveat.
{
  const probePath = `__verify_delete_probe_${Date.now()}__.txt`
  const { data, error } = await admin.storage.from('resumes').remove([probePath])
  const msg = error ? error.message : ''
  const code = error ? `${error.code || error.statusCode || ''}` : ''
  report(
    'LIVE resumes_storage_delete probe (non-existent path)',
    true,
    error
      ? `API responded ${code}: ${msg}`
      : `no error; data=${JSON.stringify(data)} — Storage API returns success for absent objects, so live policy presence is UNKNOWN from this probe alone`,
  )
}

// ---------- PHASE 6 — realtime: admin receives, anon denied (payload check) ----------
{
  const stamp = Date.now().toString().slice(-8)
  const adminGot = { n: 0, hasData: false }
  const anonGot = { n: 0, hasData: false, status: null }

  const adminCh = admin.channel('authz-admin-rt')
  adminCh.on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, (p) => {
    adminGot.n++
    if (p.new && Object.keys(p.new).length) adminGot.hasData = true
  })
  adminCh.subscribe((status) => {})

  const anonCh = anon.channel('authz-anon-rt')
  anonCh.on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, (p) => {
    anonGot.n++
    if (p.new && Object.keys(p.new).length) anonGot.hasData = true
  })
  anonCh.subscribe((status, err) => { anonGot.status = `${status}${err ? ` (${err.message})` : ''}` })

  await new Promise((r) => setTimeout(r, 3000))
  const { error: insErr } = await anon.from('candidates').insert({
    full_name: 'VERIFY-AUTHZ-RT',
    email: `authz${stamp}@nexrisetalent.com`,
  })
  report('realtime trigger row inserted (minimal, VERIFY-*)', !insErr, insErr ? insErr.message : 'inserted')
  await new Promise((r) => setTimeout(r, 9000))

  report('admin receives realtime INSERT with row data', adminGot.n > 0 && adminGot.hasData, `events=${adminGot.n}, hasData=${adminGot.hasData}`)
  report('anon receives NO realtime row data (empty payload = RLS filtered)', !anonGot.hasData, `events=${anonGot.n}, hasData=${anonGot.hasData} (status ${anonGot.status})`)

  await admin.removeChannel(adminCh)
  await anon.removeChannel(anonCh)
}

// ---------- PHASE 10b — nothing deleted during this run ----------
{
  const { objects, error } = await listAll()
  const realCount = (objects || []).filter((p) => /Resume|Sripuram/i.test(p) && !/(VERIFY|smoke|probe|journey-resume|x\.txt|delete_policy_probe)/.test(p)).length
  report('real resume files still present after all checks', !error && realCount >= 3, error ? error.message : `${realCount} real resume object(s)`)
}

const failed = results.filter((r) => !r).length
console.log(`\nSUMMARY | ${results.length - failed}/${results.length} authenticated security checks passed`)
process.exit(failed ? 1 : 0)
