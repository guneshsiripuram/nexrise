import { Award, BadgeCheck } from 'lucide-react'
import { CheckItem, GlowDot } from './ui'
import ScrollReveal from './ScrollReveal'

const FEATURES = [
  'Verified Education',
  'Verified Experience',
  'AI Technical Assessment',
  'English Communication Score',
  'Personality Insights',
  'Portfolio',
  'AI Interview Recordings',
  'Digital Badges',
]

function QrSvg() {
  const cells = [
    [0,0,1,1,1,0,1,0,0,1,1,1,0,0],
    [0,1,0,0,1,0,1,0,1,0,0,1,1,0],
    [0,1,0,0,1,1,0,1,1,0,1,0,1,1],
    [0,1,0,0,1,0,0,1,0,0,0,1,0,1],
    [0,0,1,1,1,0,1,0,0,1,0,1,0,1],
    [1,0,1,0,0,1,1,1,0,1,1,0,1,0],
    [0,0,1,1,0,1,0,1,0,0,1,1,0,1],
    [1,1,0,0,1,1,1,1,1,0,1,0,1,1],
    [1,1,1,1,0,0,1,0,0,1,1,1,0,0],
    [0,1,0,1,1,0,0,1,1,0,0,1,1,0],
    [1,1,1,0,1,1,1,1,0,1,0,0,1,1],
    [1,0,0,1,0,1,0,1,1,0,1,0,1,1],
    [0,1,0,1,0,1,1,1,0,0,0,1,1,0],
    [0,0,1,1,1,0,0,1,1,0,1,1,0,1],
  ]
  const size = 14
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-14 w-14" aria-hidden="true">
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width="1.05"
              height="1.05"
              fill="#e2e8f0"
            />
          ) : null,
        ),
      )}
    </svg>
  )
}

function PassportVisual() {
  return (
    <div className="relative mx-auto flex h-56 w-full max-w-[18rem] items-center justify-center sm:h-64">
      <div
        className="absolute inset-6 rounded-[2rem] bg-brightblue/15 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative w-full max-w-[17rem] rotate-2 overflow-hidden rounded-2xl bg-gradient-to-br from-deepblue to-navy p-4 shadow-2xl shadow-navy/40 ring-1 ring-white/10 transition-transform duration-500 hover:rotate-0">
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gold/20 blur-2xl"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-gold">
            NexRise Passport
          </span>
          <Award className="h-5 w-5 text-gold" aria-hidden="true" />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-purple to-brightblue text-sm font-bold text-white ring-1 ring-white/20">
            NR
          </div>
          <div>
            <p className="text-sm font-bold text-white">Talent Profile</p>
            <p className="text-[10px] text-slate-400">ID • NXR-2026-8842</p>
          </div>
          <BadgeCheck className="ml-auto h-5 w-5 text-green-soft" aria-hidden="true" />
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-white/5 p-2.5 ring-1 ring-white/10">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] uppercase tracking-wider text-slate-400">
              Verified
            </span>
            <div className="flex gap-1.5">
              <span className="rounded-md bg-green/20 px-1.5 py-0.5 text-[8px] font-bold text-green-soft">
                Edu
              </span>
              <span className="rounded-md bg-brightblue/30 px-1.5 py-0.5 text-[8px] font-bold text-sky-300">
                Exp
              </span>
              <span className="rounded-md bg-gold/20 px-1.5 py-0.5 text-[8px] font-bold text-gold">
                AI
              </span>
            </div>
          </div>
          <div className="rounded-lg bg-white p-1">
            <QrSvg />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-[9px] text-slate-400">Scan to verify identity</p>
          <span className="text-[9px] font-bold tracking-widest text-gold">
            ★ GOLD VERIFIED
          </span>
        </div>
      </div>
    </div>
  )
}

export default function TalentPassportCard() {
  return (
    <ScrollReveal
      delay={240}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-navy/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-brightblue/20"
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-deepblue via-brightblue to-navy p-6">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="flex items-start justify-between">
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
            <GlowDot color="bg-sky-400" />
            AI Model
          </span>
          <span className="font-display text-5xl font-bold text-white/15">
            03
          </span>
        </div>
        <PassportVisual />
        <h3 className="mt-2 font-display text-2xl font-bold leading-tight text-white">
          NexRise
          <br />
          <span className="text-gold">AI Talent Passport</span>
        </h3>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-6">
        <p className="text-sm leading-relaxed text-slate-600">
          Blockchain-like verified professional identity with QR access.
        </p>
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {FEATURES.map((item) => (
            <CheckItem key={item} color="text-brightblue">
              {item}
            </CheckItem>
          ))}
        </ul>
        <div className="mt-auto rounded-2xl border border-gold/30 bg-gold/10 p-4">
          <p className="flex items-center gap-2 text-xs font-semibold text-gold">
            <Award className="h-4 w-4" aria-hidden="true" />
            Gold-Verified Digital Identity
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            One trusted identity, accepted across India&apos;s top hiring
            companies.
          </p>
        </div>
      </div>
    </ScrollReveal>
  )
}
