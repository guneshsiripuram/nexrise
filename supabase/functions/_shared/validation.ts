// Shared server-side validation for NexRise Edge Functions.
// MIRROR of src/lib/validation.js (the frontend source of truth).
// Keep field length limits and allowed enums in sync with the frontend.
// Pure logic — no Deno globals — so Node can import this module in tests.

export const LIMITS: Record<string, number> = {
  full_name: 100,
  name: 100,
  candidate_name: 100,
  email: 254,
  phone: 20,
  skills: 1000,
  career_goal: 60,
  education: 40,
  subject: 80,
  message: 2000,
  original_name: 255,
  file_path: 255,
  mime_type: 100,
  recommended_career: 100,
  recommended_skills: 1000,
  recommendation: 1000,
}

export const MAX_RESUME_BYTES = 5 * 1024 * 1024
export const RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx']

const RESUME_MIME = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-word',
])

export const EDUCATION_OPTIONS = [
  'B.Tech',
  'M.Tech',
  'BCA',
  'MCA',
  'B.Sc',
  'M.Sc',
  'MBA',
  'B.Com',
  'Diploma',
  'Others',
]

export const CAREER_GOAL_OPTIONS = [
  'Software Development',
  'Data & Analytics',
  'AI & Machine Learning',
  'Digital Marketing',
  'UI/UX Design',
  'Finance',
  'HR & Talent',
  'Business & Management',
]

export const CONTACT_SUBJECTS = [
  'Candidate Enquiry',
  'Employer / Corporate Hiring',
  'Membership & Plans',
  'Partnership / Institution',
  'General Query',
]

export const FRIENDLY_DUPLICATE_EMAIL =
  'This email address is already registered. Please use a different email or contact us.'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Mirrors the trigger in supabase/migrations/003: lower(btrim(email)).
export function normalizeEmail(email: unknown): string {
  return String(email ?? '').trim().toLowerCase()
}

export function isEmail(value: unknown): boolean {
  return typeof value === 'string' && EMAIL_RE.test(value.trim())
}

export function isUuid(value: unknown): boolean {
  return typeof value === 'string' && UUID_RE.test(value.trim())
}

export function str(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

export function fieldError(field: string, value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  const s = str(value)
  if (s.length > LIMITS[field]) {
    return `${field} exceeds the ${LIMITS[field]} character limit`
  }
  return null
}

export function requiredError(field: string, value: unknown): string | null {
  const s = str(value)
  if (!s.trim()) return `${field} is required`
  if (s.length > LIMITS[field]) {
    return `${field} exceeds the ${LIMITS[field]} character limit`
  }
  return null
}

// Experience arrives as a number (journey coerces Number(form.exp)) or a
// numeric string. Must be 0..30 and an integer, matching the <input type=number min=0 max=30>.
export function experienceError(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  const num = typeof value === 'number' ? value : Number(str(value))
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0 || num > 30) {
    return 'experience must be a whole number between 0 and 30'
  }
  return null
}

export function enumError(field: string, value: unknown, allowed: string[]): string | null {
  if (value === null || value === undefined || value === '') return null
  const s = str(value)
  if (!allowed.includes(s)) return `${field} is not a supported option`
  return null
}

function validateOptional(field: string, value: unknown, allowed: string[] | null): string | null {
  const len = fieldError(field, value)
  if (len) return len
  if (allowed) {
    const en = enumError(field, value, allowed)
    if (en) return en
  }
  return null
}

export type CandidatePayload = {
  full_name: string
  email: string
  phone: string | null
  education: string | null
  skills: string | null
  experience: number | null
  career_goal: string | null
}

export type ValidationResult<T> = {
  ok: boolean
  honeypot: boolean
  errors: string[]
  data: T
}

function honeypotFilled(body: Record<string, unknown>): boolean {
  return Boolean(str(body.company).trim()) || Boolean(str(body.website).trim())
}

