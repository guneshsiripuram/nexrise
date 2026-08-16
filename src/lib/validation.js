export const LIMITS = {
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

export const PUBLIC_TEXT_FIELDS = {
  candidates: ['full_name', 'email', 'phone', 'education', 'skills', 'career_goal'],
  contact_submissions: ['name', 'email', 'phone', 'subject', 'message'],
  career_assessments: [
    'candidate_name',
    'education',
    'skills',
    'career_goal',
    'recommended_career',
    'recommended_skills',
    'recommendation',
  ],
  candidate_resumes: ['candidate_name', 'original_name', 'file_path', 'mime_type'],
}

export function payloadLengthError(table, row) {
  const fields = PUBLIC_TEXT_FIELDS[table] || []
  for (const field of fields) {
    const value = row[field]
    if (typeof value === 'string' && value.length > LIMITS[field]) {
      return `${field} exceeds the ${LIMITS[field]} character limit`
    }
  }
  return null
}

export const MAX_RESUME_BYTES = 5 * 1024 * 1024

const RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx']

const RESUME_MIME = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-word',
])

export function resumeFileError(file) {
  if (!file) return 'Please choose a resume file.'
  if (file.size > MAX_RESUME_BYTES) return 'Your resume must be 5 MB or smaller.'
  const dot = file.name.lastIndexOf('.')
  const ext = dot >= 0 ? '.' + file.name.slice(dot + 1).toLowerCase() : ''
  if (!RESUME_EXTENSIONS.includes(ext)) return 'Only PDF, DOC or DOCX files are allowed.'
  if (file.type && file.type !== 'application/octet-stream' && !RESUME_MIME.has(file.type)) {
    return 'Only PDF, DOC or DOCX files are allowed.'
  }
  return null
}

export function safeFileName(name) {
  const cleaned = String(name || 'resume')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/^\.+/, '')
    .replace(/\s+/g, ' ')
    .trim()
  return (cleaned || 'resume').slice(0, 150)
}
