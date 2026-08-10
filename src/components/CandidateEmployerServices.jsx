import { useEffect, useState } from 'react'
import {
  UserRound,
  Compass,
  Mic,
  FileText,
  Handshake,
  BookOpen,
  Users,
  UserSearch,
  ClipboardList,
  HeartPulse,
  GitBranch,
  BarChart3,
  BadgeCheck,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { SectionHeading } from './ui'
import ScrollReveal from './ScrollReveal'

const CANDIDATE_SERVICES = [
  { label: 'Personal AI Mentor', icon: UserRound, color: 'text-green bg-green/10' },
  { label: 'AI Career Advisor', icon: Compass, color: 'text-green bg-green/10' },
  { label: 'AI Interview Simulator', icon: Mic, color: 'text-green bg-green/10' },
  { label: 'AI Resume Optimizer', icon: FileText, color: 'text-green bg-green/10' },
  { label: 'AI Salary Negotiator', icon: Handshake, color: 'text-green bg-green/10' },
  { label: 'AI Learning Recommender', icon: BookOpen, color: 'text-green bg-green/10' },
  { label: 'AI Networking Assistant', icon: Users, color: 'text-green bg-green/10' },
]

const EMPLOYER_SERVICES = [
  { label: 'AI Recruiter', icon: UserSearch, color: 'text-brightblue bg-brightblue/10' },
  { label: 'AI Workforce Planner', icon: ClipboardList, color: 'text-brightblue bg-brightblue/10' },
  { label: 'AI Retention Predictor', icon: HeartPulse, color: 'text-brightblue bg-brightblue/10' },
  { label: 'AI Succession Planner', icon: GitBranch, color: 'text-brightblue bg-brightblue/10' },
  { label: 'Hiring Analytics', icon: BarChart3, color: 'text-brightblue bg-brightblue/10' },
  { label: 'Verified Talent Pool Access', icon: BadgeCheck, color: 'text-brightblue bg-brightblue/10' },
]

export default function CandidateEmployerServices() {
  const [tab, setTab] = useState('candidate')

  useEffect(() => {
    const syncTab = () => {
      const hash = window.location.hash
      if (hash === '#employers') setTab('employer')
      if (hash === '#candidates') setTab('candidate')
    }
    syncTab()
    window.addEventListener('hashchange', syncTab)
    return () => window.removeEventListener('hashchange', syncTab)
  }, [])

  const isCandidate = tab === 'candidate'
  const list = isCandidate ? CANDIDATE_SERVICES : EMPLOYER_SERVICES

  return (
    <section id="candidates" className="bg-mist py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="For Everyone"
          title="Candidate & Employer Services"
          subtitle="One AI ecosystem, two powerful partners — built for the talent and the companies that hire them."
        />

        <ScrollReveal>
          <div
            className="mx-auto mb-10 flex w-full max-w-md rounded-full border border-slate-200 bg-white p-1.5 shadow-sm"
            role="tablist"
            aria-label="Choose side"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isCandidate}
              onClick={() => setTab('candidate')}
              className={`flex-1 rounded-full px-5 py-3 font-display text-sm font-semibold transition-all duration-300 ${
                isCandidate
                  ? 'bg-gradient-to-r from-deepblue to-purple text-white shadow-md'
                  : 'text-slate-600 hover:text-navy'
              }`}
            >
              For Candidates
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isCandidate}
              onClick={() => setTab('employer')}
              className={`flex-1 rounded-full px-5 py-3 font-display text-sm font-semibold transition-all duration-300 ${
                !isCandidate
                  ? 'bg-gradient-to-r from-deepblue to-brightblue text-white shadow-md'
                  : 'text-slate-600 hover:text-navy'
              }`}
            >
              For Employers
            </button>
          </div>
        </ScrollReveal>

        <div
          id="employers"
          className="grid scroll-mt-24 items-center gap-10 rounded-[2rem] border border-slate-100 bg-white p-6 shadow-xl shadow-navy/5 md:p-10 lg:grid-cols-2 lg:gap-14"
        >
          <div className="order-2 lg:order-1">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ring-1 ${
                isCandidate
                  ? 'bg-green/10 text-green ring-green/25'
                  : 'bg-brightblue/10 text-brightblue ring-brightblue/25'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {isCandidate ? 'Candidate Side' : 'Employer Side'}
            </span>
            <h3 className="mt-4 font-display text-2xl font-bold text-navy md:text-3xl">
              {isCandidate ? 'Your AI Career Partner' : 'Your AI Hiring Partner'}
            </h3>
            <p className="mt-3 max-w-lg leading-relaxed text-slate-600">
              {isCandidate
                ? 'An intelligent career companion that understands your skills, goals, performance and career growth.'
                : 'An intelligent hiring command center designed to identify, evaluate and retain the right talent.'}
            </p>

            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {list.map((s) => (
                <li key={s.label}>
                  <a
                    href={isCandidate ? '#/journey' : '#contact'}
                    className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-mist/60 p-3 transition-all hover:border-slate-200 hover:bg-white hover:shadow-md"
                  >
                    <span
                      className={`flex h-9 w-9 flex-none items-center justify-center rounded-xl ${s.color}`}
                    >
                      <s.icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-medium text-navy">{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>

            <a
              href={isCandidate ? '#/journey' : '#contact'}
              className={`mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${
                isCandidate
                  ? 'bg-gradient-to-r from-deepblue to-green shadow-green/25 hover:shadow-green/35'
                  : 'bg-gradient-to-r from-deepblue to-brightblue shadow-brightblue/25 hover:shadow-brightblue/35'
              }`}
            >
              {isCandidate ? 'For Candidates' : 'For Employers'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="order-1 lg:order-2">
            <ScrollReveal>
              <div
                className={`relative mx-auto flex aspect-square max-w-md items-center justify-center rounded-[2rem] ${
                  isCandidate
                    ? 'bg-gradient-to-br from-green/10 via-mist to-white'
                    : 'bg-gradient-to-br from-brightblue/10 via-mist to-white'
                }`}
              >
                <div
                  className={`absolute inset-6 rounded-[2rem] border-2 border-dashed ${
                    isCandidate ? 'border-green/25' : 'border-brightblue/25'
                  } animate-spin-slow`}
                  aria-hidden="true"
                />
                <div
                  className={`relative flex aspect-square w-48 items-center justify-center rounded-full shadow-2xl sm:w-56 ${
                    isCandidate
                      ? 'bg-gradient-to-br from-green to-deepblue shadow-green/30'
                      : 'bg-gradient-to-br from-brightblue to-deepblue shadow-brightblue/30'
                  }`}
                >
                  <div className="absolute inset-1.5 rounded-full border border-white/25" />
                  <div className="text-center">
                    <p className="font-display whitespace-pre-line text-base font-bold uppercase leading-snug text-white">
                      {isCandidate
                        ? 'Your AI\nCareer Partner'
                        : 'Your AI\nHiring Partner'}
                    </p>
                  </div>
                </div>

                {list.slice(0, 4).map((s, i) => {
                  const angle = [-70, -20, 20, 70][i]
                  const rad = (angle * Math.PI) / 180
                  return (
                    <div
                      key={s.label}
                      className="absolute hidden sm:block"
                      style={{
                        left: `${50 + 40 * Math.cos(rad)}%`,
                        top: `${50 + 40 * Math.sin(rad)}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                    >
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl border bg-white shadow-lg backdrop-blur ${s.color}`}
                      >
                        <s.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                  )
                })}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  )
}
