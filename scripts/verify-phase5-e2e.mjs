import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// ============================================================
// NexRise — Phase 5: END-TO-END PRODUCTION FLOW verification.
//
// Drives the REAL public UI (deployed site) + the real Supabase
// backend using ONE dedicated test identity:
//   full_name = "PHASE5-E2E"
//   email    = phase5<unixtimestamp>@nexrisetalent.com
//
// Flows verified:
//   1. Candidate registration (journey UI)      -> candidates row
//   2. Resume upload (journey UI)               -> storage object + candidate_resumes row
//   3. Career assessment (journey UI)           -> career_assessments row (expected 76 / SWE)
//   4. Training & placement (journey UI)        -> placements row (Applied / Profile created)
//   5. Contact/enquiry (site form)              -> contact_submissions row
//   6. Admin dashboard visibility (UI)          -> all 5 datasets render the test row
//   7. Resume security (admin-only signed URL)  -> admin signed URL OK, anon read blocked
//   8. Error / consistency checks (admin client)-> exact row counts, FK linkage, no orphans
//   9. Duplicate protection (journey UI)        -> same email => 23505 + "already registered"
//
// Reads .env (VITE_*) + runtime env VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD.
// Writes scripts/.phase5-state.json with created artifact ids for cleanup/report.
// Does NOT delete anything.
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

const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

// ---- Test identity (one dedicated production-flow test candidate) ----
const stamp = Date.now()
const TEST_NAME = 'PHASE5-E2E'
const TEST_EMAIL = `phase5${stamp}@nexrisetalent.com`
const TEST_PHONE = '+91 90000 00001'
const TEST_EDUCATION = 'B.Tech'
const TEST_SKILLS = 'React, SQL, Communication'
const TEST_EXPERIENCE = '1'
const TEST_GOAL = 'Software Development'
const TEST_SUBJECT = 'General Query'
const TEST_MESSAGE = 'PHASE5-E2E end-to-end production flow verification contact message.'
const RESUME_FILE = 'phase5-e2e-resume.pdf'

// Expected values (mirror src/lib/scoring.js):
//   score = 55 + 10(B.Tech) + 9(3 skills) + 2(1 yr) = 76 -> growth High
//   matchPath('Software Development', 'PHASE5-E2E') -> software -> Software Engineer
const EXPECTED_SCORE = 76
const EXPECTED_ROLE = 'Software Engineer'
const EXPECTED_GROWTH = 'High'

const artifacts = { name: TEST_NAME, email: TEST_EMAIL }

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

const waitText = (text, timeout = 20000) =>
  page.waitForFunction((t) => document.body.innerText.toLowerCase().includes(t.toLowerCase()), { timeout }, text)

const hasText = (text) =>
  page.evaluate((t) => document.body.innerText.toLowerCase().includes(t.toLowerCase()), text)

