import {
  UserCheck,
  Building,
  HandCoins,
  GraduationCap,
  BarChart3,
  Handshake,
} from 'lucide-react'
import { SectionHeading } from './ui'
import ScrollReveal from './ScrollReveal'

const REVENUE_STREAMS = [
  {
    icon: UserCheck,
    title: 'Candidate Membership Fees',
    desc: 'Annual AI Digital Twin and career tools subscription.',
  },
  {
    icon: Building,
    title: 'Employer Subscription',
    desc: 'Recurring access to verified talent intelligence.',
  },
  {
    icon: HandCoins,
    title: 'Placement Fees',
    desc: 'Success-based fees on every successful placement.',
  },
  {
    icon: GraduationCap,
    title: 'AI Career Coaching',
    desc: 'Premium 1-on-1 AI-assisted coaching programs.',
  },
  {
    icon: BarChart3,
    title: 'Corporate Talent Analytics',
    desc: 'Workforce insights and predictive analytics for businesses.',
  },
  {
    icon: Handshake,
    title: 'Upskilling Partnerships',
    desc: 'Certified courses and skilling collaborations.',
  },
]

export default function RevenueModel() {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Sustainability"
          title="Our Revenue Model"
          subtitle="A balanced, multi-stream model that keeps the ecosystem growing for candidates, employers and partners."
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {REVENUE_STREAMS.map((stream, i) => (
            <ScrollReveal
              key={stream.title}
              delay={(i % 3) * 100}
              className="group flex items-start gap-4 rounded-3xl border border-slate-100 bg-mist/40 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-purple/20 hover:bg-white hover:shadow-xl hover:shadow-navy/10"
            >
              <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-gradient-to-br from-deepblue to-purple text-white shadow-lg shadow-purple/25 transition-all duration-300 group-hover:scale-110 group-hover:shadow-purple/40">
                <stream.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-navy">
                  {stream.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  {stream.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
