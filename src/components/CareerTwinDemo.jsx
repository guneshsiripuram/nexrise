import { useState } from 'react'
import {
  BrainCircuit,
  ScanLine,
  TrendingUp,
  Target,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  Loader2,
  CloudUpload,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'
import { insertRow } from '../lib/supabaseClient'
import { SectionHeading } from './ui'
import ScrollReveal from './ScrollReveal'

const CAREER_PATHS = {
  'software': {
    role: 'Software Engineer',
    skills: ['React', 'SQL', 'Data Structures', 'Cloud Computing'],
    action: 'Improve DSA and build 2 production-level projects.',
  },
  'data': {
    role: 'Data Analyst',
    skills: ['SQL', 'Python', 'Power BI', 'Statistics'],
    action: 'Master SQL and build a portfolio of 3 data dashboards.',
  },
  'marketing': {
    role: 'Digital Marketing Specialist',
    skills: ['SEO', 'Google Ads', 'Content Strategy', 'Analytics'],
    action: 'Run 2 live campaigns and earn Google Ads certification.',
  },
  'design': {
    role: 'UI/UX Designer',
    skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
    action: 'Create 3 case studies and a polished design portfolio.',
  },
  'finance': {
    role: 'Financial Analyst',
    skills: ['Excel', 'Financial Modeling', 'Power BI', 'CFA Basics'],
    action: 'Complete financial modeling and prepare for 2 internships.',
  },
  'hr': {
    role: 'HR & Talent Specialist',
    skills: ['Sourcing', 'ATS Tools', 'Interviewing', 'HR Analytics'],
    action: 'Earn HR certification and build your recruiting portfolio.',
  },
  'ai': {
    role: 'AI/ML Engineer',
    skills: ['Python', 'Machine Learning', 'Deep Learning', 'LLMs'],
    action: 'Deploy 2 ML models and complete a hands-on AI project.',
  },
}

const DEFAULT_PATH = {
  role: 'Software Engineer',
  skills: ['React', 'SQL', 'Data Structures', 'Cloud Computing'],
  action: 'Improve DSA and build 2 production-level projects.',
}

function scoreFrom({ education, skills, experience }) {
  let score = 55
  const eduMap = {
    'B.Tech': 10,
    'M.Tech': 14,
    'B.Sc': 7,
    'M.Sc': 10,
    'BCA': 7,
    'MCA': 11,
    'MBA': 9,
    'Diploma': 5,
    'B.Com': 6,
    'Others': 5,
  }
  score += eduMap[education] ?? 5
  const skillCount = skills.length
  score += Math.min(skillCount, 6) * 3
  const expNum = parseInt(experience, 10) || 0
  score += Math.min(expNum, 6) * 2
  return Math.max(42, Math.min(96, score))
}

function matchPath(goal, role) {
  const text = `${goal} ${role}`.toLowerCase()
  const found = Object.keys(CAREER_PATHS).find((key) => text.includes(key))
  return CAREER_PATHS[found] || DEFAULT_PATH
}

function ProgressRing({ value }) {
  const r = 64
  const c = 2 * Math.PI * r
  const offset = c - (value / 100) * c
  return (
    <div className="relative h-44 w-44">
      <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
        <circle
          cx="75"
          cy="75"
          r={r}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="10"
        />
        <circle
          cx="75"
          cy="75"
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.22,1,0.36,1)' }}
        />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#43A047" />
            <stop offset="100%" stopColor="#663399" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-bold text-navy">{value}%</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Readiness
        </span>
      </div>
    </div>
  )
}

const FIELD_STYLES =
  'w-full rounded-xl border border-slate-200 bg-mist/60 px-4 py-3 text-sm text-navy outline-none transition-all focus:border-purple focus:bg-white focus:ring-2 focus:ring-purple/20 placeholder:text-slate-400'

