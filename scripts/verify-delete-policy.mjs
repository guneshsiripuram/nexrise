import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// LIVE resumes_storage_delete policy behavior probe (NON-DESTRUCTIVE).
// Uses ONLY non-existent paths. If a delete policy authorizes the role,
// remove() performs the RLS check then reports the object as absent
// (no error / empty). If the role is denied, remove() errors with an
// authorization/RLS failure BEFORE any removal.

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

const results = []
const report = (name, ok, detail) => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`)
}

const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const admin = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const { error: le } = await admin.auth.signInWithPassword({ email: adminEmail, password: adminPass })
if (le) { console.error(`admin login failed: ${le.message}`); process.exit(1) }

const probePath = (tag) => `__delete_policy_probe_${tag}_${Date.now()}__.txt`

// 1. Admin delete attempt on non-existent path -> should be authorized (no RLS error)
{
  const { data, error } = await admin.storage.from('resumes').remove([probePath('admin')])
  const msg = error ? error.message : ''
  const authDenied = /unauthorized|forbidden|permission|denied|403|row.?level|policy|access/i.test(msg)
  report(
    'admin remove() on non-existent path is AUTHORIZED (delete policy permits admins)',
    !error || !authDenied,
    error ? `${error.code || error.statusCode || ''} ${msg}` : `no error, data=${JSON.stringify(data)} (nothing existed)`,
  )
}

// 2. anon delete attempt on non-existent path -> must be DENIED
{
  const { data, error } = await anon.storage.from('resumes').remove([probePath('anon')])
  const msg = error ? error.message : ''
  const authDenied = /unauthorized|forbidden|permission|denied|403|row.?level|policy|access/i.test(msg)
  const authorizedEmpty = !error
  report(
    'anon remove() on non-existent path is DENIED (delete policy does not allow anon)',
    authDenied || (!authorizedEmpty && /not authorized|forbidden|denied|permission/i.test(msg)),
    error ? `${error.code || error.statusCode || ''} ${msg}` : `no error — anon remove() permitted (data=${JSON.stringify(data)})`,
  )
}

// 3. Unauthenticated (no JWT at all) cannot even reach storage API
{
  const plain = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { error } = await plain.storage.from('resumes').remove([probePath('plain')])
  report('storage remove() requires authentication (rejected when unauthenticated)', !!error, error ? `${error.code || error.statusCode || ''} ${error.message}` : 'no error')
}

const failed = results.filter((r) => !r).length
console.log(`\nSUMMARY | ${results.length - failed}/${results.length} delete-policy behavior checks passed`)
process.exit(failed ? 1 : 0)
