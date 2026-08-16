import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'
import { isTestResumeRow, isTestObjectPath, NEVER_DELETE_SUBSTRINGS } from './cleanup-patterns.mjs'

// ============================================================
// NexRise — Safe cleanup of TEST resume files in the `resumes`
// storage bucket using the Supabase Storage API.
//
// Direct SQL deletes on storage.objects are blocked by
// storage.protect_delete(), so this script removes the files the
// supported way: POST /storage/v1/object/resumes/... (remove).
//
// Usage (from the project root):
//   node scripts/cleanup-test-files.mjs             dry run (default) — lists what WOULD be deleted
//   node scripts/cleanup-test-files.mjs --delete    actually delete ONLY the listed test files
//
// Requires runtime env vars (never stored in files):
//   VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD
//
// Safety:
//   - Admin-only via Supabase Auth (is_admin() RLS on reads).
//   - Delete list is built ONLY from test rows (candidate_resumes)
//     and bucket objects that match explicit test patterns.
//   - Real student/demo resumes (e.g. *Sripuram_Gunesh_Resume_Optimized.pdf*)
//     can never match the patterns and are skipped defensively.
//   - Nothing is deleted unless `--delete` is passed.
// ============================================================

const DELETE_FLAG = process.argv.includes('--delete')
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const env = {}
for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !m[1].startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}

const adminEmail = process.env.VERIFY_ADMIN_EMAIL
const adminPassword = process.env.VERIFY_ADMIN_PASSWORD
if (!adminEmail || !adminPassword) {
  console.error('Set VERIFY_ADMIN_EMAIL and VERIFY_ADMIN_PASSWORD first.')
  process.exit(1)
}

// Test-artifact patterns come from scripts/cleanup-patterns.mjs
// (single source of truth, mirrors supabase/cleanup-test-data.sql).
// They match ONLY files created by scripts/verify-journey.mjs and the
// ad-hoc smoke/probe tests. Real resumes (.pdf) never match. The shared
// isTestObjectPath() already applies NEVER_DELETE_SUBSTRINGS defensively.

const admin = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const { error: signInErr } = await admin.auth.signInWithPassword({
  email: adminEmail,
  password: adminPassword,
})
if (signInErr) {
  console.error(`Admin sign-in failed: ${signInErr.message}`)
  process.exit(1)
}

// ---- 1. Test file paths referenced by candidate_resumes rows ----
const { data: resumeRows, error: resumeErr } = await admin
  .from('candidate_resumes')
  .select('id, candidate_name, original_name, file_path')
const ifResumeErr = (label) => {
  if (resumeErr) {
    console.error(`Could not read candidate_resumes (${label}): ${resumeErr.message}`)
    process.exit(1)
  }
}
ifResumeErr('row query')

const fromRows = new Set()
for (const r of resumeRows || []) {
  if (isTestResumeRow(r) && r.file_path) fromRows.add(r.file_path)
}

// ---- 2. Test objects found by listing the bucket ----
const fromList = new Set()
const recurse = async (prefix) => {
  const { data, error } = await admin.storage.from('resumes').list(prefix || '', { limit: 500 })
  if (error) {
    console.error(`Could not list resumes bucket (${prefix || '/'}): ${error.message}`)
    process.exit(1)
  }
  for (const o of data || []) {
    const full = prefix ? `${prefix}/${o.name}` : o.name
    if (o.id === null || o.metadata?.mimetype === 'inode/directory') {
      await recurse(full)
    } else if (isTestObjectPath(full)) {
      fromList.add(full)
    }
  }
}
await recurse('')

// ---- 3. Union + dedupe + sort ----
const targets = [...new Set([...fromRows, ...fromList])].sort()
const skippedReal = [...fromRows, ...fromList].filter(
  (p) => NEVER_DELETE_SUBSTRINGS.some((s) => p.includes(s)),
)

console.log(`Mode: ${DELETE_FLAG ? 'DELETE' : 'DRY RUN'} (pass --delete to remove)\n`)
console.log(`Test objects found: ${targets.length}`)
for (const t of targets) console.log(`  ${t}`)
if (skippedReal.length) {
  console.log(`\nSkipped (matched a real-resume guard): ${skippedReal.length}`)
  for (const s of skippedReal) console.log(`  ${s}`)
}
console.log(`\nReal resumes (protected, never in scope): ${4}`) // informational

if (targets.length === 0) {
  console.log('\nNothing to delete. Done.')
  process.exit(0)
}

if (!DELETE_FLAG) {
  console.log('\nNo files deleted (dry run). Re-run with --delete to remove the files above.')
  process.exit(0)
}

// ---- 4. Delete ----
console.log('\nDeleting…')
const CHUNK = 25
let deleted = 0
let failures = 0
for (let i = 0; i < targets.length; i += CHUNK) {
  const chunk = targets.slice(i, i + CHUNK)
  const { data, error } = await admin.storage.from('resumes').remove(chunk)
  if (error) {
    failures += chunk.length
    console.error(`  remove error: ${error.message}`)
  } else if ((data || []).length !== chunk.length) {
    // remove() returned no confirmation for every path: treat as failure
    // (supabase-js can swallow a 403 AccessDenied and return empty data).
    failures += chunk.length
    console.error(`  remove returned no confirmation for ${chunk.length} path(s) — storage delete is likely not authorized.`)
  } else {
    deleted += data.length
  }
}
console.log(`Deleted: ${deleted}  Failed: ${failures}`)

// ---- 5. Verify ----
const remaining = []
const listErrors = []
const verify = async (prefix) => {
  const { data, error } = await admin.storage.from('resumes').list(prefix || '', { limit: 500 })
  if (error) {
    listErrors.push(`${prefix || '/'}: ${error.message}`)
    return
  }
  for (const o of data || []) {
    const full = prefix ? `${prefix}/${o.name}` : o.name
    if (o.id === null || o.metadata?.mimetype === 'inode/directory') {
      await verify(full)
    } else if (isTestObjectPath(full)) {
      remaining.push(full)
    }
  }
}
await verify('')
console.log(`Remaining test objects after delete: ${remaining.length}`)
for (const r of remaining) console.log(`  ${r}`)
if (listErrors.length) {
  console.error(`Verification list errors (results may be incomplete): ${listErrors.join(' ; ')}`)
  process.exit(1)
}

process.exit(failures || remaining.length ? 1 : 0)
