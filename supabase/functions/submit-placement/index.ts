// submit-placement — trusted placement-pipeline write boundary.
// The journey creates a placement only at the first pipeline stage; status and
// stage are enforced server-side so clients cannot write arbitrary pipeline
// values. Requires a real candidate_id (verified server-side).

import { createClient } from 'npm:@supabase/supabase-js@2.112.2'
import { handlePreflight, rejectDisallowedOrigin, ok, fail, failIfUnconfigured } from '../_shared/cors.ts'
import { validatePlacementPayload } from '../_shared/validation.ts'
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

  const validation = validatePlacementPayload(body)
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

  const { data: candidate, error: candidateError } = await supabase
    .from('candidates')
    .select('id, full_name')
    .eq('id', validation.data.candidate_id)
    .maybeSingle()
  if (candidateError) {
    console.error('[submit-placement] candidate lookup failed:', candidateError.message)
    return fail('SAVE_FAILED', 'We could not verify the candidate record. Please try again later.', 500, req)
  }
  if (!candidate) {
    return fail('UNKNOWN_CANDIDATE', 'The candidate record was not found. Please register first.', 404, req)
  }

  const rl = await consumeRateLimit(supabase, `placement:${validation.data.candidate_id}`, 3600, 5)
  if (!rl.ok) return fail('RATE_LIMITED', rl.message as string, 429, req)

  const { error } = await supabase.from('placements').insert({
    candidate_id: candidate.id,
    candidate_name: candidate.full_name,
    career_goal: validation.data.career_goal,
    status: 'Applied',
    stage: 'Profile created',
  })
  if (error) {
    console.error('[submit-placement] insert failed:', error.message)
    return fail('SAVE_FAILED', 'We could not save your data right now. Please try again later.', 500, req)
  }

  return ok({ ok: true }, req)
})
