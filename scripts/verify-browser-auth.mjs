import puppeteer from 'puppeteer-core'

// Phase 1 browser checks: /admin protection, admin login, dashboard shows REAL
// data, session persists after refresh, logout returns to login screen.
// Requires dev server on http://localhost:5173.

const BASE_URL = (process.env.JOURNEY_BASE_URL || 'http://localhost:5173').replace(/\/$/, '')
const email = process.env.VERIFY_ADMIN_EMAIL
const password = process.env.VERIFY_ADMIN_PASSWORD
const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
})
const page = await browser.newPage()

const consoleIssues = []
page.on('console', (m) => { if (m.type() === 'error') consoleIssues.push(m.text()) })
page.on('pageerror', (e) => consoleIssues.push(e.message))
page.on('response', (r) => { if (r.status() >= 400) consoleIssues.push(`${r.status()} ${r.url()}`) })

const statValue = (label) =>
  page.evaluate((lbl) => {
    const ps = [...document.querySelectorAll('p')]
    const el = ps.find((p) => p.textContent.trim() === lbl)
    return el && el.previousElementSibling ? el.previousElementSibling.textContent.trim() : null
  }, label)

try {
  // 1. /admin while logged out -> login screen (protected)
  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('#admin-email', { timeout: 10000 })
  const loginVisible = await page.evaluate(() => !!document.getElementById('admin-email'))
  report('/admin protected when logged out (login screen shown)', loginVisible)

  // 2. Login
  await page.type('#admin-email', email)
  await page.type('#admin-pass', password)
  await page.click('button[type="submit"]')
  await page.waitForFunction(() => document.body.textContent.includes('Total Candidates'), { timeout: 25000 })

  // 3. Dashboard shows real data (wait for a non-zero candidates count)
  await page.waitForFunction(
    () => {
      const ps = [...document.querySelectorAll('p')]
      const el = ps.find((p) => p.textContent.trim() === 'Total Candidates')
      const v = el && el.previousElementSibling ? el.previousElementSibling.textContent.trim() : '0'
      return v !== '0'
    },
    { timeout: 20000 },
  ).catch(() => {})
  const cands = await statValue('Total Candidates')
  const enquiries = await statValue('Contact Enquiries')
  const assessments = await statValue('Career Assessments')
  report('admin dashboard loads after login', true, `candidates=${cands}, enquiries=${enquiries}, assessments=${assessments}`)
  report('dashboard shows real candidate data', Number(cands) > 0, `candidates stat = ${cands}`)

  // 4. Session persists after refresh
  await page.reload({ waitUntil: 'networkidle2' })
  await page.waitForFunction(() => document.body.textContent.includes('Total Candidates'), { timeout: 25000 })
  const stillDashboard = await page.evaluate(() => !document.getElementById('admin-email') && document.body.textContent.includes('Total Candidates'))
  report('session persists after refresh (stays on dashboard)', stillDashboard)

  // 5. Logout works
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => /sign\s?out|log\s?out/i.test(b.textContent))
    if (!btn) throw new Error('logout button not found')
    btn.click()
  })
  await page.waitForSelector('#admin-email', { timeout: 15000 })
  const backToLogin = await page.evaluate(() => !!document.getElementById('admin-email'))
  report('logout returns to login screen', backToLogin)

  // 6. After logout, dashboard data is gone from DOM
  const dataGone = await page.evaluate(() => !document.body.textContent.includes('Total Candidates'))
  report('dashboard data cleared after logout', dataGone)
} catch (err) {
  report('browser auth flow', false, err.message)
}

report('no console errors / failed requests', consoleIssues.length === 0, consoleIssues.slice(0, 6).join(' ; ') || 'clean')
await browser.close()

const failed = results.filter((r) => !r).length
console.log(`\nSUMMARY | ${results.length - failed}/${results.length} browser auth checks passed`)
process.exit(failed ? 1 : 0)