export default function CareerTwinDemo() {
  const [form, setForm] = useState({
    name: '',
    education: '',
    skills: '',
    experience: '',
    goal: '',
  })
  const [phase, setPhase] = useState('idle') // idle | scanning | done
  const [result, setResult] = useState(null)
  const [saveState, setSaveState] = useState('idle') // idle | saving | saved | error
  const [saveError, setSaveError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const analyze = (e) => {
    e.preventDefault()
    if (phase === 'scanning') return
    setPhase('scanning')
    setSaveState('idle')
    setSaveError('')
    setTimeout(() => {
      const skills = form.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      const score = scoreFrom({
        education: form.education,
        skills,
        experience: form.experience,
      })
      const path = matchPath(form.goal, form.name)
      const growth = score >= 75 ? 'High' : score >= 55 ? 'Medium' : 'Steady'
      setResult({ score, path, growth })
      setPhase('done')
      saveAssessment({
        candidate_name: form.name,
        education: form.education,
        skills: skills.join(', '),
        experience: form.experience ? Number(form.experience) : null,
        career_goal: form.goal,
        readiness_score: score,
        recommended_career: path.role,
        recommended_skills: path.skills.join(', '),
        recommendation: path.action,
      })
    }, 2400)
  }

  const saveAssessment = async (payload) => {
    setSaveState('saving')
    const result = await insertRow('career_assessments', payload)
    if (result.ok) {
      setSaveState('saved')
    } else {
      setSaveState('error')
      setSaveError(result.error)
    }
  }

  const reset = () => {
    setForm({ name: '', education: '', skills: '', experience: '', goal: '' })
    setResult(null)
    setPhase('idle')
    setSaveState('idle')
    setSaveError('')
  }

  return (
    <section id="career-twin" className="relative overflow-hidden bg-white py-20 md:py-28">
      <div
        className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-green/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-40 bottom-1/4 h-96 w-96 rounded-full bg-purple/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="AI Career Demo"
          title="Discover Your AI Career Twin"
          subtitle="Answer a few questions and watch your AI Career Digital Twin generate a live readiness analysis."
        />

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <ScrollReveal>
            <form
              onSubmit={analyze}
              className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-xl shadow-navy/5 md:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple/10 text-purple">
                  <BrainCircuit className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-navy">
                    Build Your Digital Twin
                  </h3>
                  <p className="text-xs text-slate-500">
                    AI scans your profile instantly
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4">
                <div>
                  <label htmlFor="twin-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Name
                  </label>
                  <input
                    id="twin-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={set('name')}
                    placeholder="Your full name"
                    className={FIELD_STYLES}
                  />
                </div>
                <div>
                  <label htmlFor="twin-edu" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Education
                  </label>
                  <select
                    id="twin-edu"
                    required
                    value={form.education}
                    onChange={set('education')}
                    className={FIELD_STYLES}
                  >
                    <option value="" disabled>
                      Select your highest qualification
                    </option>
                    {['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'MBA', 'B.Com', 'Diploma', 'Others'].map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="twin-skills" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Skills
                  </label>
                  <input
                    id="twin-skills"
                    type="text"
                    required
                    value={form.skills}
                    onChange={set('skills')}
                    placeholder="e.g. React, SQL, Communication"
                    className={FIELD_STYLES}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="twin-exp" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Experience (years)
                    </label>
                    <input
                      id="twin-exp"
                      type="number"
                      min="0"
                      max="20"
                      required
                      value={form.experience}
                      onChange={set('experience')}
                      placeholder="0"
                      className={FIELD_STYLES}
                    />
                  </div>
                  <div>
                    <label htmlFor="twin-goal" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Career Goal
                    </label>
                    <select
                      id="twin-goal"
                      required
                      value={form.goal}
                      onChange={set('goal')}
                      className={FIELD_STYLES}
                    >
                      <option value="" disabled>
                        Select your goal
                      </option>
                      {['Software Development', 'Data & Analytics', 'AI & Machine Learning', 'Digital Marketing', 'UI/UX Design', 'Finance', 'HR & Talent'].map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={phase === 'scanning'}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deepblue via-purple to-purple px-8 py-4 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-purple/40 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {phase === 'scanning' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analyzing Career...
                  </>
                ) : (
                  <>
                    <ScanLine className="h-4 w-4" aria-hidden="true" />
                    Analyze My Career
                  </>
                )}
              </button>
            </form>
          </ScrollReveal>

          <ScrollReveal delay={150}>
            <div className="flex h-full flex-col rounded-[2rem] border border-slate-100 bg-gradient-to-b from-mist to-white p-6 shadow-xl shadow-navy/5 md:p-8">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-navy">
                  AI Career Analysis
                </h3>
                {phase === 'done' && (
                  <button
                    type="button"
                    onClick={reset}
                    className="text-xs font-semibold text-purple hover:text-purple-soft"
                  >
                    Run again
                  </button>
                )}
              </div>

              {phase === 'idle' && (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 py-14 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple/10 text-purple animate-float">
                    <ScanLine className="h-8 w-8" aria-hidden="true" />
                  </span>
                  <p className="max-w-xs text-sm text-slate-500">
                    Fill in your details and press{' '}
                    <span className="font-semibold text-navy">
                      Analyze My Career
                    </span>{' '}
                    to generate your live AI readiness report.
                  </p>
                </div>
              )}

              {phase === 'scanning' && (
                <div className="relative flex flex-1 flex-col items-center justify-center gap-6 overflow-hidden py-14">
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
                      AI scanning your profile...
                    </p>
                  </div>
                </div>
              )}

              {phase === 'done' && result && (
                <div className="mt-4 flex flex-1 flex-col gap-5">
                  <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:flex-row sm:gap-6">
                    <ProgressRing value={result.score} />
                    <div className="flex-1 text-center sm:text-left">
                      <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-purple sm:justify-start">
                        <BrainCircuit className="h-4 w-4" aria-hidden="true" />
                        AI Career Readiness
                      </p>
                      <p className="mt-2 text-sm text-slate-500">
                        Based on your education, skills and experience.
                      </p>
                      <div className="mt-3 flex justify-center gap-2 sm:justify-start">
                        <span className="rounded-full bg-green/10 px-3 py-1 text-xs font-semibold text-green">
                          Growth: {result.growth}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <Target className="h-4 w-4 text-brightblue" aria-hidden="true" />
                      Recommended Career
                    </p>
                    <p className="mt-2 font-display text-xl font-bold text-navy">
                      {result.path.role}
                    </p>

                    <p className="mt-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <GraduationCap className="h-4 w-4 text-green" aria-hidden="true" />
                      Recommended Skills
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {result.path.skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-full border border-purple/20 bg-purple/5 px-3 py-1.5 text-xs font-semibold text-purple"
                        >
                          {s}
                        </span>
                      ))}
                    </div>

                    <p className="mt-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-green" aria-hidden="true" />
                      Recommended Action
                    </p>
                    <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
                      <TrendingUp className="mt-0.5 h-4 w-4 flex-none text-green" aria-hidden="true" />
                      {result.path.action}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    {saveState === 'saving' && (
                      <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <CloudUpload className="h-4 w-4 animate-pulse text-brightblue" aria-hidden="true" />
                        Saving your assessment to your NexRise profile...
                      </p>
                    )}
                    {saveState === 'saved' && (
                      <p className="flex items-center gap-2 rounded-xl border border-green/20 bg-green/10 px-3 py-2 text-xs font-semibold text-green">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Assessment saved to your NexRise profile.
                      </p>
                    )}
                    {saveState === 'error' && (
                      <p className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                        <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
                        Your assessment could not be saved. {saveError}
                      </p>
                    )}
                    <a
                      href="#membership"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-green px-7 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-green/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-green/35"
                    >
                      Unlock Your Full AI Twin
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
