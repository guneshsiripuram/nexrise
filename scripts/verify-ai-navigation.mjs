import puppeteer from 'puppeteer-core'

const BASE_URL = 'http://localhost:5173'
const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const SOLUTIONS = [
  { id: 'personal-ai-mentor', name: 'Personal AI Mentor', cat: 'candidate' },
  { id: 'networking-assistant', name: 'AI Networking Assistant', cat: 'candidate' },
  { id: 'career-advisor', name: 'AI Career Advisor', cat: 'candidate' },
  { id: 'learning-recommender', name: 'AI Learning Recommender', cat: 'candidate' },
  { id: 'interview-simulator', name: 'AI Interview Simulator', cat: 'candidate' },
  { id: 'salary-negotiator', name: 'AI Salary Negotiator', cat: 'candidate' },
  { id: 'resume-optimizer', name: 'AI Resume Optimizer', cat: 'candidate' },
  { id: 'ai-recruiter', name: 'AI Recruiter', cat: 'employer' },
  { id: 'verified-talent-pool', name: 'Verified Talent Pool Access', cat: 'employer' },
  { id: 'workforce-planner', name: 'AI Workforce Planner', cat: 'employer' },
  { id: 'hiring-analytics', name: 'Hiring Analytics', cat: 'employer' },
  { id: 'retention-predictor', name: 'AI Retention Predictor', cat: 'employer' },
  { id: 'succession-planner', name: 'AI Succession Planner', cat: 'employer' },
]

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

const waitH1 = async (text, timeout = 10000) =>
  page.waitForFunction(
    (t) => document.querySelector('h1')?.textContent?.includes(t),
    { timeout },
    text,
  )

