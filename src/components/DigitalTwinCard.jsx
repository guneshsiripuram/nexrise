import { CheckItem, GlowDot } from './ui'
import ScrollReveal from './ScrollReveal'

const FEATURES = [
  'Skills & Certifications',
  'Projects & Achievements',
  'Interview Recordings',
  'Communication Score',
  'Leadership Score',
  'AI-Readiness Score',
  'Salary Prediction',
  'Promotion Readiness',
  'Best Companies to Target',
]

function TwinVisual() {
  return (
    <div className="relative mx-auto flex h-56 w-full max-w-[15rem] items-center justify-center sm:h-64">
      <div
        className="absolute inset-4 rounded-full bg-green/10 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 rounded-full border-2 border-dashed border-green/30 animate-spin-slow"
        aria-hidden="true"
      />
      <div
        className="absolute inset-6 rounded-full border border-green/20"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 rounded-full border border-green/15 animate-pulse-ring"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 128 168"
        className="h-44 w-32 sm:h-52 sm:w-36"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="twinFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5cb860" />
            <stop offset="100%" stopColor="#0b2455" />
          </linearGradient>
        </defs>
        <path
          d="M64 8 a22 22 0 1 1 0 44 a22 22 0 1 1 0 -44 z"
          fill="url(#twinFill)"
        />
        <path
          d="M64 66 c-28 0 -46 16 -46 40 v14 a8 8 0 0 0 8 8 h76 a8 8 0 0 0 8 -8 v-14 c0 -24 -18 -40 -46 -40 z"
          fill="url(#twinFill)"
        />
        <path
          d="M64 66 c-28 0 -46 16 -46 40 v14 a8 8 0 0 0 8 8 h76 a8 8 0 0 0 8 -8 v-14 c0 -24 -18 -40 -46 -40 z"
          fill="url(#twinFill)"
          opacity="0.45"
          transform="translate(6 4)"
        />
        <circle cx="64" cy="30" r="14" fill="#071a3d" opacity="0.85" />
      </svg>

      <div className="absolute left-0 top-6 rounded-lg border border-green/25 bg-white/90 px-2.5 py-1.5 shadow-sm backdrop-blur">
        <p className="text-[9px] font-bold uppercase tracking-wider text-green">
          Skills
        </p>
        <div className="mt-1 h-1 w-14 rounded-full bg-slate-100">
          <div className="h-1 w-11 rounded-full bg-green" />
        </div>
      </div>
      <div className="absolute right-0 top-16 rounded-lg border border-green/25 bg-white/90 px-2.5 py-1.5 shadow-sm backdrop-blur">
        <p className="text-[9px] font-bold uppercase tracking-wider text-green">
          78%
        </p>
        <p className="text-[9px] text-slate-500">Readiness</p>
      </div>
      <div className="absolute bottom-4 left-2 rounded-lg border border-green/25 bg-white/90 px-2.5 py-1.5 shadow-sm backdrop-blur">
        <p className="text-[9px] font-bold text-navy">₹18.4L</p>
        <p className="text-[9px] text-slate-500">Salary Forecast</p>
      </div>
    </div>
  )
}

export default function DigitalTwinCard() {
  return (
    <ScrollReveal className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-navy/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-green/20">
      <div className="relative overflow-hidden bg-gradient-to-br from-deepblue to-navy p-6">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-green/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="flex items-start justify-between">
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-green">
            <GlowDot color="bg-green" />
            AI Model
          </span>
          <span className="font-display text-5xl font-bold text-white/15">
            01
          </span>
        </div>
        <TwinVisual />
        <h3 className="mt-2 font-display text-2xl font-bold leading-tight text-white">
          AI Career
          <br />
          <span className="text-green-soft">Digital Twin™</span>
        </h3>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-6">
        <p className="text-sm leading-relaxed text-slate-600">
          A living, evolving AI profile for every professional. It grows with
          your career.
        </p>
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {FEATURES.map((item) => (
            <CheckItem key={item} color="text-green">
              {item}
            </CheckItem>
          ))}
        </ul>
        <p className="mt-auto rounded-2xl border border-green/15 bg-green-50/60 p-4 text-xs leading-relaxed text-slate-600">
          <span className="font-semibold text-green">Employers get more than a
          résumé</span> — they get a real-time career intelligence profile that
          evolves every day.
        </p>
      </div>
    </ScrollReveal>
  )
}
