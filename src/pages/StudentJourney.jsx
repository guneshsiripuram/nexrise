import { useMemo, useState } from 'react'
import {
  UserPlus,
  CloudUpload,
  BrainCircuit,
  ScanLine,
  TrendingUp,
  Target,
  GraduationCap,
  ShieldCheck,
  Mic,
  Briefcase,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Check,
  BookOpen,
  UserCheck,
  PartyPopper,
  Star,
  Building2,
  RefreshCw,
} from 'lucide-react'
import { supabase, isSupabaseConfigured, insertRow, insertRowAndGet } from '../lib/supabaseClient'
import { scoreFrom, matchPath, growthFor, salaryForecast } from '../lib/scoring'
import { resumeFileError, safeFileName } from '../lib/validation'

const STEPS = [
  { id: 'register', label: 'Register', icon: UserPlus },
  { id: 'resume', label: 'Resume', icon: CloudUpload },
  { id: 'assessment', label: 'Assessment', icon: BrainCircuit },
  { id: 'result', label: 'Result', icon: TrendingUp },
  { id: 'twin', label: 'Digital Twin', icon: UserCheck },
  { id: 'interview', label: 'AI Interview', icon: Mic },
  { id: 'placement', label: 'Training & Placement', icon: Briefcase },
]

const PREFILL = {
  full_name: 'Aarav Sharma',
  email: 'aarav.demo@student.com',
  phone: '+91 98765 43210',
  education: 'B.Tech',
  skills: 'React, SQL, Python, Communication',
  experience: '1',
  career_goal: 'Software Development',
}

const EMPTY_FORM = {
  full_name: '',
  email: '',
  phone: '',
  education: '',
  skills: '',
  experience: '',
  career_goal: '',
}

const INTERVIEW_QUESTIONS = [
  {
    q: 'Tell me a little about yourself.',
    tip: 'Cover your education, your top skills and the career you are building.',
  },
  {
    q: 'Why do you want to build a career in this field?',
    tip: 'Connect your interests, strengths and the impact you want to make.',
  },
  {
    q: 'What is your greatest strength?',
    tip: 'Pick one real skill and give a short example of using it.',
  },
  {
    q: 'Where do you see yourself in five years?',
    tip: 'Show ambition plus a realistic growth plan.',
  },
  {
    q: 'Do you have any questions for us?',
    tip: 'Ask about the role, the team, or the company culture.',
  },
]

const INTERVIEW_FEEDBACK = [
  'Strong introduction. Next time keep it under 60 seconds and end with why you are the right fit.',
  'Great — a clear why. Back it with one concrete project or example.',
  'Good. Quantify it (e.g. "improved load time by 30%") to make it memorable.',
  'Solid ambition. Show the steps you are taking right now to get there.',
  'Excellent — asking questions shows genuine interest. Keep 2-3 ready.',
]

const TRAINING = {
  'Software Engineer': ['Data Structures & Algorithms', 'React + Full-Stack Project', 'Cloud Fundamentals (AWS/GCP)'],
  'Data Analyst': ['SQL Bootcamp', 'Python for Data', 'Power BI Dashboards'],
  'Digital Marketing Specialist': ['SEO & Content Strategy', 'Google Ads Certification', 'Analytics & Reporting'],
  'UI/UX Designer': ['Figma Fundamentals', 'Design Systems', '3 Portfolio Case Studies'],
  'Financial Analyst': ['Excel & Financial Modeling', 'Power BI', 'CFA Level 1 Basics'],
  'HR & Talent Specialist': ['Sourcing & ATS', 'Interviewing Skills', 'HR Analytics'],
  'AI/ML Engineer': ['Python + Machine Learning', 'Deep Learning', 'Deploy 2 ML Models'],
}

const PLACEMENT_STAGES = ['Applied', 'Screening', 'Interview', 'Offer']

const FIELD_STYLES =
  'w-full rounded-xl border border-slate-200 bg-mist/60 px-4 py-3 text-sm text-navy outline-none transition-all focus:border-purple focus:bg-white focus:ring-2 focus:ring-purple/20 placeholder:text-slate-400'

