import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// ============================================================
// NexRise — Phase 6: duplicate-email UX verification on PRODUCTION.
//
// Minimal behavioral test AFTER the Phase 4 frontend change is live:
//   1. Register ONE test candidate (DUP-CHECK / dup<ts>@nexrisetalent.com)
//      through the real deployed journey UI.
//   2. Submit the EXACT same email a second time.
//   3. Assert:
//        a. DB rejects the second insert with SQLSTATE 23505.
//        b. The UI shows the friendly message:
//           "This email address is already registered. Please use a
//            different email or contact us."
//        c. Only ONE test candidate row exists.
//   4. Assert real Aarav rows are untouched.
//
// Reads .env (VITE_*) + runtime env VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD.
// Does NOT delete anything (cleanup via SQL Editor, see output).
// ============================================================

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = {}
for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !m[1].startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}

const BASE_URL = (process.env.JOURNEY_BASE_URL || 'https://nexrise-phi.vercel.app').replace(/\/$/, '')
const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPassword = process.env.VERIFY_ADMIN_PASSWORD
if (!adminEmail || !adminPassword) {
  console.error('Set VERIFY_ADMIN_EMAIL and VERIFY_ADMIN_PASSWORD first.')
  process.exit(1)
}

const FRIENDLY_MSG = 'This email address is already registered. Please use a different email or contact us.'
const TEST_NAME = 'DUP-CHECK'
const TEST_EMAIL = `dup${Date.now()}@nexrisetalent.com`
const TEST_PHONE = '+91 90000 00009'
const TEST_EDUCATION = 'B.Tech'
const TEST_SKILLS = 'React, SQL, Communication'
const TEST_EXPERIENCE = '1'
const TEST_GOAL = 'Software Development'

const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const anon = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const admin = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const { error: le } = await admin.auth.signInWithPassword({ email: adminEmail, password: adminPassword })
if (le) { console.error(`admin login failed: ${le.message}`); process.exit(1) }

console.log(`base url : ${BASE_URL}`)
console.log(`test email: ${TEST_EMAIL}\n`)

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900 })

const consoleIssues = []
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleIssues.push(`[console.error] ${msg.text()}`)
})
page.on('pageerror', (err) => consoleIssues.push(`[pageerror] ${err.message}`))

const clickButton = async (text) => {
  await page.evaluate((label) => {
    const btns = [...document.querySelectorAll('button')]
    const btn = btns.find((b) => b.textContent.trim().includes(label))
    if (!btn) throw new Error(`button not found: ${label}`)
    btn.click()
  }, text)
}

const setInput = async (sel, value) => {
  await page.evaluate(
    ([s, v]) => {
      const el = document.querySelector(s)
      const proto = el instanceof HTMLSelectElement
        ? HTMLSelectElement.prototype
        : el instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set
      setter.call(el, v)
      el.dispatchEvent(new Event('input', { bubbles: true }))
      el.dispatchEvent(new Event('change', { bubbles: true }))
    },
    [sel, value],
  )
}

const getErrorBanner = () =>
  page.evaluate(() => {
    const d = [...document.querySelectorAll('div')].find(
      (el) => el.className && String(el.className).includes('text-red-700') && el.innerText?.trim().length > 0,
    )
    return d ? d.innerText.trim() : ''
  })

const waitForErrorBanner = (timeout = 25000) =>
  page.waitForFunction(
    () => [...document.querySelectorAll('div')].some(
      (d) => d.className && String(d.className).includes('text-red-700') && d.innerText?.trim().length > 0,
    ),
    { timeout },
  )

