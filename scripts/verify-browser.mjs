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

const email = process.env.VERIFY_ADMIN_EMAIL
const password = process.env.VERIFY_ADMIN_PASSWORD
const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})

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

try {
  // 1. Open admin, check login screen appears
  await page.goto('http://localhost:5173/admin', { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('#admin-email', { timeout: 10000 })
  report('admin login screen renders', true)

  // 2. Log in
  await page.type('#admin-email', email)
  await page.type('#admin-pass', password)
  await page.click('button[type="submit"]')
  await page.waitForFunction(
    () => document.body.textContent.includes('Total Candidates'),
    { timeout: 20000 },
  )
  report('browser login via Supabase Auth', true)

  // 3. Stat cards visible
  const statValue = (label) =>
    page.evaluate((lbl) => {
      const ps = [...document.querySelectorAll('p')]
      const labelEl = ps.find((p) => p.textContent.trim() === lbl)
      if (!labelEl) return null
      const valueEl = labelEl.previousElementSibling
      return valueEl ? valueEl.textContent.trim() : null
    }, label)

  const candBefore = Number(await statValue('Total Candidates'))
  report('candidates stat rendered', Number.isFinite(candBefore), `value=${candBefore}`)
  report('enquiries stat rendered', Number.isFinite(Number(await statValue('Contact Enquiries'))))
  report('assessments stat rendered', Number.isFinite(Number(await statValue('Career Assessments'))))

  // 4. Switch to Candidates tab and verify a VERIFY row is listed
  const tabs = await page.$$('button')
  for (const t of tabs) {
    const txt = await t.evaluate((el) => el.textContent.trim())
    if (txt === 'Candidates') {
      await t.click()
      break
    }
  }
  await page.waitForFunction(
    () => document.body.innerText.includes('VERIFY-Candidate'),
    { timeout: 10000 },
  )
  report('candidate rows visible in dashboard', true, 'VERIFY-Candidate found')

  // 5. Realtime: watch candidates stat, insert a row from outside, expect count to rise without reload
  const before = Number(await statValue('Total Candidates'))
  const stamp = Date.now().toString().slice(-8)
  await client.from('candidates').insert({
    full_name: 'VERIFY-BrowserRealtime',
    email: `brt${stamp}@nexrisetalent.com`,
  })
  await new Promise((r) => setTimeout(r, 10000))
  const after = Number(await statValue('Total Candidates'))
  report('realtime live update in dashboard', after === before + 1, `before=${before}, after=${after}`)
} catch (err) {
  report('browser flow', false, err.message)
}

report('no console errors/warnings', consoleIssues.length === 0, consoleIssues.length ? consoleIssues.slice(0, 5).join(' ; ') : 'clean')

await browser.close()

const failed = results.filter((r) => !r).length
console.log(`SUMMARY | ${results.length - failed}/${results.length} browser checks passed`)
process.exit(failed ? 1 : 0)
