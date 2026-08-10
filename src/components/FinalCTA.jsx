import { QRCodeSVG } from 'qrcode.react'
import { Sparkles, HeartHandshake, TrendingUp, Rocket, ArrowRight } from 'lucide-react'
import ScrollReveal from './ScrollReveal'

const CONCEPTS = [
  { icon: Sparkles, label: 'AI-Powered Intelligence' },
  { icon: HeartHandshake, label: 'Human Empathy' },
  { icon: TrendingUp, label: 'Lifelong Career Growth' },
  { icon: Rocket, label: 'Better Careers. Stronger Businesses.' },
]

export default function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy via-deepblue to-purple py-20 md:py-28">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(50rem 30rem at 50% 120%, rgba(67,160,71,0.18), transparent 60%), radial-gradient(30rem 20rem at 0% 0%, rgba(23,105,170,0.25), transparent 55%)',
        }}
      />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-purple/30 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-5 text-center lg:px-8">
        <ScrollReveal>
          <h2 className="mx-auto max-w-4xl font-display text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">
            We Don&apos;t Just Find Talent.
            <br />
            <span className="bg-gradient-to-r from-green-soft via-sky-400 to-purple-soft bg-clip-text text-transparent">
              We Build Futures.
            </span>
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={120}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {CONCEPTS.map((c) => (
              <span
                key={c.label}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-100 backdrop-blur transition-all duration-300 hover:border-white/30 hover:bg-white/10"
              >
                <c.icon className="h-4 w-4 text-green-soft" aria-hidden="true" />
                {c.label}
              </span>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <a
            href="#/journey"
            className="group mt-12 inline-flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-green to-green-soft px-10 py-5 font-display text-base font-bold uppercase tracking-wider text-white shadow-2xl shadow-green/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-green/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-soft focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
          >
            Join the NexRise Universe Today
            <ArrowRight
              className="h-5 w-5 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </ScrollReveal>

        <ScrollReveal delay={280}>
          <div className="mt-14 flex flex-col items-center gap-4">
            <div className="rounded-2xl border border-white/15 bg-white p-4 shadow-2xl">
              <QRCodeSVG
                value="https://nexrise-phi.vercel.app/#/journey"
                size={140}
                level="M"
                fgColor="#071A3D"
                bgColor="#ffffff"
                title="Scan to start your NexRise student journey"
              />
            </div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-green-soft animate-glow-pulse" aria-hidden="true" />
              Scan to Know More
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
