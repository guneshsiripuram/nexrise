import { useState } from 'react'
import {
  Rocket,
  BadgeCheck,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  UserPlus,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react'
import { insertRow } from '../lib/supabaseClient'
import { SectionHeading } from './ui'
import ScrollReveal from './ScrollReveal'

const PERKS = [
  { icon: BadgeCheck, text: 'Verified AI Talent Passport' },
  { icon: Sparkles, text: 'Personal AI Career Mentor' },
  { icon: TrendingUp, text: 'Priority placement support' },
  { icon: ShieldCheck, text: 'Lifetime career support' },
]

const FIELD_STYLES =
  'w-full rounded-xl border border-slate-200 bg-mist/60 px-4 py-3 text-sm text-navy outline-none transition-all focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 placeholder:text-slate-400'

const LABEL_STYLES =
  'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500'

const INITIAL = {
  full_name: '',
  email: '',
  phone: '',
  education: '',
  skills: '',
  experience: '',
  career_goal: '',
}

export default function CandidateSignup() {
  const [form, setForm] = useState(INITIAL)
  const [status, setStatus] = useState('idle') // idle | saving | saved | error
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (status === 'saving') return
    if (e.target.elements.company?.value) {
      setStatus('saved')
      setForm(INITIAL)
      return
    }
    setStatus('saving')
    setError('')
    const result = await insertRow('candidates', {
      ...form,
      experience: form.experience ? Number(form.experience) : null,
    })
    if (result.ok) {
      setStatus('saved')
      setForm(INITIAL)
    } else {
      setStatus('error')
      setError(result.error)
    }
  }

  return (
    <section id="candidate-register" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Join the Universe"
          title="Register as a Candidate"
          subtitle="Create your AI Talent Passport and unlock your AI Career Digital Twin in minutes."
        />

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <ScrollReveal>
            <div className="flex h-full flex-col rounded-[2rem] bg-gradient-to-br from-deepblue via-navy to-navy p-8 text-white md:p-10">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-green-soft">
                <UserPlus className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-6 font-display text-2xl font-bold md:text-3xl">
                Your AI Career Journey Starts Here
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 md:text-base">
                Once registered, our AI builds your Digital Twin, your verified
                Talent Passport and a personalised growth plan — all backed by
                human career advisors.
              </p>

              <ul className="mt-8 space-y-4">
                {PERKS.map((p) => (
                  <li key={p.text} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-green/15 text-green-soft">
                      <p.icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-medium text-slate-100">
                      {p.text}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto rounded-2xl border border-white/15 bg-white/5 p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-green-soft">
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  Free for a limited time
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Invite-only onboarding for early members of the Talent
                  Universe.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={150}>
            <form
              onSubmit={onSubmit}
              className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-xl shadow-navy/5 md:p-8"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  name="company"
                  autoComplete="off"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="hidden"
                />
                <div className="sm:col-span-2">
                  <label htmlFor="reg-name" className={LABEL_STYLES}>
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    maxLength={100}
                    value={form.full_name}
                    onChange={set('full_name')}
                    placeholder="Your full name"
                    className={FIELD_STYLES}
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className={LABEL_STYLES}>
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    maxLength={254}
                    value={form.email}
                    onChange={set('email')}
                    placeholder="you@example.com"
                    className={FIELD_STYLES}
                  />
                </div>
                <div>
                  <label htmlFor="reg-phone" className={LABEL_STYLES}>
                    Phone
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    maxLength={20}
                    value={form.phone}
                    onChange={set('phone')}
                    placeholder="+91 XXXXX XXXXX"
                    className={FIELD_STYLES}
                  />
                </div>
                <div>
                  <label htmlFor="reg-edu" className={LABEL_STYLES}>
                    Education
                  </label>
                  <select
                    id="reg-edu"
                    required
                    value={form.education}
                    onChange={set('education')}
                    className={FIELD_STYLES}
                  >
                    <option value="" disabled>
                      Select highest qualification
                    </option>
                    {['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'MBA', 'B.Com', 'Diploma', 'Others'].map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-exp" className={LABEL_STYLES}>
                    Experience (years)
                  </label>
                  <input
                    id="reg-exp"
                    type="number"
                    min="0"
                    max="30"
                    required
                    value={form.experience}
                    onChange={set('experience')}
                    placeholder="0"
                    className={FIELD_STYLES}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="reg-skills" className={LABEL_STYLES}>
                    Skills
                  </label>
                  <input
                    id="reg-skills"
                    type="text"
                    required
                    maxLength={1000}
                    value={form.skills}
                    onChange={set('skills')}
                    placeholder="e.g. React, SQL, Communication, Leadership"
                    className={FIELD_STYLES}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="reg-goal" className={LABEL_STYLES}>
                    Career Goal
                  </label>
                  <select
                    id="reg-goal"
                    required
                    value={form.career_goal}
                    onChange={set('career_goal')}
                    className={FIELD_STYLES}
                  >
                    <option value="" disabled>
                      Select your career goal
                    </option>
                    {['Software Development', 'Data & Analytics', 'AI & Machine Learning', 'Digital Marketing', 'UI/UX Design', 'Finance', 'HR & Talent', 'Business & Management'].map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {status === 'saved' && (
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-green/20 bg-green/10 p-4">
                  <CheckCircle2 className="h-5 w-5 flex-none text-green" aria-hidden="true" />
                  <p className="text-sm font-semibold text-green">
                    Registration successful! Your AI Career Twin is being
                    created. Our team will reach out within 24 hours.
                  </p>
                </div>
              )}

              {status === 'error' && (
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4">
                  <AlertTriangle className="h-5 w-5 flex-none text-red-600" aria-hidden="true" />
                  <p className="text-sm font-medium text-red-700">
                    {error}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'saving'}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-green px-8 py-4 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-green/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-green/35 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {status === 'saving' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Registering...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Join the Talent Universe
                  </>
                )}
              </button>
            </form>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