try {
  // ---- STEP 1: register the DUP-CHECK candidate through the real UI ----
  await page.goto(`${BASE_URL}/#/journey`, { waitUntil: 'networkidle2', timeout: 30000 })
  await page.waitForSelector('#j-name', { timeout: 20000 })
  await setInput('#j-name', TEST_NAME)
  await setInput('#j-email', TEST_EMAIL)
  await setInput('#j-phone', TEST_PHONE)
  await setInput('#j-edu', TEST_EDUCATION)
  await setInput('#j-exp', TEST_EXPERIENCE)
  await setInput('#j-skills', TEST_SKILLS)
  await setInput('#j-goal', TEST_GOAL)
  await clickButton('Register & Continue')
  await page.waitForFunction(
    () => document.body.innerText.toLowerCase().includes('resume') &&
          document.body.innerText.toLowerCase().includes('upload'),
    { timeout: 25000 },
  )
  const { data: firstRows, error: firstErr } = await admin
    .from('candidates').select('id').eq('email', TEST_EMAIL)
  report('STEP1 first registration creates exactly one candidate row',
    !firstErr && firstRows?.length === 1,
    firstErr ? firstErr.message : firstRows?.length === 1 ? `1 row (${firstRows[0].id})` : `rows=${firstRows?.length}`)

  // ---- STEP 2: submit the SAME email a second time via the real UI ----
  // Leave the journey route first so the SPA remounts the journey at the
  // register step (a same-hash navigation would stay on the resume step).
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2', timeout: 30000 })
  await page.goto(`${BASE_URL}/#/journey`, { waitUntil: 'networkidle2', timeout: 30000 })
  await page.waitForSelector('#j-name', { timeout: 20000 })
  await setInput('#j-name', TEST_NAME)
  await setInput('#j-email', TEST_EMAIL)
  await setInput('#j-phone', TEST_PHONE)
  await setInput('#j-edu', TEST_EDUCATION)
  await setInput('#j-exp', TEST_EXPERIENCE)
  await setInput('#j-skills', TEST_SKILLS)
  await setInput('#j-goal', TEST_GOAL)
  await clickButton('Register & Continue')

  // Wait for the error banner (red text block) then read its exact text.
  await waitForErrorBanner()
  const banner = await getErrorBanner()

  report('STEP2 duplicate submission rejected by error banner', banner.length > 0,
    banner.slice(0, 160) || 'banner empty')

  const exactFriendly = banner.includes(FRIENDLY_MSG) || banner.includes(FRIENDLY_MSG.replace(/\s+/g, ' '))
  report('STEP2 UI shows exact friendly duplicate message', exactFriendly,
    `"${banner.slice(0, 200)}"`)

  // ---- STEP 3: DB-level assertions ----
  // a. Direct DB insert of the same email must fail with 23505 (trigger).
  const probe = await anon.from('candidates').insert({
    full_name: TEST_NAME,
    email: TEST_EMAIL,
  })
  report('STEP3 DB rejects duplicate with SQLSTATE 23505',
    !!probe.error && probe.error.code === '23505',
    probe.error ? `${probe.error.code}: ${probe.error.message.slice(0, 120)}` : 'UNEXPECTED: insert succeeded')

  // c. Only one test candidate row exists.
  const { data: allRows, error: allErr } = await admin
    .from('candidates').select('id, email').eq('email', TEST_EMAIL)
  report('STEP3 exactly one test candidate exists',
    !allErr && allRows?.length === 1,
    allErr ? allErr.message : `rows=${allRows?.length}`)

  // Real baseline untouched.
  const { data: aaravs, error: aaravErr } = await admin
    .from('candidates').select('id, email').eq('email', 'aarav.demo@student.com')
  report('STEP3 real Aarav candidates untouched', !aaravErr && aaravs?.length === 3,
    aaravErr ? aaravErr.message : `rows=${aaravs?.length}`)
} catch (err) {
  report('phase6 duplicate-ux flow', false, err.message)
}

report('no uncaught page errors during flow', !consoleIssues.some((c) => c.startsWith('[pageerror]')),
  consoleIssues.filter((c) => c.startsWith('[pageerror]')).slice(0, 3).join(' ; ') || 'clean')

await browser.close()

const failed = results.filter((r) => !r).length
console.log(`\nSUMMARY | ${results.length - failed}/${results.length} duplicate-UX checks passed`)

console.log('\nCLEANUP REQUIRED (run in SQL Editor):')
console.log(`  delete from public.candidates`)
console.log(`  where full_name = 'DUP-CHECK' and email = '${TEST_EMAIL}';`)
process.exit(failed ? 1 : 0)
