import { Quote } from 'lucide-react'
import SmartImage from './SmartImage'
import ScrollReveal from './ScrollReveal'

const MD_IMG =
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80'

export default function ManagingDirector() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-deepblue via-navy to-navy-deep py-20 md:py-28">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(36rem 24rem at 15% 15%, rgba(102,51,153,0.18), transparent 60%), radial-gradient(30rem 20rem at 90% 85%, rgba(23,105,170,0.15), transparent 60%)',
        }}
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <ScrollReveal>
          <div className="relative mx-auto max-w-sm">
            <div
              className="absolute -inset-3 rounded-[2.5rem] bg-gradient-to-br from-purple via-deepblue to-brightblue opacity-60 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/20 shadow-2xl">
              <SmartImage
                src={MD_IMG}
                alt="Shimhahdri Chakraborthy, Managing Director of NexRise Talent Solutions"
                initials="SC"
                className="h-[24rem] w-full object-cover object-top sm:h-[28rem]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-display text-lg font-bold text-white">
                  Shimhahdri Chakraborthy
                </p>
                <p className="text-sm text-slate-300">
                  Managing Director
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={150}>
          <div className="flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 ring-1 ring-white/15">
              Leadership
            </span>
            <h2 className="font-display text-3xl font-bold leading-tight text-white md:text-4xl">
              From the Desk of
              <br />
              <span className="bg-gradient-to-r from-purple-soft to-sky-400 bg-clip-text text-transparent">
                Managing Director
              </span>
            </h2>

            <div className="relative mt-2 rounded-[2rem] border border-white/15 bg-white/5 p-8 backdrop-blur md:p-10">
              <Quote
                className="absolute -top-6 left-8 h-14 w-14 text-purple-soft"
                fill="currentColor"
                aria-hidden="true"
              />
              <p className="text-lg leading-relaxed text-slate-100 md:text-xl">
                Our mission is to create an AI Talent Universe where every
                professional gets the right guidance, every employer gets the
                right talent, and every career reaches its true potential.
              </p>
              <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
                <span className="h-2 w-2 rounded-full bg-green-soft animate-glow-pulse" aria-hidden="true" />
                <p className="text-sm font-semibold text-white">
                  Shimhahdri Chakraborthy
                </p>
                <span className="text-sm text-slate-400">— Leading with vision</span>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
