import puppeteer from 'puppeteer-core'

// NexRise regression audit — routing, CTA links, refresh/direct navigation,
// hash anchors, mobile responsiveness, Digital Twin + AI Interview presence.
// No DB writes. Requires dev server on http://localhost:5173.

const BASE_URL = (process.env.JOURNEY_BASE_URL || 'http://localhost:5173').replace(/\/$/, '')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
})
const page = await browser.newPage()

const consoleIssues = []
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleIssues.push(`[console.error] ${msg.text()}`)
})
page.on('pageerror', (err) => consoleIssues.push(`[pageerror] ${err.message}`))
const failedRequests = []
page.on('requestfailed', (req) => failedRequests.push(`${req.method()} ${req.url()} :: ${req.failure()?.errorText}`))
page.on('response', (resp) => {
  if (resp.status() >= 400) failedRequests.push(`${resp.status()} ${resp.url()}`)
})

const waitText = (text, timeout = 10000) =>
  page.waitForFunction(
    (t) => document.body.textContent.includes(t),
    { timeout },
    text,
  )

const waitH1 = (text, timeout = 10000) =>
  page.waitForFunction(
    (t) => document.querySelector('h1')?.textContent?.includes(t),
    { timeout },
    text,
  )

const noHorizOverflow = () =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)

const clickByText = (text) =>
  page.evaluate((t) => {
    const a = [...document.querySelectorAll('a,button')].find((el) => el.textContent.trim() === t)
    if (!a) throw new Error(`link/button not found: ${t}`)
    a.click()
  }, text)

