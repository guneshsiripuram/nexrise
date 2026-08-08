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
const url = env.VITE_SUPABASE_URL
const anonKey = env.VITE_SUPABASE_ANON_KEY
const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })

// anon SELECT should be blocked (RLS)
const a = await anon.from('candidates').select('id', { count: 'exact', head: true })
report('anon SELECT candidates blocked', !!a.error, a.error ? `error ${a.error.code || ''}` : 'DATA LEAKED')

// admin login + is_admin RPC (proves migration applied)
const email = process.env.VERIFY_ADMIN_EMAIL
const pass = process.env.VERIFY_ADMIN_PASSWORD
if (!email || !pass) {
  console.log('SKIP | admin tests (creds not provided)')
} else {
  const admin = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { error: le } = await admin.auth.signInWithPassword({ email, password: pass })
  report('admin login', !le, le ? le.message : 'ok')
  if (!le) {
    const { data: isAdmin, error: re } = await admin.rpc('is_admin')
    report('is_admin RPC exists and admin=true', !re && isAdmin === true, re ? `RPC ERROR: ${re.message}` : String(isAdmin))
    const c = await admin.from('candidates').select('id', { count: 'exact' })
    report('admin SELECT candidates (RLS admin path)', !c.error, c.error ? c.error.message : `${c.count} row(s)`)
  }
}

// signup lockdown probe (non-destructive-ish; if enabled it creates an unconfirmed user)
const probe = `probe${Date.now().toString().slice(-8)}@nexrisetalent.com`
const { error: su } = await anon.auth.signUp({
  email: probe,
  password: 'ProbePassword!2026',
})
report('public email signup disabled', !!su, su ? su.message : `SIGNUP STILL ENABLED (probe account: ${probe})`)

const failed = results.filter((r) => !r).length
console.log(`SUMMARY | ${results.length - failed}/${results.length} backend probes passed`)
process.exit(failed ? 1 : 0)
