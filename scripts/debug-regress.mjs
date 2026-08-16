import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
})
const page = await browser.newPage()
const failed404s = []
page.on('response', (resp) => {
  if (resp.status() === 404) failed404s.push(resp.url())
})

// Journey mobile overflow debug
await page.setViewport({ width: 390, height: 844 })
await page.goto('http://localhost:5173/#/journey', { waitUntil: 'networkidle2', timeout: 20000 })
await new Promise((r) => setTimeout(r, 800))
const overflow = await page.evaluate(() => {
  const doc = document.documentElement
  const offenders = []
  if (doc.scrollWidth > window.innerWidth) {
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect()
      if (r.right > window.innerWidth + 1 && r.width > 0) {
        offenders.push({
          tag: el.tagName,
          cls: String(el.className).slice(0, 90),
          right: Math.round(r.right),
          w: Math.round(r.width),
          text: (el.textContent || '').slice(0, 50).replace(/\s+/g, ' '),
        })
      }
    }
  }
  return { scrollWidth: doc.scrollWidth, innerWidth: window.innerWidth, offenders: offenders.slice(0, 12) }
})
console.log('JOURNEY OVERFLOW:', JSON.stringify(overflow, null, 2))

// Interview demo roles debug
await page.setViewport({ width: 1440, height: 900 })
await page.goto('http://localhost:5173/#/ai/interview-simulator', { waitUntil: 'networkidle2', timeout: 20000 })
await new Promise((r) => setTimeout(r, 1200))
const roles = await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button')].map((b) => b.textContent.trim()).filter(Boolean)
  const hasRoleStep = document.body.textContent.includes('Choose your interview type')
  return { btns: btns.slice(0, 20), hasRoleStep }
})
console.log('INTERVIEW:', JSON.stringify(roles, null, 2))
console.log('404s:', JSON.stringify(failed404s, null, 2))
await browser.close()
