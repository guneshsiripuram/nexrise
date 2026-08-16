// submit-candidate — trusted registration write boundary.
// Replaces the direct anon INSERT into public.candidates from the browser.
// Service role (server-side only) performs the write after server-side
// validation, rate limiting, and honeypot checks. The email uniqueness
// trigger (migration 003) still runs and surfaces as 23505 -> DUPLICATE_EMAIL.

import { createClient } from 'npm:@supabase/supabase-js@2.112.2'
import { handlePreflight, rejectDisallowedOrigin, ok, fail, failIfUnconfigured, clientIp } from '../_shared/cors.ts'
import { validateCandidatePayload, FRIENDLY_DUPLICATE_EMAIL } from '../_shared/validation.ts'
import { consumeRateLimit } from '../_shared/rate_limit.ts'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

Deno.serve(async (req) => {
  const preflight = handlePreflight(req)
  if (preflight) return preflight

  const denied = rejectDisallowedOrigin(req)
  if (denied) return denied

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return fail('INVALID_JSON', 'Request body must be valid JSON.', 400, req)
  }

  const validation = validateCandidatePayload(body)
  if (validation.honeypot) {
    return ok({ ok: true }, req)
  }
  if (!validation.ok) {
    return fail('VALIDATION_FAILED', validation.errors.join(' '), 400, req)
  }

  const unconfigured = failIfUnconfigured(SUPABASE_URL, SERVICE_ROLE_KEY, req)
  if (unconfigured) return unconfigured
  const supabase = createClient(SUPABASE_URL as string, SERVICE_ROLE_KEY as string, {
    auth: { persistSession: false },
  })

  const ip = clientIp(req)
  const rlEmail = await consumeRateLimit(supabase, `candidate:${validation.data.email}`, 600, 5)
  if (!rlEmail.ok) return fail('RATE_LIMITED', rlEmail.message as string, 429, req)
  const rlIp = await consumeRateLimit(supabase, `candidate-ip:${ip}`, 600, 20)
  if (!rlIp.ok) return fail('RATE_LIMITED', rlIp.message as string, 429, req)

  const { data, error } = await supabase
    .from('candidates')
    .insert(validation.data)
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') {
      return fail('DUPLICATE_EMAIL', FRIENDLY_DUPLICATE_EMAIL, 409, req)
    }
    console.error('[submit-candidate] insert failed:', error.message)
    return fail('SAVE_FAILED', 'We could not save your data right now. Please try again later.', 500, req)
  }

  return ok({ ok: true, id: data.id }, req)
})
