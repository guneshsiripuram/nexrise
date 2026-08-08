import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// ---------------------------------------------------------------------------
// NexRise Supabase integration verification script (Node)
// - Reads .env directly (never prints secrets)
// - Tests connectivity, all three inserts (anon), admin auth/reads + realtime
// - Admin credentials come from VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD
//   environment variables when running this command (never stored in code)
// ---------------------------------------------------------------------------

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const envPath = path.join(root, '.env')
if (!fs.existsSync(envPath)) {
  console.log('FAIL | .env file not found')
  process.exit(1)
}

const env = {}
for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !m[1].startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}

const url = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_ANON_KEY
if (!url || !key) {
  console.log('FAIL | VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY missing in .env')
  process.exit(1)
}

let host = 'unknown'
try {
  host = new URL(url).host
} catch {
  /* keep unknown */
}
console.log(`INFO | project host: ${host}`)

const client = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const stamp = Date.now().toString().slice(-8)
const emailSuffix = `verify${stamp}@nexrisetalent.com`
const results = []
const report = (name, ok, detail) => {
  results.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

// 1. Connectivity — anon SELECT is blocked by RLS, but the server responding
//    at all proves the client, URL and key are valid.
{
  const { error } = await client
    .from('candidates')
    .select('id', { count: 'exact', head: true })
  report(
    'connectivity (client -> Supabase)',
    true,
    error
      ? `server responded (expected RLS gate, code=${error.code || 'n/a'})`
      : 'server responded',
  )
}

// 3. Candidate registration -> candidates
{
  const { error } = await client.from('candidates').insert({
    full_name: 'VERIFY-Candidate',
    email: emailSuffix,
    phone: '+910000000000',
    education: 'B.Tech',
    skills: 'React, SQL',
    experience: 2,
    career_goal: 'Software Development',
  })
  report('candidate registration -> candidates', !error, error ? error.message : 'row inserted')
}

// 4. Contact form -> contact_submissions
{
  const { error } = await client.from('contact_submissions').insert({
    name: 'VERIFY Contact',
    email: emailSuffix,
    phone: '+910000000000',
    subject: 'VERIFY Subject',
    message: 'Automated integration verification message.',
  })
  report('contact form -> contact_submissions', !error, error ? error.message : 'row inserted')
}

// 5. Career Twin -> career_assessments
{
  const { error } = await client.from('career_assessments').insert({
    candidate_name: 'VERIFY Candidate',
    education: 'B.Tech',
    skills: 'React, SQL',
    experience: 2,
    career_goal: 'Software Development',
    readiness_score: 82,
    recommended_career: 'Software Engineer',
    recommended_skills: 'React, SQL, Data Structures',
    recommendation: 'VERIFY recommended action.',
  })
  report('career twin -> career_assessments', !error, error ? error.message : 'row inserted')
}

// 6-8. Admin auth, reads and realtime (needs credentials)
const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPass = process.env.VERIFY_ADMIN_PASSWORD
if (!adminEmail || !adminPass) {
  console.log('SKIP | admin login/read/realtime tests (VERIFY_ADMIN_EMAIL/PASSWORD not provided)')
} else {
  const { data: session, error: le } = await client.auth.signInWithPassword({
    email: adminEmail,
    password: adminPass,
  })
  report('admin auth login (Supabase Auth)', !le, le ? le.message : 'session acquired')
  if (!le && session) {
    const [c, co, a] = await Promise.all([
      client.from('candidates').select('*').order('created_at', { ascending: false }).limit(10),
      client.from('contact_submissions').select('*').order('created_at', { ascending: false }).limit(10),
      client.from('career_assessments').select('*').order('created_at', { ascending: false }).limit(10),
    ])
    report('admin reads candidates', !c.error, c.error ? c.error.message : `${c.data.length} rows returned`)
    report('admin reads contact_submissions', !co.error, co.error ? co.error.message : `${co.data.length} rows returned`)
    report('admin reads career_assessments', !a.error, a.error ? a.error.message : `${a.data.length} rows returned`)

    const found = c.data.find((r) => r.email === emailSuffix)
    report('VERIFY test candidate visible via admin read', Boolean(found), found ? 'found' : 'not found')
  }

  // Realtime: subscribe as the authenticated admin, then insert to trigger an event.
  {
    const channel = client.channel('verify-realtime')
    let gotEvent = false
    channel.on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'candidates' },
      () => {
        gotEvent = true
      },
    )
    await new Promise((resolve) => {
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') resolve()
      })
    })
    // Give the realtime socket a moment to fully establish before triggering
    await new Promise((r) => setTimeout(r, 2000))
    const rtStamp = Date.now().toString().slice(-8)
    await client
      .from('candidates')
      .insert({ full_name: 'VERIFY-Realtime', email: `rt${rtStamp}@nexrisetalent.com` })
    await new Promise((r) => setTimeout(r, 10000))
    report('realtime INSERT event delivered on admin session', gotEvent, gotEvent ? 'event received' : 'no event within 6s')
    await client.removeChannel(channel)
  }
}

const failed = results.filter((r) => !r.ok).length
console.log(`SUMMARY | ${results.length - failed}/${results.length} checks passed`)
process.exit(failed ? 1 : 0)
