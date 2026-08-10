import puppeteer from 'puppeteer-core'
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

const BASE_URL = (process.env.JOURNEY_BASE_URL || 'http://localhost:5173').replace(/\/$/, '')
const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPassword = process.env.VERIFY_ADMIN_PASSWORD
const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const stamp = Date.now().toString().slice(-8)
const TEST_NAME = `VERIFY-Journey ${stamp}`
const TEST_EMAIL = `journey${stamp}@nexrisetalent.com`

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
})
const page = await browser.newPage()

const consoleIssues = []
page.on('console', (msg) => {
  if (msg.type() === 'error' || msg.type() === 'warning') {
    consoleIssues.push(`[console.${msg.type()}] ${msg.text()}`)
  }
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
      const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set
      setter.call(el, v)
      el.dispatchEvent(new Event('input', { bubbles: true }))
      el.dispatchEvent(new Event('change', { bubbles: true }))
    },
    [sel, value],
  )
}

const waitText = (text, timeout = 15000) =>
  page.waitForFunction((t) => document.body.innerText.toLowerCase().includes(t.toLowerCase()), { timeout }, text)

try {
  // ---- STEP 1: REGISTER ----
  await page.goto(`${BASE_URL}/#/journey`, { waitUntil: 'networkidle2', timeout: 25000 })
  await page.waitForSelector('#j-name', { timeout: 15000 })
  report('journey page renders (register step)', true)

  await setInput('#j-name', TEST_NAME)
  await setInput('#j-email', TEST_EMAIL)
  await clickButton('Register & Continue')
  await waitText('Registration successful', 20000)
  await waitText('Upload your resume', 10000)
  report('register step saves candidate and advances', true)

  // ---- STEP 2: RESUME ----
  const resumePath = path.join(process.env.TEMP || 'C:\\Users\\LENOVO\\AppData\\Local\\Temp', 'opencode', 'journey-resume.txt')
  fs.writeFileSync(resumePath, 'NexRise journey verification resume.\nAarav Sharma, B.Tech, React + SQL skills.')
  const input = await page.$('#j-resume')
  await input.uploadFile(resumePath)
  await clickButton('Upload Resume')
  await waitText('Resume uploaded successfully', 20000)
  await clickButton('Continue')
  await waitText('Analyze My Career', 10000)
  report('resume uploads to Supabase Storage + row saved', true)

  // ---- STEP 3: ASSESSMENT ----
  await clickButton('Analyze My Career')
  await waitText('Assessment complete', 15000)
  await clickButton('View Assessment Result')
  await waitText('Recommended Career', 10000)
  report('assessment runs and result renders', true)

  // ---- STEP 4: RESULT -> STEP 5 TWIN ----
  await clickButton('Build My Digital Twin')
  await waitText('AI Career Digital Twin', 10000)
  report('digital twin step renders', true)

  // ---- STEP 6: STATIC AI INTERVIEWER (5 questions) ----
  await clickButton('Start AI Interview')
  await waitText('Question 1 / 5', 10000)
  for (let q = 0; q < 5; q++) {
    await page.type('textarea', `My full answer for interview question number ${q + 1}. This is a reasonably detailed reply about my skills, goals and motivation.`)
    await clickButton('Submit Answer')
    await waitText('AI Feedback', 10000)
    if (q < 4) {
      await clickButton('Next question')
      await waitText(`Question ${q + 2} / 5`, 10000)
    }
  }
  await waitText('Interview complete', 10000)
  report('static AI interviewer completes all 5 questions', true)

  // ---- STEP 7: TRAINING & PLACEMENT ----
  await clickButton('Training & Placement')
  await waitText('Placement Journey', 10000)
  await clickButton('Complete My Journey')
  await waitText('Your journey is complete!', 20000)
  report('placement profile saves and completion card shows', true)

  // ---- DB PERSISTENCE (queried as admin — anon SELECT is blocked by design) ----
  const adminClient = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { error: signInErr } = await adminClient.auth.signInWithPassword({
    email: adminEmail,
    password: adminPassword,
  })
  if (signInErr) throw new Error(`admin sign-in for persistence check failed: ${signInErr.message}`)

  const [cand, resumeRows, assessRows, placeRows] = await Promise.all([
    adminClient.from('candidates').select('*').eq('email', TEST_EMAIL).single(),
    adminClient.from('candidate_resumes').select('*').eq('candidate_name', TEST_NAME),
    adminClient.from('career_assessments').select('*').eq('candidate_name', TEST_NAME),
    adminClient.from('placements').select('*').eq('candidate_name', TEST_NAME),
  ])
  report('candidate row persisted', !cand.error && !!cand.data, cand.data?.full_name)
  report('resume row persisted', !resumeRows.error && resumeRows.data?.length === 1,
    resumeRows.data?.[0] ? `${resumeRows.data[0].original_name} @ ${resumeRows.data[0].file_path}` : resumeRows.error?.message)
  report('assessment row persisted', !assessRows.error && assessRows.data?.length === 1,
    assessRows.data?.[0] ? `score=${assessRows.data[0].readiness_score}% role=${assessRows.data[0].recommended_career}` : assessRows.error?.message)
  report('placement row persisted', !placeRows.error && placeRows.data?.length === 1,
    placeRows.data?.[0] ? `${placeRows.data[0].status} / ${placeRows.data[0].stage}` : placeRows.error?.message)

  if (resumeRows.data?.[0] && resumeRows.data[0].candidate_id !== cand.data?.id) {
    report('resume linked to candidate_id', false, 'candidate_id mismatch')
  } else {
    report('resume linked to candidate_id', true)
  }

  // ---- ADMIN DASHBOARD JOURNEY TAB ----
  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('#admin-email', { timeout: 15000 })
  await page.type('#admin-email', adminEmail)
  await page.type('#admin-pass', adminPassword)
  await page.click('button[type="submit"]')
  await waitText('Total Candidates', 20000)
  await clickButton('Journey')
  await waitText('Resume Uploads', 10000)
  const journeyHasResume = await page.evaluate(
    (n) => document.body.innerText.toLowerCase().includes(n.toLowerCase()),
    TEST_NAME,
  )
  report('admin Journey tab shows resume upload', journeyHasResume, 'VERIFY-Journey name visible')
  const journeyHasPlacement = await page.evaluate(() => document.body.innerText.includes('Placement Pipeline'))
  report('admin Journey tab shows placement pipeline', journeyHasPlacement)
} catch (err) {
  report('journey flow', false, err.message)
}

report('no console errors/warnings', consoleIssues.length === 0, consoleIssues.length ? consoleIssues.slice(0, 5).join(' ; ') : 'clean')

await browser.close()

const failed = results.filter((r) => !r).length
console.log(`SUMMARY | ${results.length - failed}/${results.length} journey checks passed`)
process.exit(failed ? 1 : 0)
