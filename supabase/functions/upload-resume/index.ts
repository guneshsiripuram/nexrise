// upload-resume — trusted resume write boundary (storage object + DB row).
// Accepts multipart/form-data (file + candidate_id). Server-side checks:
// file size <= 5 MB, allowed extension, declared MIME, and magic-byte
// sniffing. The object path is constructed from a server-verified candidate_id
// and a sanitized filename (no path traversal). On a DB-row insert failure the
// uploaded object is deleted (rollback), matching the frontend's behavior.

import { createClient } from 'npm:@supabase/supabase-js@2.112.2'
import { handlePreflight, rejectDisallowedOrigin, ok, fail, failIfUnconfigured } from '../_shared/cors.ts'
import {
  validateResumeFile,
  safeFileName,
  RESUME_KIND_MIME,
  type ResumeKind,
} from '../_shared/validation.ts'
import { consumeRateLimit } from '../_shared/rate_limit.ts'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

Deno.serve(async (req) => {
  const preflight = handlePreflight(req)
  if (preflight) return preflight

  const denied = rejectDisallowedOrigin(req)
  if (denied) return denied

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return fail('INVALID_FORM', 'Request body must be multipart/form-data.', 400, req)
  }

  const candidateId = String(form.get('candidate_id') ?? '').trim()
  const file = form.get('file')
  if (!(file instanceof File)) {
    return fail('RESUME_INVALID', 'A resume file is required.', 400, req)
  }

  const unconfigured = failIfUnconfigured(SUPABASE_URL, SERVICE_ROLE_KEY, req)
  if (unconfigured) return unconfigured
  const supabase = createClient(SUPABASE_URL as string, SERVICE_ROLE_KEY as string, {
    auth: { persistSession: false },
  })

  const { data: candidate, error: candidateError } = await supabase
    .from('candidates')
    .select('id, full_name')
    .eq('id', candidateId)
    .maybeSingle()
  if (candidateError) {
    console.error('[upload-resume] candidate lookup failed:', candidateError.message)
    return fail('SAVE_FAILED', 'We could not verify the candidate record. Please try again later.', 500, req)
  }
  if (!candidate) {
    return fail('UNKNOWN_CANDIDATE', 'The candidate record was not found. Please register first.', 404, req)
  }

  const resume = await validateResumeFile(file)
  if (!resume.ok || !resume.kind) {
    return fail('RESUME_INVALID', resume.error as string, 400, req)
  }

  const rl = await consumeRateLimit(supabase, `resume:${candidate.id}`, 3600, 5)
  if (!rl.ok) return fail('RATE_LIMITED', rl.message as string, 429, req)

  const safeName = safeFileName(file.name)
  const path = `${candidate.id}/${Date.now()}-${safeName}`
  const kind = resume.kind as ResumeKind

  const { error: upErr } = await supabase.storage.from('resumes').upload(path, file, {
    contentType: RESUME_KIND_MIME[kind],
  })
  if (upErr) {
    console.error('[upload-resume] storage upload failed:', upErr.message)
    return fail('SAVE_FAILED', 'Resume storage is not ready right now. Please try again later.', 500, req)
  }

  const { data, error: insErr } = await supabase
    .from('candidate_resumes')
    .insert({
      candidate_id: candidate.id,
      candidate_name: candidate.full_name,
      original_name: String(file.name || safeName),
      file_path: path,
      file_size: file.size,
      mime_type: RESUME_KIND_MIME[kind],
    })
    .select('id')
    .single()

  if (insErr) {
    await supabase.storage.from('resumes').remove([path]).catch(() => {})
    console.error('[upload-resume] insert failed, rolled back object:', insErr.message)
    return fail('SAVE_FAILED', 'Your file uploaded but the record could not be saved, so the upload was rolled back. You can continue without it.', 500, req)
  }

  return ok({ ok: true, id: data.id, file_path: path }, req)
})
