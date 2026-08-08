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
const client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPass = process.env.VERIFY_ADMIN_PASSWORD
const { error: le } = await client.auth.signInWithPassword({ email: adminEmail, password: adminPass })
console.log('login ok:', !le)

// Check which tables are in the realtime publication
const { data: pubTabs, error: pubErr } = await client
  .from('pg_publication_tables')
  .select('schemaname, tablename, pubname')
console.log('publication query error:', pubErr ? pubErr.message : 'none')
if (pubTabs) {
  console.log('publication tables:')
  pubTabs.forEach((t) => console.log('  -', t.pubname, '|', t.schemaname, t.tablename))
}

// Subscribe and observe status + event delivery in detail
const channel = client.channel('diag-realtime')
channel
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'candidates' }, (payload) => {
    console.log('EVENT RECEIVED:', JSON.stringify({ id: payload.new?.id, email: payload.new?.email }))
  })
  .subscribe((status) => {
    console.log('channel status:', status)
  })

await new Promise((r) => setTimeout(r, 3000))
console.log('inserting test row now...')
const { error: ie } = await client
  .from('candidates')
  .insert({ full_name: 'VERIFY-Realtime2', email: `rt2${Date.now().toString().slice(-8)}@nexrisetalent.com` })
console.log('insert error:', ie ? ie.message : 'none')

await new Promise((r) => setTimeout(r, 10000))
await client.removeChannel(channel)
console.log('diagnostic complete')
process.exit(0)
