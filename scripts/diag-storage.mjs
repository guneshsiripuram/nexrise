import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// Storage inspection: list ALL objects recursively (names only, no content),
// confirm the real resume PDF is present and unmodified, and probe why
// getBucket() returns Bucket not found while list() works.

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

const admin = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const { error: le } = await admin.auth.signInWithPassword({ email: adminEmail, password: adminPass })
console.log(`admin login: ${le ? le.message : 'ok'}`)

// 1. getBucket attempt + list vs object ops
const { data: bucket, error: be } = await admin.storage.getBucket('resumes')
console.log(`getBucket('resumes') -> ${be ? `ERROR ${be.statusCode || ''} ${be.message}` : JSON.stringify(bucket)}`)

// also try as anon to compare
const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
const { data: ab, error: aeb } = await anon.storage.getBucket('resumes')
console.log(`anon getBucket('resumes') -> ${aeb ? `ERROR ${aeb.statusCode || ''} ${aeb.message}` : JSON.stringify(ab)}`)

// 2. recursive listing (names + metadata sizes only)
const all = []
const walk = async (prefix) => {
  const { data, error } = await admin.storage.from('resumes').list(prefix || '', { limit: 1000 })
  if (error) { console.log(`list error at "${prefix}": ${error.message}`); return }
  for (const o of data || []) {
    const full = prefix ? `${prefix}/${o.name}` : o.name
    if (o.id === null || o.metadata?.mimetype === 'inode/directory') {
      await walk(full)
    } else {
      all.push({ name: full, size: o.metadata?.size ?? '?', mimetype: o.metadata?.mimetype ?? '?' })
    }
  }
}
await walk('')
console.log(`\nTOTAL objects: ${all.length}`)
all.sort((a, b) => a.name.localeCompare(b.name))
for (const o of all) console.log(`  ${o.name}  (${o.size} bytes, ${o.mimetype})`)

const real = all.filter((o) => /Resume|Sripuram/i.test(o.name))
console.log(`\nReal-resume matches: ${real.length}`)
real.forEach((o) => console.log(`  FOUND: ${o.name}`))
process.exit(0)
