import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'
import puppeteer from 'puppeteer-core'

// ---------------------------------------------------------------------------
// NexRise security verification (post A1/A2 migration)
// Requires env vars when running:
//   VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD   (the registered admin)
//   VERIFY_NONADMIN_EMAIL / VERIFY_NONADMIN_PASSWORD (a non-admin auth account)
// Also requires the dev server running on http://localhost:5173 for the
// browser /admin gate check.
// ---------------------------------------------------------------------------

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
const nonAdminEmail = process.env.VERIFY_NONADMIN_EMAIL
const nonAdminPass = process.env.VERIFY_NONADMIN_PASSWORD

const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const signIn = async (email, password) => {
  const c = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { error } = await c.auth.signInWithPassword({ email, password })
  return { c, error }
}

const stamp = Date.now().toString().slice(-8)
const TABLE_NAMES = ['candidates', 'contact_submissions', 'career_assessments']

// ---- A. Anonymous ----
{
  const selects = await Promise.all(
    TABLE_NAMES.map((t) => anon.from(t).select('id', { count: 'exact', head: true })),
  )
  TABLE_NAMES.forEach((t, i) =>
    report(`anon SELECT ${t} blocked`, !!selects[i].error, selects[i].error ? `error ${selects[i].error.code || ''}` : 'DATA LEAKED'),
  )
  const ins = async (t, payload) => (await anon.from(t).insert(payload)).error
  const e1 = await ins('candidates', { full_name: 'VERIFY-SECURITY', email: `secv${stamp}@nexrisetalent.com` })
  const e2 = await ins('contact_submissions', { name: 'VERIFY-SECURITY', email: `secv${stamp}@nexrisetalent.com`, subject: 'VERIFY Subject', message: 'Security verification message.' })
  const e3 = await ins('career_assessments', { candidate_name: 'VERIFY-SECURITY', education: 'B.Tech', skills: 'SQL', experience: 1, career_goal: 'Software Development', readiness_score: 70, recommended_career: 'Software Engineer', recommended_skills: 'SQL', recommendation: 'VERIFY security action.' })
  report('anon INSERT candidates works', !e1, e1 ? e1.message : 'row inserted')
  report('anon INSERT contact_submissions works', !e2, e2 ? e2.message : 'row inserted')
  report('anon INSERT career_assessments works', !e3, e3 ? e3.message : 'row inserted')
}

// ---- B. Admin ----
if (adminEmail && adminPass) {
  const { c, error: le } = await signIn(adminEmail, adminPass)
  report('admin login works', !le, le ? le.message : 'session acquired')
  if (!le) {
    const { data: isAdmin, error: re } = await c.rpc('is_admin')
    report('admin is_admin = true', !re && isAdmin === true, re ? re.message : String(isAdmin))
    const rows = await Promise.all(
      TABLE_NAMES.map((t) => c.from(t).select('id', { count: 'exact' })),
    )
    TABLE_NAMES.forEach((t, i) =>
      report(`admin SELECT ${t} loads`, !rows[i].error, rows[i].error ? rows[i].error.message : `${rows[i].count} row(s)`),
    )

    const channel = c.channel('sec-admin-rt')
    let got = false
    channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'candidates' }, () => { got = true })
    await new Promise((resolve) => {
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') resolve()
      })
    })
    await new Promise((r) => setTimeout(r, 2000))
    await anon.from('candidates').insert({ full_name: 'VERIFY-ADMIN-RT', email: `secrt${stamp}@nexrisetalent.com` })
    await new Promise((r) => setTimeout(r, 8000))
    report('admin receives realtime INSERT event', got, got ? 'event received' : 'no event within 8s')
    await c.removeChannel(channel)
  }
} else {
  console.log('SKIP | admin tests (set VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD)')
}

// ---- C. Non-admin ----
if (nonAdminEmail && nonAdminPass) {
  const { c, error: le } = await signIn(nonAdminEmail, nonAdminPass)
  report('non-admin login works', !le, le ? le.message : 'session acquired')
  if (!le) {
    const { data: isAdmin, error: re } = await c.rpc('is_admin')
    report('non-admin is_admin = false', !re && isAdmin === false, re ? re.message : String(isAdmin))
    const rows = await Promise.all(
      TABLE_NAMES.map((t) => c.from(t).select('id', { count: 'exact' })),
    )
    TABLE_NAMES.forEach((t, i) =>
      report(`non-admin SELECT ${t} blocked`, !!rows[i].error || rows[i].count === 0, rows[i].error ? `error ${rows[i].error.code || ''}` : `${rows[i].count} row(s) (no leak)`),
    )

    const channel = c.channel('sec-nonadmin-rt')
    let got = false
    channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'candidates' }, () => { got = true })
    await new Promise((resolve) => {
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') resolve()
      })
    })
    await new Promise((r) => setTimeout(r, 2000))
    await anon.from('candidates').insert({ full_name: 'VERIFY-NONADMIN-RT', email: `secna${stamp}@nexrisetalent.com` })
    await new Promise((r) => setTimeout(r, 8000))
    report('non-admin does NOT receive realtime INSERT', !got, got ? 'SENSITIVE EVENT LEAKED' : 'no event (good)')
    await c.removeChannel(channel)
  }
} else {
  console.log('SKIP | non-admin tests (set VERIFY_NONADMIN_EMAIL / VERIFY_NONADMIN_PASSWORD)')
}

// ---- D. Browser: non-admin /admin gate ----
if (nonAdminEmail && nonAdminPass) {
  try {
    const browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: 'new',
      args: ['--no-sandbox', '--disable-gpu'],
    })
    const page = await browser.newPage()
    await page.goto('http://localhost:5173/admin', { waitUntil: 'networkidle2', timeout: 20000 })
    await page.waitForSelector('#admin-email', { timeout: 10000 })
    await page.type('#admin-email', nonAdminEmail)
    await page.type('#admin-pass', nonAdminPass)
    await page.click('button[type="submit"]')
    await page.waitForFunction(() => document.body.textContent.includes('Access Denied'), { timeout: 20000 })
    report('browser: non-admin /admin shows Access Denied', true)
    const leaked = await page.evaluate(() => document.body.textContent.includes('Total Candidates'))
    report('browser: non-admin /admin exposes no dashboard data', !leaked, leaked ? 'DASHBOARD DATA LEAKED' : 'clean')
    await browser.close()
  } catch (err) {
    report('browser: non-admin /admin check', false, err.message)
  }
}

const failed = results.filter((r) => !r).length
console.log(`SUMMARY | ${results.length - failed}/${results.length} security checks passed`)
process.exit(failed ? 1 : 0)
