import { useState } from 'react'
import {
  Mic,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  UserCheck,
  Briefcase,
  RefreshCw,
} from 'lucide-react'
import { DemoBadge, DemoNote } from './shared'

function RoleStep({ roles, onPick }) {
  return (
    <div className="flex flex-col items-center gap-6 py-12 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple/10 text-purple animate-float">
        <Mic className="h-8 w-8" aria-hidden="true" />
      </span>
      <div>
        <p className="font-display text-xl font-bold text-navy">Choose your interview type</p>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
          Pick a role to start a short practice interview with instant feedback.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {roles.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onPick(r)}
            className="inline-flex items-center gap-2 rounded-full border-2 border-deepblue/20 bg-white px-6 py-3 font-display text-sm font-semibold text-navy transition-all duration-300 hover:-translate-y-0.5 hover:border-purple hover:text-purple hover:shadow-lg hover:shadow-purple/15"
          >
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            {r.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function AIInterviewDemo({ demo }) {
  const [role, setRole] = useState(null)
  const [qi, setQi] = useState(0)
  const [answer, setAnswer] = useState('')
  const [answers, setAnswers] = useState([])
  const [feedback, setFeedback] = useState('')
  const [started, setStarted] = useState(false)
  const [phase, setPhase] = useState('idle') // idle | ready | running | done
  const [score, setScore] = useState(0)

  const pickRole = (r) => {
    setRole(r)
    setStarted(true)
    setPhase('ready')
    setQi(0)
    setAnswers([])
    setFeedback('')
    setAnswer('')
    setScore(0)
  }

  const startInterview = () => setPhase('running')

  const submitAnswer = (e) => {
    e.preventDefault()
    const len = answer.trim().length
    const qScore = len >= 40 ? 9 : len >= 18 ? 7 : len >= 8 ? 5 : 4
    const nextAnswers = [...answers, qScore]
    const last = qi === demo.questions.length - 1
    setAnswers(nextAnswers)
    setFeedback(demo.feedback[qi])
    if (last) {
      const avg = nextAnswers.reduce((a, b) => a + b, 0) / nextAnswers.length
      setScore(Math.round((avg / 9) * 100))
      setPhase('done')
    } else {
      setPhase('feedback')
    }
  }

  const nextQuestion = () => {
    setQi(qi + 1)
    setFeedback('')
    setAnswer('')
    setPhase('running')
  }

  const reset = () => {
    setRole(null)
    setStarted(false)
    setPhase('idle')
    setQi(0)
    setAnswers([])
    setFeedback('')
    setAnswer('')
    setScore(0)
  }

  const question = demo.questions[qi]
  const questionText = qi === 1 && role
    ? question.replace('this field', role.label.toLowerCase().replace(' developer', '').replace(' analyst', ' analytics'))
    : question

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-navy">{demo.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{demo.subtitle}</p>
        </div>
        <DemoBadge />
      </div>

      <div className="mt-6 rounded-[2rem] border border-slate-100 bg-white p-6 shadow-xl shadow-navy/5 md:p-8">
        {!started && <RoleStep roles={demo.roles} onPick={pickRole} />}

        {started && phase !== 'done' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-deepblue to-purple text-white">
                  <Mic className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-navy">
                    {role.label} interview
                  </p>
                  <p className="text-xs text-slate-500">
                    Question {qi + 1} of {demo.questions.length}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:border-purple hover:text-purple"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Restart
              </button>
            </div>

            {phase === 'ready' && (
              <div className="flex flex-col items-center gap-5 py-10 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green/10 text-green">
                  <UserCheck className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold text-navy">
                    You are ready for a {role.label} practice interview
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                    Answer each question in detail. You will get instant feedback and a
                    performance score at the end.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startInterview}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-purple px-8 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all hover:-translate-y-0.5"
                >
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  Start Interview
                </button>
              </div>
            )}

            {phase === 'running' && (
              <form onSubmit={submitAnswer} className="mt-6">
                <div className="rounded-2xl border border-slate-100 bg-mist/40 p-6">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Mic className="h-4 w-4 text-purple" aria-hidden="true" />
                    Interviewer
                  </p>
                  <p className="mt-4 font-display text-xl font-bold text-navy">{questionText}</p>
                  <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 flex-none text-purple" aria-hidden="true" />
                    Tip: {demo.tips[qi]}
                  </p>
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    required
                    rows="4"
                    placeholder="Type your spoken answer here…"
                    className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy outline-none transition-all focus:border-purple focus:ring-2 focus:ring-purple/20 placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-purple px-7 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all hover:-translate-y-0.5"
                  >
                    Submit Answer
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {phase === 'feedback' && feedback && (
              <div className="mt-5">
                <div className="flex items-start gap-3 rounded-2xl border border-green/20 bg-green/10 p-4 text-sm font-medium text-green">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true" />
                  <div>
                    <p className="font-bold">AI Feedback</p>
                    <p className="mt-1">{feedback}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-purple hover:text-purple-soft"
                >
                  Next question
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {started && phase === 'done' && (
          <div className="flex flex-col items-center gap-5 py-8 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple/10 text-purple">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-navy">Interview complete</p>
              <p className="mt-1 text-sm text-slate-500">
                You answered all {demo.questions.length} questions for the {role.label} role.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-mist/40 px-6 py-4">
              <span className="font-display text-3xl font-bold text-purple">{score}%</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                AI Interview
                <br />
                Performance
              </span>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-full border-2 border-deepblue/20 bg-white px-7 py-3 font-display text-xs font-semibold uppercase tracking-wider text-navy transition-colors hover:border-green hover:text-green"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try another role
              </button>
            </div>
            <DemoNote tone="ok">{demo.scoreNote}</DemoNote>
          </div>
        )}
      </div>
    </div>
  )
}