try {
  // ---- Landing page renders ----
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2', timeout: 25000 })
  await page.waitForSelector('#candidates', { timeout: 15000 })
  report('landing page renders with services section', true)

  // ---- Card hrefs are distinct per solution ----
  const expected = SOLUTIONS.map((s) => `#/ai/${s.id}`)
  const collectHrefs = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('section#candidates a[href^="#/ai/"]')].map((a) => a.getAttribute('href')),
    )
  const candidateHrefs = await collectHrefs()
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'For Employers')
    if (btn) btn.click()
  })
  await page.waitForFunction(() => document.querySelectorAll('section#candidates a[href^="#/ai/"]').length === 6, {
    timeout: 10000,
  })
  const employerHrefs = await collectHrefs()
  const allHrefs = [...candidateHrefs, ...employerHrefs]
  const unique = new Set(allHrefs)
  report(
    'every candidate/employer card has its own route',
    expected.every((h) => allHrefs.includes(h)) && unique.size === allHrefs.length,
    `cards=${allHrefs.length}, unique=${unique.size}`,
  )

  // ---- TalentUniverse orbit icons link to their routes ----
  const orbitHrefs = await page.evaluate(() =>
    [...document.querySelectorAll('section#universe a[href^="#/ai/"]')].map((a) => a.getAttribute('href')),
  )
  report(
    'Talent Universe orbit icons link to distinct routes',
    expected.every((h) => orbitHrefs.includes(h)),
    `orbitLinks=${orbitHrefs.length}`,
  )

  // ---- Click each candidate card -> own feature page ----
  for (const s of SOLUTIONS.filter((x) => x.cat === 'candidate')) {
    await page.goto(`${BASE_URL}/#candidates`, { waitUntil: 'networkidle2', timeout: 20000 })
    await page.waitForSelector(`a[href="#/ai/${s.id}"]`, { timeout: 10000 })
    await page.evaluate((href) => document.querySelector(`a[href="${href}"]`).click(), `#/ai/${s.id}`)
    await waitH1(s.name, 10000)
    report(`candidate card "${s.name}" opens its own feature page`, true)
  }

  // ---- Employer tab + click each employer card -> own feature page ----
  for (const s of SOLUTIONS.filter((x) => x.cat === 'employer')) {
    await page.goto(`${BASE_URL}/#candidates`, { waitUntil: 'networkidle2', timeout: 20000 })
    await page.waitForSelector('button', { timeout: 10000 })
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'For Employers')
      if (btn) btn.click()
    })
    await page.waitForSelector(`a[href="#/ai/${s.id}"]`, { timeout: 10000 })
    await page.evaluate((href) => document.querySelector(`a[href="${href}"]`).click(), `#/ai/${s.id}`)
    await waitH1(s.name, 10000)
    report(`employer card "${s.name}" opens its own feature page`, true)
  }

  // ---- AI Solutions hub ----
  await page.goto(`${BASE_URL}/#/ai`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForFunction(
    () => document.body.innerText.includes('One AI ecosystem') || document.body.innerText.includes('AI capability suite'),
    { timeout: 10000 },
  )
  const hubCards = await page.evaluate(() =>
    document.querySelectorAll('a[href^="#/ai/"]').length,
  )
  report('AI Solutions hub renders with all solution cards', hubCards >= 13, `cards=${hubCards}`)

  // ---- Back navigation: feature page -> hub ----
  await page.goto(`${BASE_URL}/#/ai/resume-optimizer`, { waitUntil: 'networkidle2', timeout: 20000 })
  await waitH1('AI Resume Optimizer', 10000)
  await page.evaluate(() => {
    const link = [...document.querySelectorAll('a')].find((a) => a.textContent.includes('Back to AI Solutions'))
    if (link) link.click()
  })
  await page.waitForFunction(() => window.location.hash === '#/ai', { timeout: 10000 })
  report('Back to AI Solutions navigation works', true)

  // ---- Student Journey still opens (register step) ----
  await page.goto(`${BASE_URL}/#/journey`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('#j-name', { timeout: 15000 })
  report('Student Journey still opens (register step renders)', true)

  // ---- Admin route still works (login screen) ----
  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle2', timeout: 20000 })
  await page.waitForSelector('#admin-email', { timeout: 15000 })
  report('Admin route still renders login screen', true)

  // ---- Feature page demo interactions render (no crash) ----
  const kinds = {
    chat: { url: '#/ai/personal-ai-mentor', probe: () => document.querySelector('button[aria-label="Send message"]') !== null },
    form: { url: '#/ai/resume-optimizer', probe: () => document.querySelectorAll('form [id^="ai-"]').length > 0 },
    interview: { url: '#/ai/interview-simulator', probe: () => document.body.textContent.includes('Choose your interview type') },
    insights: { url: '#/ai/hiring-analytics', probe: () => document.querySelectorAll('table tbody tr').length > 0 },
  }
  for (const [kind, spec] of Object.entries(kinds)) {
    await page.goto(`${BASE_URL}${spec.url}`, { waitUntil: 'networkidle2', timeout: 20000 })
    await page.waitForFunction(() => document.body.textContent.includes('Interactive Demo'), { timeout: 10000 })
    const controlsOk = await page.evaluate(spec.probe)
    report(`${kind} demo renders on feature page`, controlsOk)
  }

  // ---- Responsive mobile check ----
  await page.setViewport({ width: 390, height: 844 })
  await page.goto(`${BASE_URL}/#/ai/career-advisor`, { waitUntil: 'networkidle2', timeout: 20000 })
  await waitH1('AI Career Advisor', 10000)
  const noHorizScroll = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
  report('feature page responsive at mobile width (no horizontal overflow)', noHorizScroll)
} catch (err) {
  report('verification flow', false, err.message)
}

report('no console errors', consoleIssues.length === 0, consoleIssues.length ? consoleIssues.slice(0, 6).join(' ; ') : 'clean')

await browser.close()

const failed = results.filter((r) => !r).length
console.log(`SUMMARY | ${results.length - failed}/${results.length} checks passed`)
process.exit(failed ? 1 : 0)
