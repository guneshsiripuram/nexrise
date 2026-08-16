import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import Footer from '../Footer'
import ScrollReveal from '../ScrollReveal'
import { SectionHeading } from '../ui'
import { CANDIDATE_AI_SOLUTIONS, EMPLOYER_AI_SOLUTIONS, ACCENTS, aiRoute } from '../../data/aiSolutions'

function SolutionCard({ solution, index }) {
  const accent = ACCENTS[solution.accent] || ACCENTS.green
  const Icon = solution.icon
  return (
    <ScrollReveal delay={index * 60}>
      <a
        href={aiRoute(solution.id)}
        className="group flex h-full flex-col rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-navy/5 transition-all duration-300 hover:-translate-y-1.5 hover:border-slate-200 hover:shadow-2xl hover:shadow-navy/15"
      >
        <div className="flex items-start justify-between">
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accent.softBg} ${accent.text}`}
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition-all duration-300 group-hover:border-transparent group-hover:bg-gradient-to-r group-hover:text-white ${accent.gradient} group-hover:shadow-md`}
            aria-hidden="true"
          >
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>
        <h3 className="mt-5 font-display text-lg font-bold text-navy">{solution.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{solution.tagline}</p>
        <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple">
          Explore feature
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </p>
      </a>
    </ScrollReveal>
  )
}

function Group({ eyebrow, title, subtitle, solutions }) {
  return (
    <div>
      <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {solutions.map((s, i) => (
          <SolutionCard key={s.id} solution={s} index={i} />
        ))}
      </div>
    </div>
  )
}

export default function AISolutionsHub() {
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
          <a
            href="#home"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy transition-colors hover:border-purple hover:text-purple"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Home
          </a>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-gradient-to-b from-mist to-white">
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(45rem 24rem at 85% 0%, rgba(102,51,153,0.12), transparent 60%), radial-gradient(40rem 22rem at 5% 100%, rgba(23,105,170,0.10), transparent 60%)',
            }}
          />
          <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-14 md:pb-20 md:pt-20 lg:px-8">
            <ScrollReveal className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-purple/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-purple ring-1 ring-purple/25">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                AI Solutions
              </span>
              <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-navy md:text-5xl">
                One AI ecosystem.{' '}
                <span className="bg-gradient-to-r from-purple to-brightblue bg-clip-text text-transparent">
                  Every career tool.
                </span>
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-slate-500">
                Explore the NexRise AI capability suite — built for candidates building careers and
                employers building teams.
              </p>
            </ScrollReveal>
          </div>
        </section>

        <section className="bg-white py-10 md:py-14">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <Group
              eyebrow="For Candidates"
              title="Your AI career partner"
              subtitle="From your first profile to your final offer — one connected career companion."
              solutions={CANDIDATE_AI_SOLUTIONS}
            />
          </div>
        </section>

        <section className="bg-mist py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <Group
              eyebrow="For Employers"
              title="Your AI hiring partner"
              subtitle="An intelligent command center to find, plan, hire and retain the right talent."
              solutions={EMPLOYER_AI_SOLUTIONS}
            />
          </div>
        </section>

        <section className="relative overflow-hidden bg-gradient-to-br from-navy via-deepblue to-purple py-16 md:py-20">
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(40rem 24rem at 80% 0%, rgba(67,160,71,0.16), transparent 60%), radial-gradient(30rem 20rem at 10% 100%, rgba(23,105,170,0.22), transparent 55%)',
            }}
          />
          <div className="relative mx-auto flex max-w-7xl flex-col items-center px-5 text-center lg:px-8">
            <ScrollReveal>
              <h2 className="mx-auto max-w-3xl font-display text-3xl font-bold leading-tight text-white md:text-4xl">
                Ready to experience it end to end?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-slate-300">
                Start the complete student journey — registration, resume, assessment, digital twin,
                AI interview and placement.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href="#/journey"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-green to-green-soft px-8 py-4 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-green/40 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-green/50"
                >
                  Start Student Journey
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/25 bg-white/5 px-8 py-4 font-display text-sm font-semibold uppercase tracking-wider text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Talk to Our Team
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
