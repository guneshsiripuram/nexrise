import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// ============================================================
// NexRise — READ-ONLY anonymous/public security verification.
// Uses ONLY VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY (.env).
// No admin credentials, no writes, no deletes, no policy changes.
//
// Checks:
//   1. anon cannot SELECT candidates / contact_submissions /
//      career_assessments / candidate_resumes / placements
//   2. anon cannot list the private `resumes` bucket
//   3. anon cannot create a signed URL / read resume objects
//   4. the resumes bucket stays private (public URL is not 200)
//   5. anon realtime channel cannot access protected tables
// ============================================================

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = {}
for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !m[1].startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}
const url = env.VITE_SUPABASE_URL
const anonKey = env.VITE_SUPABASE_ANON_KEY
if (!url || !anonKey) {
  console.error('FAIL | VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY missing in .env')
  process.exit(1)
}

const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })

// ---- 1. anon SELECT on all protected tables (must be blocked) ----
const TABLES = ['candidates', 'contact_submissions', 'career_assessments', 'candidate_resumes', 'placements']
for (const t of TABLES) {
  const { data, error, count } = await anon.from(t).select('*', { count: 'exact' })
  const leaked = !error && (count ?? data.length) > 0
  report(
    `anon SELECT ${t} blocked`,
    !!error || count === 0,
    error ? `error ${error.code || ''} (${error.message})` : leaked ? `DATA LEAKED (${count} rows)` : '0 rows (RLS filtered)',
  )
}

// ---- 2. anon cannot list the resumes bucket ----
{
  const { data, error } = await anon.storage.from('resumes').list('', { limit: 100 })
  report(
    'anon storage list resumes bucket blocked',
    !!error || (data?.length ?? 0) === 0,
    error ? `error ${error.statusCode || error.code || ''}` : data?.length ? `LEAKED ${data.length} entries` : 'empty (denied)',
  )
}

// ---- 3. anon cannot create a signed URL / read resume objects ----
{
  const probePaths = ['Sripuram_Gunesh_Resume_Optimized.pdf', 'sripuram_gunesh_resume_optimized.pdf']
  const results3 = []
  for (const p of probePaths) {
    const { data, error } = await anon.storage.from('resumes').createSignedUrl(p, 60)
    results3.push({ p, ok: !!error, error, url: data?.signedUrl ? 'URL ISSUED' : null })
  }
  report(
    'anon createSignedUrl on resume objects blocked',
    results3.every((r) => r.ok),
    results3.map((r) => `${r.p} -> ${r.error ? `denied (${r.error.code || r.error.statusCode || ''})` : 'URL ISSUED'}`).join(' ; '),
  )
}

// ---- 4. resumes bucket is private (public read URL must not be 200) ----
{
  const pubUrl = `${url}/storage/v1/object/public/resumes/Sripuram_Gunesh_Resume_Optimized.pdf`
  let status = null
  try {
    const resp = await fetch(pubUrl, { redirect: 'follow' })
    status = resp.status
  } catch (e) {
    status = 'ERR'
  }
  const isPrivate = status === null || status === 'ERR' || status >= 400
  report('resumes bucket private (public URL not readable)', isPrivate, `public URL -> ${status}`)
}

// ---- 5. anon realtime: protected table channel must be rejected/denied ----
{
  const channel = anon.channel('anon-sec-rt')
  let statusResult = 'TIMED_OUT'
  let gotEvent = false
  channel.on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, () => {
    gotEvent = true
  })
  await new Promise((resolve) => {
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        statusResult = status
        resolve()
      }
    })
  })
  await new Promise((r) => setTimeout(r, 3000))
  report(
    'anon realtime access to protected tables denied',
    statusResult === 'CHANNEL_ERROR' || statusResult === 'TIMED_OUT' || (!gotEvent && statusResult !== 'SUBSCRIBED'),
    statusResult === 'SUBSCRIBED' && !gotEvent ? `subscribed but no events observed (no trigger issued) — needs insert trigger to fully confirm` : `status=${statusResult}${gotEvent ? ' (EVENT RECEIVED!)' : ''}`,
  )
  await anon.removeChannel(channel)
}

const failed = results.filter((r) => !r).length
console.log(`\nSUMMARY | ${results.length - failed}/${results.length} anonymous security checks passed`)
process.exit(failed ? 1 : 0)