const LABEL_STYLES =
  'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500'

function StepShell({ step, onBack, onNext, nextLabel, nextDisabled, children, footer }) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-xl shadow-navy/5 md:p-10">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-deepblue to-purple text-white">
            <step.icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-lg font-bold text-navy">
              Step {STEPS.indexOf(step) + 1} of {STEPS.length} — {step.label}
            </p>
            <p className="text-xs text-slate-500">{step.sub}</p>
          </div>
        </div>

        <div className="mt-8">{children}</div>

        {(onBack || onNext) && (
          <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-deepblue/20 bg-white px-6 py-3 font-display text-xs font-semibold uppercase tracking-wider text-navy transition-colors hover:border-brightblue hover:text-brightblue"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
            ) : (
              <span />
            )}
            {footer}
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                disabled={nextDisabled}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-purple px-7 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {nextLabel || 'Continue'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function InfoBanner({ tone = 'ok', children }) {
  const tones = {
    ok: 'border-green/20 bg-green/10 text-green',
    warn: 'border-amber-300 bg-amber-50 text-amber-800',
    err: 'border-red-300 bg-red-50 text-red-700',
  }
  return (
    <div className={`mt-4 flex items-start gap-3 rounded-2xl border p-4 text-sm font-medium ${tones[tone]}`}>
      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}

function ErrorBanner({ children }) {
  return (
    <div className="mt-4 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-700">
      <AlertTriangle className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}

function ProgressBar({ index }) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex items-center gap-1 sm:gap-1.5">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex min-w-0 flex-1 flex-col gap-1 sm:gap-1.5">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i <= index ? 'bg-gradient-to-r from-deepblue to-purple' : 'bg-slate-200'
              }`}
            />
            <p
              className={`text-center text-[7px] font-semibold uppercase leading-tight tracking-tight sm:text-[10px] sm:leading-normal sm:tracking-wider ${
                i === index ? 'text-purple' : i < index ? 'text-green' : 'text-slate-400'
              }`}
            >
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ScoreRing({ value, size = 160 }) {
  const r = 60
  const c = 2 * Math.PI * r
  const offset = c - (value / 100) * c
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#E2E8F0" strokeWidth="11" />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="url(#journeyRing)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1)' }}
        />
        <defs>
          <linearGradient id="journeyRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#43A047" />
            <stop offset="100%" stopColor="#663399" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold text-navy">{value}%</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Readiness
        </span>
      </div>
    </div>
  )
}

export default function StudentJourney() {
  const [index, setIndex] = useState(0)
  const [candidateId, setCandidateId] = useState(null)
  const [regForm, setRegForm] = useState({ ...EMPTY_FORM })
  const [regState, setRegState] = useState('idle')
  const [regError, setRegError] = useState('')

  const [resumeFile, setResumeFile] = useState(null)
  const [resumeState, setResumeState] = useState('idle')
  const [resumeError, setResumeError] = useState('')

  const [assessment, setAssessment] = useState(null)
  const [assessState, setAssessState] = useState('idle')
  const [assessError, setAssessError] = useState('')

  const [interview, setInterview] = useState({
    qi: 0,
    answer: '',
    answers: [],
    feedback: '',
    done: false,
  })

  const [placementSaved, setPlacementSaved] = useState(false)
  const [saveState, setSaveState] = useState('idle')
  const [saveError, setSaveError] = useState('')

  const current = STEPS[index]

  const set = (key) => (e) => setRegForm((f) => ({ ...f, [key]: e.target.value }))

  const register = async (e) => {
    e.preventDefault()
    if (regState === 'saving') return
    if (e.target.elements.company?.value) {
      setRegState('saved')
      return
    }
    setRegState('saving')
    setRegError('')
    const result = await insertRowAndGet('candidates', {
      full_name: regForm.full_name,
      email: regForm.email,
      phone: regForm.phone || null,
      education: regForm.education,
      skills: regForm.skills,
      experience: regForm.experience ? Number(regForm.experience) : null,
      career_goal: regForm.career_goal,
    })
    if (result.ok) {
      setCandidateId(result.data.id)
      setRegState('saved')
      setTimeout(() => setIndex(1), 700)
    } else {
      setRegState('error')
      setRegError(result.error)
    }
  }

  const uploadResume = async () => {
    if (!resumeFile) return
    const fileError = resumeFileError(resumeFile)
    if (fileError) {
      setResumeState('error')
      setResumeError(fileError)
      return
    }
    if (!supabase) {
      setResumeState('error')
      setResumeError('Resume storage is not ready on the server yet — you can continue without uploading.')
      return
    }
    setResumeState('uploading')
    setResumeError('')
    const safeName = safeFileName(resumeFile.name)
    const path = `${candidateId}/${Date.now()}-${safeName}`
    const { error: upErr } = await supabase.storage.from('resumes').upload(path, resumeFile)
    if (upErr) {
      setResumeState('error')
      setResumeError('Resume storage is not ready on the server yet — you can continue without uploading.')
      return
    }
    const ins = await insertRow('candidate_resumes', {
      candidate_id: candidateId,
      candidate_name: regForm.full_name,
      original_name: resumeFile.name,
      file_path: path,
      file_size: resumeFile.size,
      mime_type: resumeFile.type,
    })
    if (ins.ok) {
      setResumeState('uploaded')
    } else {
      await supabase.storage.from('resumes').remove([path]).catch(() => {})
      setResumeState('error')
      setResumeError('Your file uploaded but the record could not be saved, so the upload was rolled back. You can continue without it.')
    }
  }

  const runAssessment = () => {
    if (assessState === 'scanning') return
    setAssessState('scanning')
    setAssessError('')
    setTimeout(async () => {
      const skills = regForm.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      const score = scoreFrom({
        education: regForm.education,
        skills,
        experience: regForm.experience,
      })
      const path = matchPath(regForm.career_goal, regForm.full_name)
      const result = { score, path, growth: growthFor(score) }
      setAssessment(result)
      setAssessState('done')
      const ins = await insertRow('career_assessments', {
        candidate_id: candidateId,
        candidate_name: regForm.full_name,
        education: regForm.education,
        skills: skills.join(', '),
        experience: regForm.experience ? Number(regForm.experience) : null,
        career_goal: regForm.career_goal,
        readiness_score: score,
        recommended_career: path.role,
        recommended_skills: path.skills.join(', '),
        recommendation: path.action,
      })
      if (!ins.ok) {
        setAssessError(ins.error)
      }
    }, 2200)
  }

  const skillsList = useMemo(
    () => regForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
    [regForm.skills],
  )

  const twinScores = useMemo(() => {
    if (!assessment) return null
    const s = assessment.score
    return {
      communication: Math.min(95, s + 6),
      leadership: Math.min(90, Math.max(45, s - 4)),
      aiReadiness: s,
      salary: salaryForecast(regForm.experience, assessment.path.role),
    }
  }, [assessment, regForm.experience])

  const submitAnswer = (e) => {
    e.preventDefault()
    const len = interview.answer.trim().length
    const qScore = len >= 40 ? 9 : len >= 18 ? 7 : len >= 8 ? 5 : 4
    const answers = [...interview.answers, qScore]
    const last = interview.qi === INTERVIEW_QUESTIONS.length - 1
    setInterview({
      ...interview,
      answers,
      feedback: INTERVIEW_FEEDBACK[interview.qi],
      done: last,
      qi: last ? interview.qi : interview.qi + 1,
      answer: '',
    })
  }

  const interviewScore = useMemo(() => {
    if (!interview.answers.length) return 0
    const avg = interview.answers.reduce((a, b) => a + b, 0) / interview.answers.length
    return Math.round((avg / 9) * 100)
  }, [interview.answers])

  const savePlacement = async () => {
    if (saveState === 'saving') return
    setSaveState('saving')
    setSaveError('')
    const result = await insertRow('placements', {
      candidate_id: candidateId,
      candidate_name: regForm.full_name,
      career_goal: regForm.career_goal,
      status: 'Applied',
      stage: 'Profile created',
    })
    if (result.ok) {
      setPlacementSaved(true)
      setSaveState('saved')
    } else {
      setSaveState('error')
      setSaveError(result.error)
    }
  }

  const training = assessment ? TRAINING[assessment.path.role] || [] : []

  const reset = () => {
    setIndex(0)
    setCandidateId(null)
    setRegForm({ ...PREFILL })
    setRegState('idle')
    setRegError('')
    setResumeFile(null)
    setResumeState('idle')
    setResumeError('')
    setAssessment(null)
    setAssessState('idle')
    setAssessError('')
    setInterview({ qi: 0, answer: '', answers: [], feedback: '', done: false })
    setPlacementSaved(false)
    setSaveState('idle')
    setSaveError('')
  }

  return (
    <div className="min-h-screen bg-mist">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-purple-soft">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-bold leading-none">
                NexRise <span className="text-purple-soft">Student Journey</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Registration → Resume → Assessment → Twin → Interview → Placement
              </p>
            </div>
          </div>
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to site
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <ProgressBar index={index} />

        {!isSupabaseConfigured && (
          <div className="mx-auto mt-8 w-full max-w-3xl">
            <ErrorBanner>
              The database is not connected. Add your Supabase URL and anon key to the .env file and
              restart the dev server.
            </ErrorBanner>
          </div>
        )}

        <div className="mt-10">
          {/* STEP 1 — REGISTRATION */}
          {current.id === 'register' && (
            <StepShell
              step={current}
              footer={
                <button
                  type="button"
                  onClick={() => setRegForm({ ...PREFILL })}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-purple hover:text-purple-soft"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Prefill demo data
                </button>
              }
            >
              <form onSubmit={register} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  name="company"
                  autoComplete="off"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="hidden"
                />
                <div className="sm:col-span-2">
                  <label htmlFor="j-name" className={LABEL_STYLES}>Full Name</label>
                  <input id="j-name" type="text" required maxLength={100} value={regForm.full_name} onChange={set('full_name')} placeholder="Your full name" className={FIELD_STYLES} />
                </div>
                <div>
                  <label htmlFor="j-email" className={LABEL_STYLES}>Email Address</label>
                  <input id="j-email" type="email" required maxLength={254} value={regForm.email} onChange={set('email')} placeholder="you@example.com" className={FIELD_STYLES} />
                </div>
                <div>
                  <label htmlFor="j-phone" className={LABEL_STYLES}>Phone</label>
                  <input id="j-phone" type="tel" maxLength={20} value={regForm.phone} onChange={set('phone')} placeholder="+91 XXXXX XXXXX" className={FIELD_STYLES} />
                </div>
                <div>
                  <label htmlFor="j-edu" className={LABEL_STYLES}>Education</label>
                  <select id="j-edu" required value={regForm.education} onChange={set('education')} className={FIELD_STYLES}>
                    <option value="" disabled>Select highest qualification</option>
                    {['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'MBA', 'B.Com', 'Diploma', 'Others'].map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="j-exp" className={LABEL_STYLES}>Experience (years)</label>
                  <input id="j-exp" type="number" min="0" max="30" required value={regForm.experience} onChange={set('experience')} placeholder="0" className={FIELD_STYLES} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="j-skills" className={LABEL_STYLES}>Skills</label>
                  <input id="j-skills" type="text" required maxLength={1000} value={regForm.skills} onChange={set('skills')} placeholder="e.g. React, SQL, Communication" className={FIELD_STYLES} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="j-goal" className={LABEL_STYLES}>Career Goal</label>
                  <select id="j-goal" required value={regForm.career_goal} onChange={set('career_goal')} className={FIELD_STYLES}>
                    <option value="" disabled>Select your career goal</option>
                    {['Software Development', 'Data & Analytics', 'AI & Machine Learning', 'Digital Marketing', 'UI/UX Design', 'Finance', 'HR & Talent', 'Business & Management'].map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>

                {regState === 'saved' && (
                  <div className="sm:col-span-2">
                    <InfoBanner>Registration successful! Your AI Career Twin is being created. Moving to your resume…</InfoBanner>
                  </div>
                )}
                {regState === 'error' && (
                  <div className="sm:col-span-2">
                    <ErrorBanner>{regError}</ErrorBanner>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={regState === 'saving'}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-green px-8 py-4 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-green/25 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {regState === 'saving' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Registering…
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" aria-hidden="true" />
                        Register & Continue
                      </>
                    )}
                  </button>
                </div>
              </form>
            </StepShell>
          )}

          {/* STEP 2 — RESUME UPLOAD */}
          {current.id === 'resume' && (
            <StepShell
              step={current}
              onBack={() => setIndex(0)}
              onNext={() => setIndex(2)}
            >
              <div className="flex flex-col items-center gap-5 rounded-2xl border-2 border-dashed border-slate-200 bg-mist/40 p-10 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brightblue/10 text-brightblue">
                  <CloudUpload className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold text-navy">
                    {resumeState === 'uploaded' ? 'Resume uploaded successfully' : 'Upload your resume'}
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                    PDF, DOC or DOCX up to 5 MB. Your resume is stored securely and becomes part of
                    your verified AI Talent Passport.
                  </p>
                </div>
                <input
                  id="j-resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files[0] || null
                    const err = file ? resumeFileError(file) : null
                    if (err) {
                      setResumeFile(null)
                      setResumeError(err)
                    } else {
                      setResumeFile(file)
                      setResumeError('')
                    }
                  }}
                  className="block w-full max-w-md text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-deepblue file:px-5 file:py-2.5 file:text-xs file:font-semibold file:uppercase file:tracking-wider file:text-white hover:file:bg-navy"
                />
                {resumeFile && (
                  <p className="text-xs font-medium text-slate-600">
                    Selected: <span className="font-bold text-navy">{resumeFile.name}</span> (
                    {Math.round(resumeFile.size / 1024)} KB)
                  </p>
                )}
                <button
                  type="button"
                  onClick={uploadResume}
                  disabled={!resumeFile || resumeState === 'uploading'}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-brightblue px-8 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-brightblue/25 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resumeState === 'uploading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <CloudUpload className="h-4 w-4" aria-hidden="true" />
                      Upload Resume
                    </>
                  )}
                </button>
                {resumeState === 'uploaded' && (
                  <InfoBanner>
                    Your resume is stored and linked to your profile.
                  </InfoBanner>
                )}
                {resumeState === 'error' && (
                  <ErrorBanner>{resumeError}</ErrorBanner>
                )}
              </div>
            </StepShell>
          )}

          {/* STEP 3 — ASSESSMENT */}
          {current.id === 'assessment' && (
            <StepShell step={current} onBack={() => setIndex(1)}>
              {assessState === 'done' && assessment ? (
                <div className="flex flex-col items-center gap-5 py-6 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green/10 text-green">
                    <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-xl font-bold text-navy">Assessment complete</p>
                    <p className="mt-1 text-sm text-slate-500">
                      Your readiness score of <span className="font-bold text-green">{assessment.score}%</span> is
                      ready. Let&apos;s see your result.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIndex(3)}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-purple px-8 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all hover:-translate-y-0.5"
                  >
                    View Assessment Result
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {assessError && (
                    <div className="w-full">
                      <ErrorBanner>
                        Your assessment result was generated, but it could not be saved to your
                        profile. {assessError}
                      </ErrorBanner>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-6">
                  <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      ['Name', regForm.full_name],
                      ['Education', regForm.education],
                      ['Experience', `${regForm.experience} yr(s)`],
                      ['Skills', `${skillsList.length} listed`],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-2xl border border-slate-100 bg-mist/40 p-4 text-center">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{k}</p>
                        <p className="mt-1 truncate text-sm font-semibold text-navy">{v}</p>
                      </div>
                    ))}
                  </div>
                  {assessState === 'scanning' ? (
                    <div className="flex flex-col items-center gap-4 py-6">
                      <div className="relative w-full max-w-sm rounded-2xl border border-purple/20 bg-white p-6 shadow-lg">
                        <div
                          className="pointer-events-none absolute inset-x-4 h-1 rounded-full bg-gradient-to-r from-transparent via-purple to-transparent shadow-[0_0_14px_2px_rgba(102,51,153,0.6)] animate-scan"
                          aria-hidden="true"
                        />
                        {[70, 50, 85, 40].map((w, i) => (
                          <div key={i} className="mb-3 space-y-1.5">
                            <div className="h-2.5 rounded-full bg-slate-100" style={{ width: '80%' }} />
                            <div className="h-2.5 rounded-full bg-slate-100" style={{ width: `${w}%` }} />
                          </div>
                        ))}
                        <p className="flex items-center gap-2 pt-2 text-xs font-semibold uppercase tracking-wider text-purple">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          AI scanning your profile…
                        </p>
                      </div>
                      <p className="text-xs text-slate-500">
                        Analyzing education, skills and experience to build your readiness score.
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={runAssessment}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-deepblue via-purple to-purple px-10 py-4 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all hover:-translate-y-0.5"
                    >
                      <ScanLine className="h-4 w-4" aria-hidden="true" />
                      Analyze My Career
                    </button>
                  )}
                </div>
              )}
            </StepShell>
          )}

          {/* STEP 4 — RESULT */}
          {current.id === 'result' && assessment && (
            <StepShell
              step={current}
              onBack={() => setIndex(2)}
              onNext={() => setIndex(4)}
              nextLabel="Build My Digital Twin"
            >
              <div className="flex flex-col items-center gap-6">
                <div className="flex flex-col items-center gap-5 rounded-2xl border border-slate-100 bg-mist/40 p-8 sm:flex-row sm:gap-8">
                  <ScoreRing value={assessment.score} />
                  <div className="text-center sm:text-left">
                    <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-purple sm:justify-start">
                      <BrainCircuit className="h-4 w-4" aria-hidden="true" />
                      AI Career Readiness
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      Based on your education, skills and experience.
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                      <span className="rounded-full bg-green/10 px-3 py-1 text-xs font-semibold text-green">
                        Growth: {assessment.growth}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid w-full gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <Target className="h-4 w-4 text-brightblue" aria-hidden="true" />
                      Recommended Career
                    </p>
                    <p className="mt-2 font-display text-lg font-bold text-navy">{assessment.path.role}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:col-span-2">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <GraduationCap className="h-4 w-4 text-green" aria-hidden="true" />
                      Recommended Skills
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {assessment.path.skills.map((s) => (
                        <span key={s} className="rounded-full border border-purple/20 bg-purple/5 px-3 py-1 text-xs font-semibold text-purple">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex w-full items-start gap-3 rounded-2xl border border-green/20 bg-green/10 p-5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-green" aria-hidden="true" />
                  <p className="text-sm text-green">
                    <span className="font-bold">Recommended Action: </span>
                    {assessment.path.action}
                  </p>
                </div>
              </div>
            </StepShell>
          )}

          {/* STEP 5 — DIGITAL TWIN */}
          {current.id === 'twin' && assessment && twinScores && (
            <StepShell
              step={current}
              onBack={() => setIndex(3)}
              onNext={() => setIndex(5)}
              nextLabel="Start AI Interview"
            >
              <div className="overflow-hidden rounded-[2rem] border border-slate-100 bg-gradient-to-br from-deepblue via-navy to-navy text-white shadow-xl">
                <div className="flex items-center justify-between border-b border-white/10 p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple to-brightblue font-display text-sm font-bold">
                      {regForm.full_name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                    </span>
                    <div>
                      <p className="font-display text-lg font-bold">{regForm.full_name}</p>
                      <p className="text-xs text-slate-300">
                        AI Career Digital Twin · {regForm.education} · {assessment.path.role}
                      </p>
                    </div>
                  </div>
                  <span className="hidden rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gold sm:block">
                    ★ Verified Twin
                  </span>
                </div>

                <div className="grid gap-6 p-6 md:grid-cols-2">
                  <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-6">
                    <ScoreRing value={twinScores.aiReadiness} />
                    <div className="text-center">
                      <p className="text-sm font-semibold">AI Readiness Score</p>
                      <p className="mt-1 text-xs text-slate-300">
                        {assessment.growth} growth trajectory
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div>
                      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                        <UserCheck className="h-4 w-4 text-green-soft" aria-hidden="true" />
                        Skills on Profile
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {skillsList.map((s) => (
                          <span key={s} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-100">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    {[
                      ['Communication Score', twinScores.communication],
                      ['Leadership Score', twinScores.leadership],
                    ].map(([label, val]) => (
                      <div key={label}>
                        <div className="flex items-center justify-between text-xs">
                          <p className="font-semibold uppercase tracking-wider text-slate-300">{label}</p>
                          <p className="font-bold text-green-soft">{val}%</p>
                        </div>
                        <div className="mt-1.5 h-2 rounded-full bg-white/10">
                          <div className="h-2 rounded-full bg-gradient-to-r from-green to-green-soft" style={{ width: `${val}%` }} />
                        </div>
                      </div>
                    ))}
                    <div className="rounded-2xl border border-gold/30 bg-gold/10 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gold">Salary Forecast</p>
                      <p className="mt-1 font-display text-2xl font-bold text-gold">{twinScores.salary}</p>
                      <p className="text-xs text-slate-300">Projected annual CTC for {assessment.path.role}</p>
                    </div>
                  </div>
                </div>
              </div>
            </StepShell>
          )}

          {/* STEP 6 — STATIC AI INTERVIEWER */}
          {current.id === 'interview' && (
            <StepShell
              step={current}
              onBack={() => setIndex(4)}
              onNext={() => setIndex(6)}
              nextLabel="Training & Placement"
              nextDisabled={!interview.done}
            >
              {!interview.done ? (
                <form onSubmit={submitAnswer}>
                  <div className="rounded-2xl border border-slate-100 bg-mist/40 p-6">
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Mic className="h-4 w-4 text-purple" aria-hidden="true" />
                        Static AI Interviewer
                      </p>
                      <span className="rounded-full bg-purple/10 px-3 py-1 text-xs font-bold text-purple">
                        Question {interview.qi + 1} / {INTERVIEW_QUESTIONS.length}
                      </span>
                    </div>
                    <p className="mt-4 font-display text-xl font-bold text-navy">
                      {interview.qi === 1 && regForm.career_goal
                        ? INTERVIEW_QUESTIONS[1].q.replace('this field', regForm.career_goal)
                        : INTERVIEW_QUESTIONS[interview.qi].q}
                    </p>
                    <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 flex-none text-purple" aria-hidden="true" />
                      {INTERVIEW_QUESTIONS[interview.qi].tip}
                    </p>
                    <textarea
                      value={interview.answer}
                      onChange={(e) => setInterview((s) => ({ ...s, answer: e.target.value }))}
                      required
                      rows="4"
                      placeholder="Type your spoken answer here…"
                      className={`mt-4 w-full rounded-xl border bg-white px-4 py-3 text-sm text-navy outline-none transition-all focus:border-purple focus:ring-2 focus:ring-purple/20 ${interview.feedback ? 'pointer-events-none opacity-60' : 'border-slate-200'}`}
                    />
                    {!interview.feedback && (
                      <button
                        type="submit"
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-purple px-7 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all hover:-translate-y-0.5"
                      >
                        Submit Answer
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <div className="flex flex-col items-center gap-5 py-4 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple/10 text-purple">
                    <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-xl font-bold text-navy">Interview complete</p>
                    <p className="mt-1 text-sm text-slate-500">
                      You answered all {INTERVIEW_QUESTIONS.length} questions.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-mist/40 px-6 py-4">
                    <span className="font-display text-3xl font-bold text-purple">{interviewScore}%</span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      AI Interview
                      <br />
                      Performance
                    </span>
                  </div>
                </div>
              )}

              {interview.feedback && (
                <div className="mt-4">
                  <InfoBanner tone="ok">
                    <span className="font-bold">AI Feedback: </span>
                    {interview.feedback}
                  </InfoBanner>
                  {!interview.done && (
                    <button
                      type="button"
                      onClick={() => setInterview((s) => ({ ...s, feedback: '' }))}
                      className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-purple hover:text-purple-soft"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      Next question
                    </button>
                  )}
                </div>
              )}
            </StepShell>
          )}

          {/* STEP 7 — TRAINING & PLACEMENT */}
          {current.id === 'placement' && (
            <StepShell
              step={current}
              onBack={() => setIndex(5)}
              onNext={placementSaved ? undefined : savePlacement}
              nextLabel={placementSaved ? undefined : 'Complete My Journey'}
              nextDisabled={saveState === 'saving'}
              footer={
                placementSaved ? (
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-deepblue/20 bg-white px-6 py-3 font-display text-xs font-semibold uppercase tracking-wider text-navy transition-colors hover:border-green hover:text-green"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Start a new journey
                  </button>
                ) : null
              }
            >
              <div className="flex flex-col gap-6">
                <div>
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <BookOpen className="h-4 w-4 text-green" aria-hidden="true" />
                    AI Learning Plan — {assessment.path.role}
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {training.map((m, i) => (
                      <div key={m} className="rounded-2xl border border-slate-100 bg-mist/40 p-5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-green/10 font-display text-sm font-bold text-green">
                          {i + 1}
                        </span>
                        <p className="mt-3 text-sm font-semibold text-navy">{m}</p>
                        <p className="mt-1 text-xs text-slate-500">NexRise skilling track</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Building2 className="h-4 w-4 text-brightblue" aria-hidden="true" />
                    Placement Journey
                  </p>
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-0">
                    {PLACEMENT_STAGES.map((s, i) => (
                      <div key={s} className="flex flex-1 items-center">
                        <div className="flex flex-col items-center gap-1.5">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${
                              i === 0
                                ? 'bg-gradient-to-r from-deepblue to-green text-white shadow-md shadow-green/30'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {i === 0 ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
                          </span>
                          <span className={`text-[10px] font-semibold uppercase tracking-wider ${i === 0 ? 'text-green' : 'text-slate-400'}`}>
                            {s}
                          </span>
                        </div>
                        {i < PLACEMENT_STAGES.length - 1 && (
                          <div className={`mx-2 mb-5 h-0.5 flex-1 rounded-full sm:mb-6 ${i === 0 ? 'bg-green/40' : 'bg-slate-200'}`} />
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 rounded-xl bg-mist/60 p-3 text-center text-xs text-slate-500">
                    Your profile is now <span className="font-bold text-green">Applied</span>. NexRise
                    career advisors will match you with hiring partners and schedule your screening.
                  </p>
                </div>

                {saveState === 'saved' && placementSaved && (
                  <div className="flex flex-col items-center gap-4 rounded-2xl border border-green/25 bg-gradient-to-br from-green/10 to-white p-8 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green/15 text-green">
                      <PartyPopper className="h-8 w-8" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-2xl font-bold text-navy">Your journey is complete!</p>
                      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                        Registration, resume, assessment, digital twin, AI interview and placement
                        profile — all saved to your NexRise record and visible live on the admin
                        dashboard.
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <a
                        href="/admin"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-purple px-7 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all hover:-translate-y-0.5"
                      >
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        View Admin Dashboard
                      </a>
                      <button
                        type="button"
                        onClick={reset}
                        className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-deepblue/20 bg-white px-7 py-3 font-display text-xs font-semibold uppercase tracking-wider text-navy transition-colors hover:border-green hover:text-green"
                      >
                        <Star className="h-4 w-4" aria-hidden="true" />
                        Start a new journey
                      </button>
                    </div>
                  </div>
                )}
                {saveState === 'error' && <ErrorBanner>{saveError}</ErrorBanner>}
              </div>
            </StepShell>
          )}
        </div>
      </main>
    </div>
  )
}
