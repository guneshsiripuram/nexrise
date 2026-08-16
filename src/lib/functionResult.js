// Pure error-normalization for Edge Function responses.
// Kept separate from functionsClient.js so it can be unit-tested in Node
// (functionsClient imports supabaseClient which uses import.meta.env).
//
// supabase.functions.invoke returns:
//   success -> { data: <parsed JSON>, error: null }
//   failure -> { data: null, error: FunctionsHttpError|FunctionsRelayError }
//              where error.context is the Response containing our envelope
//              { error: { code, message } }
// This module maps both shapes to the same { ok, error|data } contract used by
// the rest of the app. Raw server errors are never shown to users.

export const FRIENDLY_DUPLICATE_EMAIL =
  'This email address is already registered. Please use a different email or contact us.'

export const GENERIC_ERROR =
  'We could not save your data right now. Please check your connection and try again.'

export const NOT_CONFIGURED =
  'We could not save your data right now. The database is not connected yet — please try again later.'

function mapError(code, message) {
  if (code === 'DUPLICATE_EMAIL') {
    return { ok: false, error: FRIENDLY_DUPLICATE_EMAIL }
  }
  if (code === 'RATE_LIMITED') {
    return {
      ok: false,
      error: message || 'Too many requests. Please wait a moment and try again.',
    }
  }
  if (code === 'VALIDATION_FAILED' || code === 'RESUME_INVALID') {
    return { ok: false, error: message || GENERIC_ERROR }
  }
  return { ok: false, error: message || GENERIC_ERROR }
}

async function envelopeFromContext(error) {
  const context = error && error.context
  if (!context) return null
  if (typeof context.json === 'function') {
    try {
      return await context.json()
    } catch {
      return null
    }
  }
  return typeof context === 'object' ? context : null
}

/**
 * Normalize an invoke result into { ok: true, data } or { ok: false, error }.
 */
export async function normalizeResult(result) {
  if (result.error) {
    const body = await envelopeFromContext(result.error)
    const envelope = body && body.error ? body.error : null
    if (envelope && envelope.code) {
      return mapError(envelope.code, envelope.message)
    }
    console.error('[NexRise] edge function error:', result.error.name || result.error.message || result.error)
    return { ok: false, error: GENERIC_ERROR }
  }
  const data = result.data
  if (data && data.error && typeof data.error === 'object' && data.error.code) {
    return mapError(data.error.code, data.error.message)
  }
  return { ok: true, data }
}
