import { supabase, isSupabaseConfigured } from './supabaseClient'
import { normalizeResult, NOT_CONFIGURED } from './functionResult'

/**
 * Frontend client for the trusted write boundary Edge Functions.
 * All public write flows (candidate, contact, assessment, placement, resume)
 * are routed through these functions; the browser never writes directly.
 * No secrets here — the functions authenticate with the service role
 * server-side via their own environment.
 */

async function callFunction(name, body) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: NOT_CONFIGURED }
  }
  const result = await supabase.functions.invoke(name, { body })
  return normalizeResult(result)
}

export async function submitCandidate(payload) {
  return callFunction('submit-candidate', payload)
}

export async function submitContact(payload) {
  return callFunction('submit-contact', payload)
}

export async function submitAssessment(payload) {
  return callFunction('submit-assessment', payload)
}

export async function submitPlacement(payload) {
  return callFunction('submit-placement', payload)
}

export async function uploadResume({ candidate_id, candidate_name, file }) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: NOT_CONFIGURED }
  }
  const form = new FormData()
  form.append('file', file, file.name)
  form.append('candidate_id', candidate_id)
  if (candidate_name) form.append('candidate_name', candidate_name)
  const result = await supabase.functions.invoke('upload-resume', { body: form })
  return normalizeResult(result)
}
