import {
  BrainCircuit,
  ShieldCheck,
  LineChart,
  ClipboardCheck,
  HeartHandshake,
  Globe2,
} from 'lucide-react'
import { SectionHeading } from './ui'
import ScrollReveal from './ScrollReveal'

const BENEFITS = [
  {
    icon: BrainCircuit,
    title: 'AI-Powered Talent Intelligence',
    desc: 'Real-time career and hiring insights powered by advanced AI models.',
    accent: 'purple',
  },
  {
    icon: ShieldCheck,
    title: 'Verified & Trusted Ecosystem',
    desc: 'Blockchain-like verified profiles — no more fake résumés.',
    accent: 'green',
  },
  {
    icon: ClipboardCheck,
    title: 'Post-Placement Success Coaching',
    desc: 'Every hire gets a 30-day AI-backed success program.',
    accent: 'brightblue',
  },
  {
    icon: LineChart,
    title: 'Predictive Hiring Analytics',
    desc: 'Forecast retention, growth and the right role before you hire.',
    accent: 'green',
  },
  {
    icon: HeartHandshake,
    title: 'Lifetime Career Support',
    desc: 'Your AI career partner stays with you for your whole career.',
    accent: 'purple',
  },
  {
    icon: Globe2,
    title: 'Remote Recruitments Across India',
    desc: 'Pan-India talent access with global opportunities built in.',
    accent: 'brightblue',
  },
]

const ACCENTS = {
  purple: 'bg-purple/10 text-purple group-hover:shadow-purple/30',
  green: 'bg-green/10 text-green group-hover:shadow-green/30',
  brightblue: 'bg-brightblue/10 text-brightblue group-hover:shadow-brightblue/30',
}

export default function WhyNexrise() {
  return (
    <section id="about" className="bg-mist py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Why Choose Us"
          title="Why NexRise?"
          subtitle="The perfect balance of artificial intelligence and human empathy in every career decision."
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit, i) => (
            <ScrollReveal
              key={benefit.title}
              delay={(i % 3) * 100}
              className="group rounded-3xl border border-slate-100 bg-white p-7 shadow-lg shadow-navy/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl ${ACCENTS[benefit.accent]}`}
              >
                <benefit.icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-navy">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {benefit.desc}
              </p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