try {
  // ================= 1. LANDING + HASH ANCHORS =================
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2', timeout: 25000 })
  await page.waitForSelector('section#home', { timeout: 15000 })

  const anchorTargets = await page.evaluate(() => {
    const ids = new Set([...document.querySelectorAll('[id]')].map((el) => el.id))
    const anchors = [...document.querySelectorAll('a[href^="#"]:not([href^="#/"])')].map((a) => a.getAttribute('href'))
    const missing = [...new Set(anchors)].filter((h) => {
      const id = h.replace(/^#\/?/, '')
      return id && !id.includes('/') && !ids.has(id)
    })
    return { count: anchors.length, missing }
  })
  report(
    'all in-page hash anchors target existing section ids',
    anchorTargets.missing.length === 0,
    `${anchorTargets.count} anchors, missing=${anchorTargets.missing.join(',') || 'none'}`,
  )

  const sectionIds = ['home', 'universe', 'candidates', 'employers', 'membership', 'about', 'contact', 'career-twin', 'ai-solutions', 'candidate-register']
  const present = await page.evaluate((ids) => ids.map((id) => ({ id, ok: !!document.getElementById(id) })), sectionIds)
  report(
    'all landing sections present',
    present.every((p) => p.ok),
    present.filter((p) => !p.ok).map((p) => p.id).join(',') || 'all 10',
  )

  // ================= 2. TAB SWITCHING VIA HASH =================
  await page.evaluate(() => { window.location.hash = '#employers' })
  await page.waitForFunction(() => document.body.textContent.includes('Your AI Hiring Partner'), { timeout: 10000 })
  report('hash #employers switches services tab to employer', true)

  await page.evaluate(() => { window.location.hash = '#candidates' })
  await page.waitForFunction(() => document.body.textContent.includes('Your AI Career Partner'), { timeout: 10000 })
  report('hash #candidates switches services tab back to candidate', true)

  // ================= 3. NAVBAR / CTA LINKS =================
  await page.evaluate(() => { window.location.hash = '#home' })
  await page.waitForFunction(() => window.location.hash === '#home', { timeout: 5000 })
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find((el) => el.textContent.includes('AI Solutions') && el.getAttribute('href') === '#/ai')
    a.click()
  })
  await page.waitForFunction(() => window.location.hash === '#/ai' && document.body.textContent.includes('One AI ecosystem'), { timeout: 10000 })
  report('navbar AI Solutions link opens hub', true)

  // Hub CTA -> journey
  await clickByText('Start Student Journey')
  await page.waitForSelector('#j-name', { timeout: 10000 })
  report('hub CTA Start Student Journey -> journey register', true)

  // Journey "Back to site" -> landing
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find((el) => el.textContent.includes('Back to site'))
    a.click()
  })
  await page.waitForSelector('section#home', { timeout: 15000 })
  report('journey Back to site returns to landing', true)

  // Hero CTA -> journey
  await page.goto(`${BASE_URL}/#home`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('section#home', { timeout: 10000 })
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find((el) => el.getAttribute('href') === '#/journey')
    a.click()
  })
  await page.waitForSelector('#j-name', { timeout: 10000 })
  report('hero CTA (Join NexRise) opens journey', true)

  // Navbar Login -> /admin
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('section#home', { timeout: 10000 })
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find((el) => el.getAttribute('href') === '/admin')
    if (!a) throw new Error('navbar login link not found')
    a.click()
  })
  await page.waitForSelector('#admin-email', { timeout: 10000 })
  report('navbar Login opens /admin login screen', true)

  // Footer Admin Dashboard (from landing)
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('footer', { timeout: 10000 })
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('footer a')].find((el) => el.getAttribute('href') === '/admin')
    a.click()
  })
  await page.waitForSelector('#admin-email', { timeout: 10000 })
  report('footer Admin Dashboard opens login screen', true)

  // Footer quick link AI Solutions (from landing) -> hub
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('footer a')].find((el) => el.getAttribute('href') === '#/ai')
    a.click()
  })
  await page.waitForFunction(() => window.location.hash === '#/ai' && document.body.textContent.includes('One AI ecosystem'), { timeout: 10000 })
  report('footer AI Solutions quick link opens hub', true)

  // Hub footer link Candidates -> landing services section
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('footer a')].find((el) => el.getAttribute('href') === '#candidates')
    a.click()
  })
  await page.waitForFunction(() => window.location.hash === '#candidates' && document.getElementById('candidates'), { timeout: 10000 })
  report('hub footer Candidates link returns to services section', true)

  // ================= 4. FEATURE PAGE NAVIGATION =================
  await page.goto(`${BASE_URL}/#/ai/personal-ai-mentor`, { waitUntil: 'networkidle2', timeout: 20000 })
  await waitH1('Personal AI Mentor')
  await clickByText('All AI Solutions')
  await page.waitForFunction(() => window.location.hash === '#/ai' && document.body.textContent.includes('One AI ecosystem'), { timeout: 10000 })
  report('feature page All AI Solutions -> hub', true)

  await page.goto(`${BASE_URL}/#/ai/personal-ai-mentor`, { waitUntil: 'networkidle2', timeout: 20000 })
  await waitH1('Personal AI Mentor')
  await clickByText('Back to AI Solutions')
  await page.waitForFunction(() => window.location.hash === '#/ai' && document.body.textContent.includes('One AI ecosystem'), { timeout: 10000 })
  report('feature page Back to AI Solutions -> hub', true)

  // Candidate feature CTA -> journey
  await page.goto(`${BASE_URL}/#/ai/personal-ai-mentor`, { waitUntil: 'networkidle2', timeout: 20000 })
  await waitH1('Personal AI Mentor')
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find((el) => el.getAttribute('href') === '#/journey')
    a.click()
  })
  await page.waitForSelector('#j-name', { timeout: 10000 })
  report('candidate feature CTA -> journey', true)

  // Employer feature CTA -> contact
  await page.goto(`${BASE_URL}/#/ai/hiring-analytics`, { waitUntil: 'networkidle2', timeout: 20000 })
  await waitH1('Hiring Analytics')
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find((el) => el.getAttribute('href') === '#contact')
    a.click()
  })
  await page.waitForFunction(() => window.location.hash === '#contact' && document.getElementById('contact'), { timeout: 10000 })
  report('employer feature CTA -> contact section', true)

  // Browser back/forward
  await page.goto(`${BASE_URL}/#/ai/hiring-analytics`, { waitUntil: 'networkidle2', timeout: 20000 })
  await waitH1('Hiring Analytics')
  await page.evaluate(() => { window.location.hash = '#/ai' })
  await page.waitForFunction(() => document.body.textContent.includes('One AI ecosystem'), { timeout: 10000 })
  await page.goBack()
  await waitH1('Hiring Analytics', 10000)
  report('browser back returns to feature page', true)
  await page.goForward()
  await page.waitForFunction(() => document.body.textContent.includes('One AI ecosystem'), { timeout: 10000 })
  report('browser forward returns to hub', true)

  // ================= 5. DIRECT NAVIGATION + REFRESH =================
  await page.goto(`${BASE_URL}/journey`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('#j-name', { timeout: 10000 })
  report('direct pathname /journey renders register step', true)
  await page.reload({ waitUntil: 'networkidle2' })
  await page.waitForSelector('#j-name', { timeout: 10000 })
  report('refresh on /journey keeps register step', true)

  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('#admin-email', { timeout: 10000 })
  report('direct pathname /admin renders login screen', true)
  await page.reload({ waitUntil: 'networkidle2' })
  await page.waitForSelector('#admin-email', { timeout: 10000 })
  report('refresh on /admin keeps login screen', true)

  await page.goto(`${BASE_URL}/#/admin`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('#admin-email', { timeout: 10000 })
  report('direct hash #/admin renders login screen', true)

  await page.goto(`${BASE_URL}/#/ai/interview-simulator`, { waitUntil: 'networkidle2', timeout: 20000 })
  await waitH1('AI Interview Simulator')
  await page.reload({ waitUntil: 'networkidle2' })
  await waitH1('AI Interview Simulator', 10000)
  report('refresh on AI feature page keeps the same page', true)

  // ================= 6. MOBILE RESPONSIVENESS =================
  await page.setViewport({ width: 390, height: 844 })
  const mobileCases = [
    { name: 'landing', url: '/' },
    { name: 'journey', url: '/#/journey' },
    { name: 'admin login', url: '/admin' },
    { name: 'AI hub', url: '/#/ai' },
    { name: 'AI feature page', url: '/#/ai/salary-negotiator' },
  ]
  for (const c of mobileCases) {
    await page.goto(`${BASE_URL}${c.url}`, { waitUntil: 'networkidle2', timeout: 20000 })
    await new Promise((r) => setTimeout(r, 500))
    const ok = await noHorizOverflow()
    report(`mobile (390px) no horizontal overflow on ${c.name}`, ok)
  }

  // ================= 7. DIGITAL TWIN + AI INTERVIEW PRESENCE =================
  await page.setViewport({ width: 1440, height: 900 })
  await page.goto(`${BASE_URL}/#career-twin`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForFunction(() => document.body.textContent.includes('Discover Your AI Career Twin'), { timeout: 10000 })
  const twinFields = await page.evaluate(() =>
    ['twin-name', 'twin-edu', 'twin-skills', 'twin-exp', 'twin-goal'].every((id) => !!document.getElementById(id)),
  )
  report('Digital Twin (Career Twin) section renders with all fields', twinFields)

  await page.goto(`${BASE_URL}/#/ai/interview-simulator`, { waitUntil: 'networkidle2', timeout: 20000 })
  await waitH1('AI Interview Simulator')
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Software Developer')
    if (!btn) throw new Error('role button not found')
    btn.click()
  })
  await waitText('Start Interview')
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Start Interview'))
    btn.click()
  })
  await waitText('Submit Answer')
  await page.type('textarea', 'My detailed answer covering my skills, projects and career goals for this role.')
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Submit Answer'))
    btn.click()
  })
  await waitText('AI Feedback')
  report('AI Interview demo: pick role -> start -> answer -> AI Feedback', true)
} catch (err) {
  report('regression flow', false, err.message)
}

report('no console errors across all flows', consoleIssues.length === 0, consoleIssues.slice(0, 6).join(' ; ') || 'clean')
report('no failed/4xx resource requests', failedRequests.length === 0, failedRequests.slice(0, 6).join(' ; ') || 'clean')

await browser.close()

const failed = results.filter((r) => !r).length
console.log(`SUMMARY | ${results.length - failed}/${results.length} regression checks passed`)
process.exit(failed ? 1 : 0)
