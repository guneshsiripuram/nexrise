// submit-assessment — trusted AI Career Twin result write boundary.
// The readiness score, recommended career, recommended skills, and
// recommendation are ALWAYS recomputed server-side from the raw inputs;
// client-supplied score/recommendation fields are ignored. Supports both the
// journey flow (candidate_id present) and the anonymous demo flow
// (candidate_id null, matching the existing legacy NULL-candidate_id row).

import { createClient } from 'npm:@supabase/supabase-js@2.112.2'
import { handlePreflight, rejectDisallowedOrigin, ok, fail, failIfUnconfigured, clientIp } from '../_shared/cors.ts'
import { validateAssessmentPayload } from '../_shared/validation.ts'
import { scoreFrom, matchPath, growthFor } from '../_shared/scoring.ts'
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

  const validation = validateAssessmentPayload(body)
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

  const candidateId = validation.data.candidate_id
  if (candidateId) {
    const { data: candidate, error: candidateError } = await supabase
      .from('candidates')
      .select('id, full_name')
      .eq('id', candidateId)
      .maybeSingle()
    if (candidateError) {
      console.error('[submit-assessment] candidate lookup failed:', candidateError.message)
      return fail('SAVE_FAILED', 'We could not verify the candidate record. Please try again later.', 500, req)
    }
    if (!candidate) {
      return fail('UNKNOWN_CANDIDATE', 'The candidate record was not found. Please register first.', 404, req)
    }
  }

  const actor = candidateId ? `assessment:${candidateId}` : `assessment-ip:${clientIp(req)}`
  const rl = await consumeRateLimit(supabase, actor, 3600, candidateId ? 20 : 5)
  if (!rl.ok) return fail('RATE_LIMITED', rl.message as string, 429, req)

  const skills = String(validation.data.skills ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  // Server-side recomputation — never trust client-supplied results.
  const score = scoreFrom({
    education: validation.data.education,
    skills,
    experience: validation.data.experience,
  })
  const path = matchPath(validation.data.career_goal, validation.data.candidate_name)
  const growth = growthFor(score)

  const { data, error } = await supabase
    .from('career_assessments')
    .insert({
      candidate_id: candidateId,
      candidate_name: validation.data.candidate_name,
      education: validation.data.education,
      skills: skills.join(', '),
      experience: validation.data.experience,
      career_goal: validation.data.career_goal,
      readiness_score: score,
      recommended_career: path.role,
      recommended_skills: path.skills.join(', '),
      recommendation: path.action,
    })
    .select('id')
    .single()

  if (error) {
    console.error('[submit-assessment] insert failed:', error.message)
    return fail('SAVE_FAILED', 'We could not save your data right now. Please try again later.', 500, req)
  }

  return ok({
    ok: true,
    id: data.id,
    readiness_score: score,
    growth,
    recommended_career: path.role,
    recommended_skills: path.skills.join(', '),
    recommendation: path.action,
  }, req)
})
