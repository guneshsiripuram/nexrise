import {
  Sparkles,
  ArrowRight,
  BrainCircuit,
  BadgeCheck,
  TrendingUp,
  Cpu,
} from 'lucide-react'
import ScrollReveal from './ScrollReveal'
import SmartImage from './SmartImage'

const HERO_IMG =
  'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=900&q=80'

export default function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-mist">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(60rem 30rem at 85% 10%, rgba(102,51,153,0.10), transparent 60%), radial-gradient(50rem 28rem at 5% 90%, rgba(23,105,170,0.10), transparent 60%)',
        }}
      />
      <div
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-purple/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-brightblue/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-32 md:pt-36 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:pb-24 lg:pt-40">
        <ScrollReveal>
          <div className="flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-green/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-green ring-1 ring-green/30">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              India&apos;s First
            </span>

            <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight text-navy sm:text-6xl lg:text-[4.25rem]">
              <span className="bg-gradient-to-r from-purple via-purple to-brightblue bg-clip-text text-transparent">
                AI Talent
              </span>{' '}
              Intelligence
              <br />
              Platform
            </h1>

            <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-deepblue/15 bg-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-deepblue shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-green" aria-hidden="true" />
              AI-Powered
              <span className="text-slate-300">•</span>
              Human-Focused
              <span className="text-slate-300">•</span>
              Future-Ready
            </span>

            <p className="max-w-xl text-lg leading-relaxed text-slate-600">
              We don&apos;t just place talent.
              <br />
              We build, grow and future-proof careers with{' '}
              <span className="font-semibold text-navy">
                AI-Powered Intelligence &amp; Human Touch
              </span>
              .
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href="#membership"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deepblue via-purple to-purple px-8 py-4 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-purple/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple focus-visible:ring-offset-2"
              >
                Join the NexRise Universe
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#ai-solutions"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-deepblue/20 bg-white px-8 py-4 font-display text-sm font-semibold uppercase tracking-wider text-navy transition-all duration-300 hover:-translate-y-0.5 hover:border-brightblue hover:text-brightblue hover:shadow-lg hover:shadow-brightblue/15"
              >
                Explore AI Solutions
                <BrainCircuit className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <BadgeCheck className="h-4 w-4 text-green" aria-hidden="true" />
              Building Digital Careers, Not Just Filling Jobs.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={150}>
          <div className="relative mx-auto max-w-md lg:max-w-none">
            <div
              className="absolute inset-0 -z-10 rounded-[2.5rem] bg-gradient-to-br from-deepblue via-purple/60 to-brightblue/70 blur-2xl opacity-40"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-[2rem] border-4 border-white shadow-2xl shadow-navy/30">
              <SmartImage
                src={HERO_IMG}
                alt="Young Indian business professional in a navy suit inside a modern corporate office"
                initials="AI"
                className="h-[26rem] w-full object-cover object-top sm:h-[30rem] lg:h-[34rem]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent"
                aria-hidden="true"
              />

              <div
                className="pointer-events-none absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/10 backdrop-blur-md animate-glow-pulse"
                aria-hidden="true"
              >
                <Cpu className="h-6 w-6 text-white" />
              </div>

              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-white/90">
                  NexRise Talent Universe
                </p>
                <p className="mt-1 text-sm text-white/70">
                  Real-time career intelligence for every professional.
                </p>
              </div>
            </div>

            <div className="absolute -left-4 top-10 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white/95 p-4 shadow-xl shadow-navy/10 backdrop-blur sm:flex md:-left-10 animate-float">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green/10 text-green">
                <TrendingUp className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-navy">
                  AI-Powered Career Intelligence
                </p>
                <p className="text-xs text-slate-500">Live skill &amp; salary insights</p>
              </div>
            </div>

            <div className="absolute -right-3 bottom-24 hidden items-center gap-2 rounded-full border border-slate-100 bg-white/95 px-4 py-2.5 shadow-xl shadow-navy/10 backdrop-blur sm:flex md:-right-6 animate-float-slow">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-purple/10 text-purple">
                <BrainCircuit className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold text-navy">AI Digital Twin Active</p>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