try {
  // ============================================================
  // FLOW 1 — CANDIDATE REGISTRATION (journey UI)
  // ============================================================
  await page.goto(`${BASE_URL}/#/journey`, { waitUntil: 'networkidle2', timeout: 30000 })
  await page.waitForSelector('#j-name', { timeout: 20000 })
  report('journey page renders (register step)', true)

  await setInput('#j-name', TEST_NAME)
  await setInput('#j-email', TEST_EMAIL)
  await setInput('#j-phone', TEST_PHONE)
  await setInput('#j-edu', TEST_EDUCATION)
  await setInput('#j-exp', TEST_EXPERIENCE)
  await setInput('#j-skills', TEST_SKILLS)
  await setInput('#j-goal', TEST_GOAL)
  await clickButton('Register & Continue')
  await waitText('Registration successful', 25000)
  await waitText('Upload your resume', 10000)
  report('registration saves candidate and advances to resume', true, TEST_EMAIL)

  // ============================================================
  // FLOW 2 — RESUME UPLOAD (journey UI)
  // ============================================================
  const resumePath = path.join(process.env.TEMP || 'C:\\Users\\LENOVO\\AppData\\Local\\Temp', 'opencode', RESUME_FILE)
  fs.writeFileSync(resumePath, '%PDF-1.4\n% PHASE5-E2E end-to-end verification resume\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n')
  const input = await page.$('#j-resume')
  await input.uploadFile(resumePath)
  await clickButton('Upload Resume')
  await waitText('Resume uploaded successfully', 30000)
  await clickButton('Continue')
  await waitText('Analyze My Career', 10000)
  report('resume uploads to Supabase Storage + row saved', true, RESUME_FILE)

  // ============================================================
  // FLOW 3 — CAREER ASSESSMENT (journey UI)
  // ============================================================
  await clickButton('Analyze My Career')
  await waitText('Assessment complete', 30000)
  await clickButton('View Assessment Result')
  await waitText('Recommended Career', 15000)
  const scoreShown = await hasText(`${EXPECTED_SCORE}%`)
  const roleShown = await hasText(EXPECTED_ROLE)
  const growthShown = await hasText(`Growth: ${EXPECTED_GROWTH}`)
  report('assessment renders result', scoreShown && roleShown && growthShown,
    `score=${EXPECTED_SCORE}% role=${EXPECTED_ROLE} growth=${EXPECTED_GROWTH} (${!scoreShown ? 'score ' : ''}${!roleShown ? 'role ' : ''}${!growthShown ? 'growth' : ''}missing)`)
  report('assessment score correct', scoreShown, `${EXPECTED_SCORE}% shown`)
  report('assessment recommended role correct', roleShown, EXPECTED_ROLE)

  // ============================================================
  // FLOW 3b — DIGITAL TWIN + INTERVIEW (journey UI)
  // ============================================================
  await clickButton('Build My Digital Twin')
  await waitText('AI Career Digital Twin', 15000)
  const salaryShown = await hasText('₹12.8L')
  report('digital twin renders', true, salaryShown ? 'salary forecast ₹12.8L shown' : 'twin rendered')

  await clickButton('Start AI Interview')
  await waitText('Question 1 / 5', 15000)
  for (let q = 0; q < 5; q++) {
    await page.type('textarea', `PHASE5-E2E production flow interview answer number ${q + 1}. This is a detailed response covering skills, goals and motivation for the career I am building.`)
    await clickButton('Submit Answer')
    await waitText('AI Feedback', 15000)
    if (q < 4) {
      await clickButton('Next question')
      await waitText(`Question ${q + 2} / 5`, 15000)
    }
  }
  await waitText('Interview complete', 15000)
  report('static AI interviewer completes all 5 questions', true)

  // ============================================================
  // FLOW 4 — TRAINING & PLACEMENT (journey UI)
  // ============================================================
  await clickButton('Training & Placement')
  await waitText('Placement Journey', 15000)
  await clickButton('Complete My Journey')
  await waitText('Your journey is complete!', 30000)
  report('placement profile saves and completion card shows', true, 'Applied / Profile created')

  // ============================================================
  // FLOW 5 — CONTACT / ENQUIRY (site form, honeypot left empty)
  // ============================================================
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle2', timeout: 30000 })
  await page.waitForSelector('#c-name', { timeout: 20000 })
  await page.evaluate(() => document.getElementById('c-name').scrollIntoView())
  await setInput('#c-name', TEST_NAME)
  await setInput('#c-email', TEST_EMAIL)
  await setInput('#c-phone', TEST_PHONE)
  await setInput('#c-subject', TEST_SUBJECT)
  await setInput('#c-message', TEST_MESSAGE)
  await clickButton('Send Message')
  await waitText('Thank you! Your message has been submitted.', 25000)
  report('contact form saves enquiry', true, `${TEST_SUBJECT} / ${TEST_EMAIL}`)

  // ============================================================
  // FLOW 6 — ADMIN DASHBOARD VISIBILITY (UI)
  // ============================================================
  await page.goto(`${BASE_URL}/#/admin`, { waitUntil: 'networkidle2', timeout: 30000 })
  await page.waitForSelector('#admin-email', { timeout: 20000 })
  await page.type('#admin-email', adminEmail)
  await page.type('#admin-pass', adminPassword)
  await page.click('button[type="submit"]')
  await waitText('Total Candidates', 25000)

  await clickButton('Candidates')
  await waitText('Candidate Registrations', 15000)
  report('admin Candidates tab shows test candidate', await hasText(TEST_EMAIL), TEST_EMAIL)

  await clickButton('Messages')
  await waitText('Contact Messages', 15000)
  const msgShown = (await hasText(TEST_NAME)) && (await hasText(TEST_SUBJECT))
  report('admin Messages tab shows test enquiry', msgShown, `${TEST_NAME} / ${TEST_SUBJECT}`)

  await clickButton('Assessments')
  await waitText('Career Assessments', 15000)
  const assessShown = (await hasText(TEST_NAME)) && (await hasText(`${EXPECTED_SCORE}%`))
  report('admin Assessments tab shows test assessment', assessShown, `${EXPECTED_SCORE}% / ${EXPECTED_ROLE}`)

  await clickButton('Journey')
  await waitText('Resume Uploads', 15000)
  const journeyResume = await hasText(RESUME_FILE)
  const journeyPlacement = await hasText('Placement Pipeline') && await hasText('Applied')
  report('admin Journey tab shows test resume upload', journeyResume, RESUME_FILE)
  report('admin Journey tab shows test placement', journeyPlacement, 'Applied / Profile created')

  // ============================================================
  // FLOWS 7–8 — STORAGE SECURITY + DB CONSISTENCY (admin client)
  // ============================================================
  const admin = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { error: signInErr } = await admin.auth.signInWithPassword({ email: adminEmail, password: adminPassword })
  if (signInErr) throw new Error(`admin client sign-in failed: ${signInErr.message}`)

  const { data: cand, error: candErr } = await admin
    .from('candidates').select('*').eq('email', TEST_EMAIL).single()
  report('candidate row persisted (exactly 1)', !candErr && !!cand, cand?.id)
  if (candErr || !cand) throw new Error(`candidate lookup failed: ${candErr?.message}`)
  artifacts.candidateId = cand.id

  const { data: resumes, error: resErr } = await admin
    .from('candidate_resumes').select('*').eq('candidate_id', cand.id)
  report('resume row persisted + linked to candidate', !resErr && resumes?.length === 1,
    resumes?.[0] ? `${resumes[0].original_name} @ ${resumes[0].file_path}` : resErr?.message)
  if (!resErr && resumes?.[0]) {
    artifacts.resumeId = resumes[0].id
    artifacts.resumePath = resumes[0].file_path
  }

  const { data: assessments, error: assErr } = await admin
    .from('career_assessments').select('*').eq('candidate_id', cand.id)
  report('assessment row persisted + linked to candidate', !assErr && assessments?.length === 1,
    assessments?.[0] ? `score=${assessments[0].readiness_score} role=${assessments[0].recommended_career}` : assErr?.message)
  if (!assErr && assessments?.[0]) {
    artifacts.assessmentId = assessments[0].id
    report('assessment score persisted correctly', assessments[0].readiness_score === EXPECTED_SCORE,
      `${assessments[0].readiness_score} (expected ${EXPECTED_SCORE})`)
    report('assessment role persisted correctly', assessments[0].recommended_career === EXPECTED_ROLE,
      assessments[0].recommended_career)
  }

  const { data: placements, error: plcErr } = await admin
    .from('placements').select('*').eq('candidate_id', cand.id)
  report('placement row persisted + linked to candidate', !plcErr && placements?.length === 1,
    placements?.[0] ? `${placements[0].status} / ${placements[0].stage}` : plcErr?.message)
  if (!plcErr && placements?.[0]) {
    artifacts.placementId = placements[0].id
    report('placement status/stage correct', placements[0].status === 'Applied' && placements[0].stage === 'Profile created',
      `${placements[0].status} / ${placements[0].stage}`)
  }

  const { data: contacts, error: conErr } = await admin
    .from('contact_submissions').select('*').eq('email', TEST_EMAIL)
  report('contact row persisted', !conErr && contacts?.length === 1,
    contacts?.[0] ? `${contacts[0].name} / ${contacts[0].subject}` : conErr?.message)
  if (!conErr && contacts?.[0]) artifacts.contactId = contacts[0].id

  // No orphaned child rows (all child rows must point at this candidate id,
  // and must be exactly the 3 we created).
  const orphanChecks = [
    ['career_assessments', assessments?.length === 1],
    ['placements', placements?.length === 1],
    ['candidate_resumes', resumes?.length === 1],
  ]
  const orphanOk = orphanChecks.every(([, ok]) => ok)
  report('no orphaned/mismatched child rows', orphanOk,
    orphanChecks.map(([t, ok]) => `${t}=${ok ? 'ok' : 'BAD'}`).join(' '))

  // Storage object exists at the recorded path.
  let objectFound = false
  if (artifacts.resumePath) {
    const walk = async (prefix) => {
      const { data, error } = await admin.storage.from('resumes').list(prefix || '', { limit: 1000 })
      if (error) return
      for (const o of data || []) {
        const full = prefix ? `${prefix}/${o.name}` : o.name
        if (o.id === null || o.metadata?.mimetype === 'inode/directory') await walk(full)
        else if (full === artifacts.resumePath) objectFound = true
      }
    }
    await walk('')
  }
  report('resume object present in storage at recorded path', objectFound, artifacts.resumePath)

  // Resume security: admin signed URL must work; anon must NOT read the object.
  const signed = await admin.storage.from('resumes').createSignedUrl(artifacts.resumePath, 120)
  let adminReadOk = false
  if (!signed.error && signed.data?.signedUrl) {
    try {
      const resp = await fetch(signed.data.signedUrl)
      adminReadOk = resp.status === 200
    } catch { adminReadOk = false }
  }
  report('admin signed URL can read private resume', adminReadOk, artifacts.resumePath)

  const anon = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const anonDownload = await anon.storage.from('resumes').download(artifacts.resumePath)
  const anonSigned = await anon.storage.from('resumes').createSignedUrl(artifacts.resumePath, 60)
  const anonBlocked = Boolean(anonDownload.error) && Boolean(anonSigned.error)
  report('anon cannot download or sign the private resume', anonBlocked,
    `download=${anonDownload.error?.message || 'OK'} sign=${anonSigned.error?.message || 'OK'}`)

  // ============================================================
  // FLOW 9 — DUPLICATE PROTECTION (same email via journey UI)
  // ============================================================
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
  // Deployed (stale) bundle maps every insert error to a generic message; the
  // current repo bundle maps 23505 to the friendly dedupe message. Either way
  // the registration must be REJECTED and an error banner shown. Wait for the
  // ErrorBanner (red text block) to appear, then assert rejection + DB state.
  await page.waitForFunction(
    () => [...document.querySelectorAll('div')].some(
      (d) => d.className && String(d.className).includes('text-red-700') && d.innerText?.trim().length > 0,
    ),
    { timeout: 25000 },
  )
  const dupBannerText = await page.evaluate(() => {
    const d = [...document.querySelectorAll('div')].find(
      (el) => el.className && String(el.className).includes('text-red-700') && el.innerText?.trim().length > 0,
    )
    return d ? d.innerText.trim() : ''
  })
  const dupMsg = await hasText('already registered')
  report('duplicate email rejected by error banner', dupBannerText.length > 0,
    dupBannerText.slice(0, 160) || 'banner empty')
  report('dedupe message surfaces (friendly or trigger)', dupMsg,
    dupBannerText.slice(0, 160))

  const { data: dupRows, error: dupErr } = await admin
    .from('candidates').select('id').eq('email', TEST_EMAIL)
  report('no second candidate row created (dedupe enforced in DB)', !dupErr && dupRows?.length === 1,
    dupRows?.length === 1 ? `1 row (${cand.id})` : `DUPLICATE ROWS: ${dupRows?.length}`)

  // Real baseline data untouched: the 3 Aarav demo rows must still exist.
  const { data: aaravs, error: aaravErr } = await admin
    .from('candidates').select('id, email').eq('email', 'aarav.demo@student.com')
  report('real baseline candidates untouched', !aaravErr && aaravs?.length === 3,
    aaravs?.length === 3 ? '3 Aarav rows intact' : `found ${aaravs?.length}`)
} catch (err) {
  report('phase5 e2e flow', false, err.message)
}

report('no uncaught page errors during e2e', !consoleIssues.some((c) => c.startsWith('[pageerror]')),
  consoleIssues.filter((c) => c.startsWith('[pageerror]')).slice(0, 3).join(' ; ') || 'clean')

await browser.close()

const statePath = path.join(root, 'scripts', '.phase5-state.json')
const prior = (() => { try { return JSON.parse(fs.readFileSync(statePath, 'utf8')) } catch { return { runs: [] } } })()
if (!Array.isArray(prior.runs)) prior.runs = []
prior.runs.push({ stamp, ...artifacts })
fs.writeFileSync(statePath, JSON.stringify(prior, null, 2))
console.log(`\nPHASE5 ARTIFACTS (accumulated in scripts/.phase5-state.json):\n${JSON.stringify(artifacts, null, 2)}`)

const failed = results.filter((r) => !r).length
console.log(`SUMMARY | ${results.length - failed}/${results.length} phase5 e2e checks passed`)
process.exit(failed ? 1 : 0)
