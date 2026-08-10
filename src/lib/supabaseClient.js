import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null

/**
 * Insert a row into a table, returning a typed result.
 * Returns { ok: true } on success or { ok: false, error: message } on failure.
 */
export async function insertRow(table, row) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error:
        'We could not save your data right now. The database is not connected yet — please try again later.',
    }
  }
  const { error } = await supabase.from(table).insert(row)
  if (error) {
    console.error(`[NexRise] insert into ${table} failed:`, error)
    return {
      ok: false,
      error:
        'We could not save your data right now. Please check your connection and try again later.',
    }
  }
  return { ok: true }
}

/**
 * Insert a row with a client-generated id and return it (e.g. to link
 * follow-up records like resumes or assessments to this row).
 * The id is generated in the browser so the insert never needs a SELECT
 * privilege on the table (anon roles keep insert-only grants).
 * Returns { ok: true, data } on success or { ok: false, error } on failure.
 */
export async function insertRowAndGet(table, row) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error:
        'We could not save your data right now. The database is not connected yet — please try again later.',
    }
  }
  const withId = { ...row, id: row.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : undefined) }
  if (!withId.id) {
    return { ok: false, error: 'Your browser does not support secure id generation. Please use a modern browser.' }
  }
  const { error } = await supabase.from(table).insert(withId)
  if (error) {
    console.error(`[NexRise] insert into ${table} failed:`, error)
    return {
      ok: false,
      error:
        'We could not save your data right now. Please check your connection and try again later.',
    }
  }
  return { ok: true, data: { id: withId.id } }
}

export function friendlyDbError() {
  return 'We could not save your data right now. Please check your connection and try again.'
}
