import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react'
import Footer from '../Footer'
import ScrollReveal from '../ScrollReveal'
import { PrimaryButton, SecondaryButton, SectionHeading } from '../ui'
import { ACCENTS } from '../../data/aiSolutions'
import AIChatDemo from './AIChatDemo'
import AIFormDemo from './AIFormDemo'
import AIInterviewDemo from './AIInterviewDemo'
import AIInsightsDemo from './AIInsightsDemo'

function DemoSection({ demo, accent }) {
  if (demo.kind === 'chat') return <AIChatDemo demo={demo} accent={accent} />
  if (demo.kind === 'form') return <AIFormDemo demo={demo} accent={accent} />
  if (demo.kind === 'interview') return <AIInterviewDemo demo={demo} accent={accent} />
  if (demo.kind === 'insights') return <AIInsightsDemo demo={demo} />
  return null
}

export default function AIFeaturePage({ solution }) {
  const accent = ACCENTS[solution.accent] || ACCENTS.green
  const isCandidate = solution.category === 'candidate'
  const Icon = solution.icon

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 lg:px-8">
          <a href="#home" className="flex flex-col">
            <span className="font-display text-xl font-bold leading-none tracking-tight text-navy">
              Nex<span className="text-purple">Rise</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brightblue">
              Talent Solutions
            </span>
          </a>
          <nav aria-label="AI Solutions">
            <a
              href="#/ai"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy transition-colors hover:border-purple hover:text-purple"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to AI Solutions
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-mist">
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background: isCandidate
                ? 'radial-gradient(50rem 26rem at 15% 0%, rgba(67,160,71,0.12), transparent 60%), radial-gradient(45rem 24rem at 90% 100%, rgba(102,51,153,0.12), transparent 60%)'
                : 'radial-gradient(50rem 26rem at 15% 0%, rgba(23,105,170,0.14), transparent 60%), radial-gradient(45rem 24rem at 90% 100%, rgba(102,51,153,0.12), transparent 60%)',
            }}
          />
          <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-12 md:pt-16 lg:px-8">
            <ScrollReveal>
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ring-1 ${accent.badge}`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {isCandidate ? 'Candidate AI Solution' : 'Employer AI Solution'}
              </span>

              <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight text-navy md:text-5xl">
                {solution.name}
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
                {solution.tagline}
              </p>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-500">
                {solution.description}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <PrimaryButton href={solution.cta.href}>{solution.cta.label}</PrimaryButton>
                <SecondaryButton href="#/ai">All AI Solutions</SecondaryButton>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading
              eyebrow="Key Benefits"
              title="Why teams love it"
              subtitle="Built to feel personal, professional and useful from day one."
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {solution.benefits.map((b, i) => (
                <ScrollReveal key={b} delay={i * 80}>
                  <div className="flex h-full items-start gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-lg shadow-navy/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                    <span
                      className={`mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full ${accent.softBg} ${accent.text}`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <p className="text-sm font-semibold text-navy">{b}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-mist py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading
              eyebrow="How It Works"
              title="From start to result in four simple steps"
              subtitle="A clear, guided experience — no technical setup required."
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {solution.workflow.map((step, i) => (
                <ScrollReveal key={step.title} delay={i * 100}>
                  <div className="relative flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-lg shadow-navy/5">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br font-display text-sm font-bold text-white shadow-md ${accent.hub}`}
                    >
                      {i + 1}
                    </span>
                    <p className="mt-4 font-display text-base font-bold text-navy">{step.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{step.text}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section id="demo" className="relative overflow-hidden bg-white py-16 md:py-24">
          <div
            className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-purple/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-40 bottom-1/4 h-96 w-96 rounded-full bg-green/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading
              eyebrow="Try It Now"
              title="Experience it in action"
              subtitle="This is an interactive demo experience — live AI and your real data connect in the full product."
            />
            <ScrollReveal>
              <DemoSection demo={solution.demo} accent={accent} />
            </ScrollReveal>
          </div>
        </section>

        <section
          className={`relative overflow-hidden bg-gradient-to-br from-navy via-deepblue to-purple py-16 md:py-24`}
        >
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background: isCandidate
                ? 'radial-gradient(40rem 24rem at 10% 0%, rgba(67,160,71,0.18), transparent 60%)'
                : 'radial-gradient(40rem 24rem at 10% 0%, rgba(23,105,170,0.25), transparent 60%)',
            }}
          />
          <div className="relative mx-auto flex max-w-7xl flex-col items-center px-5 text-center lg:px-8">
            <ScrollReveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-slate-200">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {isCandidate ? 'Your career starts here' : 'Your hiring advantage'}
              </span>
              <h2 className="mx-auto mt-5 max-w-3xl font-display text-3xl font-bold leading-tight text-white md:text-4xl">
                Ready to experience {solution.name} inside the NexRise ecosystem?
              </h2>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <PrimaryButton href={solution.cta.href}>
                  {solution.cta.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </PrimaryButton>
                <a
                  href="#/ai"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/25 bg-white/5 px-7 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Explore More AI Solutions
                </a>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
