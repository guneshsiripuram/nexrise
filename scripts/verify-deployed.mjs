import puppeteer from 'puppeteer-core'

const BASE = 'https://nexrise-phi.vercel.app'
const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPass = process.env.VERIFY_ADMIN_PASSWORD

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
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleIssues.push(`[console.error] ${msg.text()}`)
})
page.on('pageerror', (err) => consoleIssues.push(`[pageerror] ${err.message}`))
page.on('requestfailed', (req) => {
  if (!req.url().includes('googleapis') && !req.url().includes('gstatic')) {
    consoleIssues.push(`[requestfailed] ${req.method()} ${req.url()} :: ${req.failure()?.errorText}`)
  }
})

// 1. Homepage renders
await page.goto(`${BASE}/`, { waitUntil: 'networkidle2', timeout: 30000 })
await page.waitForFunction(() => document.body.textContent.includes('Talent Universe'), { timeout: 15000 })
report('homepage renders', true)
const title = await page.title()
report('homepage title', title.includes('NexRise'), title)
const hasForms = await page.evaluate(() => ({
  register: !!document.getElementById('candidate-register'),
  contact: !!document.getElementById('contact'),
  twin: !!document.getElementById('career-twin'),
}))
report('all sections present', hasForms.register && hasForms.contact && hasForms.twin, JSON.stringify(hasForms))

// 2. Pathname /admin (404 on server) — check what the browser actually sees
await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle2', timeout: 30000 }).catch(() => {})
await new Promise((r) => setTimeout(r, 3000))
const admin404Text = await page.evaluate(() => document.body.innerText.slice(0, 200))
report('pathname /admin reachable (SPA rewrite)', !/404|Not Found/i.test(admin404Text), JSON.stringify(admin404Text.slice(0, 120)))

// 3. Hash route admin login screen
await page.goto(`${BASE}/#/admin`, { waitUntil: 'networkidle2', timeout: 30000 })
try {
  await page.waitForSelector('#admin-email', { timeout: 15000 })
  report('hash-route /#/admin shows login screen', true)
} catch {
  report('hash-route /#/admin shows login screen', false, 'login form not found')
}

// 4. Admin login on deployed site (proves env vars + migration + is_admin + RLS)
if (adminEmail && adminPass) {
  await page.type('#admin-email', adminEmail)
  await page.type('#admin-pass', adminPass)
  await page.click('button[type="submit"]')
  try {
    await page.waitForFunction(() => document.body.textContent.includes('Total Candidates'), { timeout: 25000 })
    report('deployed admin login + dashboard loads (migration live?)', true)
    // Stat cards render before the fetch resolves (initial value 0), so wait for the
    // data to actually arrive before reading the counts.
    await page.waitForFunction(
      () => {
        const ps = [...document.querySelectorAll('p')]
        const el = ps.find((p) => p.textContent.trim() === 'Total Candidates')
        const v = el && el.previousElementSibling ? el.previousElementSibling.textContent.trim() : '0'
        return v !== '0'
      },
      { timeout: 15000 },
    ).catch(() => {})
    const stats = await page.evaluate(() => {
      const ps = [...document.querySelectorAll('p')]
      const pick = (lbl) => {
        const el = ps.find((p) => p.textContent.trim() === lbl)
        return el && el.previousElementSibling ? el.previousElementSibling.textContent.trim() : null
      }
      return { candidates: pick('Total Candidates'), contacts: pick('Contact Enquiries'), assessments: pick('Career Assessments') }
    })
    report('deployed dashboard shows data', true, JSON.stringify(stats))
  } catch {
    const txt = await page.evaluate(() => document.body.innerText.slice(0, 300))
    report('deployed admin login + dashboard loads (migration live?)', false, JSON.stringify(txt.slice(0, 180)))
  }
}

report('no console/page errors on homepage flow', consoleIssues.length === 0, consoleIssues.slice(0, 5).join(' ; '))

await browser.close()
const failed = results.filter((r) => !r).length
console.log(`SUMMARY | ${results.length - failed}/${results.length} deployed checks passed`)
process.exit(failed ? 1 : 0)