export function validateCandidatePayload(body: Record<string, unknown>): ValidationResult<CandidatePayload> {
  if (honeypotFilled(body)) {
    return { ok: true, honeypot: true, errors: [], data: {} as CandidatePayload }
  }
  const errors: string[] = []
  const req = (field: string, value: unknown) => {
    const e = requiredError(field, value)
    if (e) errors.push(e)
  }
  req('full_name', body.full_name)
  req('email', body.email)
  const email = str(body.email)
  if (email && !isEmail(email)) errors.push('email is not valid')

  const expErr = experienceError(body.experience)
  if (expErr) errors.push(expErr)

  const opt: Array<[string, unknown, string[] | null]> = [
    ['phone', body.phone, null],
    ['education', body.education, EDUCATION_OPTIONS],
    ['skills', body.skills, null],
    ['career_goal', body.career_goal, CAREER_GOAL_OPTIONS],
  ]
  for (const [field, value, allowed] of opt) {
    const e = validateOptional(field, value, allowed)
    if (e) errors.push(e)
  }

  if (errors.length > 0) {
    return { ok: false, honeypot: false, errors, data: {} as CandidatePayload }
  }

  const exp = body.experience === null || body.experience === undefined || str(body.experience) === ''
    ? null
    : Math.round(Number(body.experience))

  return {
    ok: true,
    honeypot: false,
    errors: [],
    data: {
      full_name: str(body.full_name).trim(),
      email: normalizeEmail(body.email),
      phone: str(body.phone).trim() || null,
      education: str(body.education).trim() || null,
      skills: str(body.skills).trim() || null,
      experience: exp,
      career_goal: str(body.career_goal).trim() || null,
    },
  }
}

export type ContactPayload = {
  name: string
  email: string
  phone: string | null
  subject: string | null
  message: string
}

export function validateContactPayload(body: Record<string, unknown>): ValidationResult<ContactPayload> {
  if (honeypotFilled(body)) {
    return { ok: true, honeypot: true, errors: [], data: {} as ContactPayload }
  }
  const errors: string[] = []
  const req = (field: string, value: unknown) => {
    const e = requiredError(field, value)
    if (e) errors.push(e)
  }
  req('name', body.name)
  req('email', body.email)
  req('message', body.message)
  const email = str(body.email)
  if (email && !isEmail(email)) errors.push('email is not valid')

  const phoneErr = validateOptional('phone', body.phone, null)
  if (phoneErr) errors.push(phoneErr)
  const subjectErr = validateOptional('subject', body.subject, CONTACT_SUBJECTS)
  if (subjectErr) errors.push(subjectErr)

  if (errors.length > 0) {
    return { ok: false, honeypot: false, errors, data: {} as ContactPayload }
  }

  return {
    ok: true,
    honeypot: false,
    errors: [],
    data: {
      name: str(body.name).trim(),
      email: normalizeEmail(body.email),
      phone: str(body.phone).trim() || null,
      subject: str(body.subject).trim() || null,
      message: str(body.message).trim(),
    },
  }
}

export type AssessmentPayload = {
  candidate_id: string | null
  candidate_name: string
  education: string | null
  skills: string | null
  experience: number | null
  career_goal: string | null
}

export function validateAssessmentPayload(body: Record<string, unknown>): ValidationResult<AssessmentPayload> {
  if (honeypotFilled(body)) {
    return { ok: true, honeypot: true, errors: [], data: {} as AssessmentPayload }
  }
  const errors: string[] = []
  const req = (field: string, value: unknown) => {
    const e = requiredError(field, value)
    if (e) errors.push(e)
  }
  req('candidate_name', body.candidate_name)
  const candidateId = body.candidate_id === null || body.candidate_id === undefined || str(body.candidate_id) === ''
    ? null
    : str(body.candidate_id)
  if (candidateId && !isUuid(candidateId)) errors.push('candidate_id is not valid')

  const expErr = experienceError(body.experience)
  if (expErr) errors.push(expErr)

  const opt: Array<[string, unknown, string[] | null]> = [
    ['education', body.education, EDUCATION_OPTIONS],
    ['skills', body.skills, null],
    ['career_goal', body.career_goal, CAREER_GOAL_OPTIONS],
  ]
  for (const [field, value, allowed] of opt) {
    const e = validateOptional(field, value, allowed)
    if (e) errors.push(e)
  }

  if (errors.length > 0) {
    return { ok: false, honeypot: false, errors, data: {} as AssessmentPayload }
  }

  const exp = body.experience === null || body.experience === undefined || str(body.experience) === ''
    ? null
    : Math.round(Number(body.experience))

  return {
    ok: true,
    honeypot: false,
    errors: [],
    data: {
      candidate_id: candidateId,
      candidate_name: str(body.candidate_name).trim(),
      education: str(body.education).trim() || null,
      skills: str(body.skills).trim() || null,
      experience: exp,
      career_goal: str(body.career_goal).trim() || null,
    },
  }
}

