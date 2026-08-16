import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// Focused realtime RLS diagnostic. Subscribes anon AND admin to
// candidates postgres_changes, logs subscription statuses, then
// triggers ONE VERIFY-* insert and reports exactly who receives it.
// Read-only apart from the single minimal trigger row.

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
const events = { admin: [], anon: [], anonStatus: null, adminStatus: null, anonErr: null, adminErr: null }

const adminCh = admin.channel('diag-admin')
adminCh.on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, (p) => {
  events.admin.push(p.eventType)
})
adminCh.subscribe((status, err) => { events.adminStatus = `${status}${err ? ` :: ${err.message}` : ''}` })

const anonCh = anon.channel('diag-anon')
anonCh.on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, (p) => {
  events.anon.push(p.eventType)
})
anonCh.subscribe((status, err) => { events.anonStatus = `${status}${err ? ` :: ${err.message}` : ''}` })

await new Promise((r) => setTimeout(r, 3000))

const { error: insErr } = await anon.from('candidates').insert({
  full_name: 'VERIFY-DIAG-RT',
  email: `diag${stamp}@nexrisetalent.com`,
})
console.log(`trigger insert: ${insErr ? insErr.message : 'ok'}`)
await new Promise((r) => setTimeout(r, 9000))

console.log(`anon subscribe status: ${events.anonStatus}`)
console.log(`admin subscribe status: ${events.adminStatus}`)
console.log(`anon events: ${JSON.stringify(events.anon)}`)
console.log(`admin events: ${JSON.stringify(events.admin)}`)
console.log(`anon system msgs: ${events.anonErr || 'none'}`)

await admin.removeChannel(adminCh)
await anon.removeChannel(anonCh)
process.exit(0)
