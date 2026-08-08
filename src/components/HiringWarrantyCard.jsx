import { ShieldCheck } from 'lucide-react'
import { CheckItem, GlowDot } from './ui'
import ScrollReveal from './ScrollReveal'

const FEATURES = [
  'AI analyzes performance gaps',
  'Personalized 30-day learning plan',
  'Weekly performance reports',
  'AI Coach for continuous improvement',
  'Better retention. Better results.',
]

function WarrantyVisual() {
  return (
    <div className="relative mx-auto flex h-56 w-full max-w-[15rem] items-center justify-center sm:h-64">
      <div
        className="absolute inset-4 rounded-full bg-purple/15 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 rounded-full border-2 border-dashed border-purple/30 animate-spin-slow"
        aria-hidden="true"
      />
      <div
        className="absolute inset-7 rounded-full border border-purple/25 animate-pulse-ring"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 rounded-full border border-purple/15 animate-pulse-ring"
        style={{ animationDelay: '1.3s' }}
        aria-hidden="true"
      />
      <div className="relative flex h-36 w-36 items-center justify-center rounded-[2rem] bg-gradient-to-br from-purple to-deepblue shadow-2xl shadow-purple/40">
        <div className="absolute inset-1.5 rounded-[1.7rem] border border-white/25" />
        <ShieldCheck className="h-16 w-16 text-white" strokeWidth={1.4} />
      </div>
      <span className="absolute bottom-5 right-6 flex h-9 w-9 items-center justify-center rounded-full bg-white text-purple shadow-lg">
        <svg viewBox="0 0 12 12" className="h-4 w-4" fill="currentColor">
          <path d="M9.9 2.3a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 0 1-1.06 0l-2.5-2.5a.75.75 0 0 1 1.06-1.06L4.4 6.65l4.44-4.35a.75.75 0 0 1 1.06 0z" />
        </svg>
      </span>
    </div>
  )
}

export default function HiringWarrantyCard() {
  return (
    <ScrollReveal
      delay={120}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-navy/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple/20"
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-deepblue via-purple to-deepblue p-6">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-purple/40 blur-3xl"
          aria-hidden="true"
        />
        <div className="flex items-start justify-between">
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-purple-soft">
            <GlowDot color="bg-purple-soft" />
            AI Model
          </span>
          <span className="font-display text-5xl font-bold text-white/15">
            02
          </span>
        </div>
        <WarrantyVisual />
        <h3 className="mt-2 font-display text-2xl font-bold leading-tight text-white">
          AI Hiring
          <br />
          <span className="text-purple-soft">Warranty</span>
        </h3>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-6">
        <p className="text-sm leading-relaxed text-slate-600">
          We don&apos;t just place talent — we ensure they succeed.
        </p>
        <ul className="grid grid-cols-1 gap-2.5">
          {FEATURES.map((item) => (
            <CheckItem key={item} color="text-purple-soft">
              {item}
            </CheckItem>
          ))}
        </ul>
        <div className="mt-auto rounded-2xl border border-purple/15 bg-purple-50/60 p-4">
          <p className="text-xs leading-relaxed text-slate-600">
            Every placement comes with a{' '}
            <span className="font-semibold text-purple-soft">
              success guarantee
            </span>{' '}
            — because our job isn&apos;t done until you thrive.
          </p>
        </div>
      </div>
    </ScrollReveal>
  )
}