export type PlacementPayload = {
  candidate_id: string
  candidate_name: string
  career_goal: string | null
  status: string
  stage: string
}

// The journey only ever creates placements at the very first pipeline stage.
// Enforcing exact values server-side prevents arbitrary status/stage writes.
export function validatePlacementPayload(body: Record<string, unknown>): ValidationResult<PlacementPayload> {
  if (honeypotFilled(body)) {
    return { ok: true, honeypot: true, errors: [], data: {} as PlacementPayload }
  }
  const errors: string[] = []
  const req = (field: string, value: unknown) => {
    const e = requiredError(field, value)
    if (e) errors.push(e)
  }
  req('candidate_name', body.candidate_name)
  if (!isUuid(body.candidate_id)) errors.push('candidate_id is not valid')
  if (body.status !== 'Applied') errors.push('status must be "Applied"')
  if (body.stage !== 'Profile created') errors.push('stage must be "Profile created"')
  const goalErr = validateOptional('career_goal', body.career_goal, null)
  if (goalErr) errors.push(goalErr)

  if (errors.length > 0) {
    return { ok: false, honeypot: false, errors, data: {} as PlacementPayload }
  }

  return {
    ok: true,
    honeypot: false,
    errors: [],
    data: {
      candidate_id: str(body.candidate_id),
      candidate_name: str(body.candidate_name).trim(),
      career_goal: str(body.career_goal).trim() || null,
      status: 'Applied',
      stage: 'Profile created',
    },
  }
}

export function safeFileName(name: unknown): string {
  const cleaned = String(name ?? 'resume')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/^\.+/, '')
    .replace(/\s+/g, ' ')
    .trim()
  return (cleaned || 'resume').slice(0, 150)
}

export type ResumeKind = 'pdf' | 'docx' | 'doc'

export function sniffResumeKind(bytes: Uint8Array): ResumeKind | null {
  if (bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return 'pdf'
  }
  if (bytes.length >= 8 && bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) {
    return 'doc'
  }
  if (bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b) {
    return 'docx'
  }
  return null
}

export const RESUME_KIND_MIME: Record<ResumeKind, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  doc: 'application/msword',
}

export type ResumeValidation = { ok: boolean; error: string | null; kind: ResumeKind | null }

// Server-side resume checks: size, extension, declared MIME, and magic-byte
// sniffing (so a renamed .exe/.zip cannot pass as a resume).
export async function validateResumeFile(file: File | null): Promise<ResumeValidation> {
  if (!file) return { ok: false, error: 'A resume file is required.', kind: null }
  if (file.size > MAX_RESUME_BYTES) {
    return { ok: false, error: 'Your resume must be 5 MB or smaller.', kind: null }
  }
  const name = String(file.name || '')
  const dot = name.lastIndexOf('.')
  const ext = dot >= 0 ? '.' + name.slice(dot + 1).toLowerCase() : ''
  if (!RESUME_EXTENSIONS.includes(ext)) {
    return { ok: false, error: 'Only PDF, DOC or DOCX files are allowed.', kind: null }
  }
  if (file.type && file.type !== 'application/octet-stream' && !RESUME_MIME.has(file.type)) {
    return { ok: false, error: 'Only PDF, DOC or DOCX files are allowed.', kind: null }
  }
  const bytes = new Uint8Array(await file.arrayBuffer())
  const kind = sniffResumeKind(bytes)
  if (!kind) {
    return { ok: false, error: 'This file does not look like a valid PDF, DOC or DOCX document.', kind: null }
  }
  return { ok: true, error: null, kind }
}
