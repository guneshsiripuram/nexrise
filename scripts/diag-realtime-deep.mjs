import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// Realtime RLS deep-check: does the ANON channel receive row DATA?
// Logs payload.new fields (sizes only for sensitive columns) for both
// admin and anon to prove whether a real data leak occurs.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = {}
for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !m[1].startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}
const url = env.VITE_SUPABASE_URL
const anonKey = env.VITE_SUPABASE_ANON_KEY
const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPass = process.env.VERIFY_ADMIN_PASSWORD

const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const admin = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const { error: le } = await admin.auth.signInWithPassword({ email: adminEmail, password: adminPass })
console.log(`admin login: ${le ? le.message : 'ok'}`)

const stamp = Date.now().toString().slice(-8)
const anonPayloads = []
const adminPayloads = []

const summarize = (p) => {
  const n = p.new || {}
  return JSON.stringify({
    hasNew: Object.keys(n).length > 0,
    emailLen: (n.email || '').length,
    fullNameLen: (n.full_name || '').length,
    idPresent: !!n.id,
    sampleEmail: n.email,
  })
}

const adminCh = admin.channel('deep-admin')
adminCh.on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, (p) => {
  adminPayloads.push(summarize(p))
})
adminCh.subscribe((status, err) => console.log(`admin status: ${status}${err ? ` :: ${err.message}` : ''}`))

const anonCh = anon.channel('deep-anon')
anonCh.on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, (p) => {
  anonPayloads.push(summarize(p))
})
anonCh.subscribe((status, err) => console.log(`anon status: ${status}${err ? ` :: ${err.message}` : ''}`))

await new Promise((r) => setTimeout(r, 3000))

const { error: insErr } = await anon.from('candidates').insert({
  full_name: 'VERIFY-DEEP-RT',
  email: `deep${stamp}@nexrisetalent.com`,
})
console.log(`trigger insert: ${insErr ? insErr.message : 'ok'}`)
await new Promise((r) => setTimeout(r, 9000))

console.log(`\nADMIN received ${adminPayloads.length} payload(s):`)
adminPayloads.forEach((p) => console.log(`  ${p}`))
console.log(`ANON received ${anonPayloads.length} payload(s):`)
anonPayloads.forEach((p) => console.log(`  ${p}`))
console.log(
  anonPayloads.length && anonPayloads.some((p) => p.hasNew)
    ? '\nCONCLUSION: anon received ROW DATA — genuine realtime data-leak candidate.'
    : '\nCONCLUSION: anon received no row data.',
)

await admin.removeChannel(adminCh)
await anon.removeChannel(anonCh)
process.exit(0)
