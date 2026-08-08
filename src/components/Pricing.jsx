import { Check, Crown, Building2, User } from 'lucide-react'
import { SectionHeading } from './ui'
import ScrollReveal from './ScrollReveal'

const PLANS = [
  {
    id: 'candidate',
    name: 'Candidate Membership',
    icon: User,
    price: '₹999',
    period: '/YEAR',
    tagline: 'Your AI Digital Twin, always by your side.',
    features: [
      'AI Digital Twin',
      'Resume Optimizer',
      'Interview Simulator',
      'Career Insights & More',
    ],
    cta: 'Get Started',
    href: '#career-twin',
    accent: 'green',
    popular: false,
  },
  {
    id: 'premium',
    name: 'Premium Membership',
    icon: Crown,
    price: '₹4,999',
    period: '/YEAR',
    tagline: 'The complete AI career advantage.',
    features: [
      'Everything in Basic+',
      'AI Mentor',
      'Unlimited Mock Interviews',
      'Salary Predictor',
      'Priority Placement',
    ],
    cta: 'Go Premium',
    href: '#contact',
    accent: 'purple',
    popular: true,
  },
  {
    id: 'employer',
    name: 'Employer Subscription',
    icon: Building2,
    price: '₹25,000 – ₹2,00,000',
    period: '/YEAR',
    tagline: 'Scale hiring with verified AI talent intelligence.',
    features: [
      'Verified Talent Access',
      'Hiring Analytics',
      'Workforce Planning',
      'Retention & Succession Insights',
    ],
    cta: 'Contact Sales',
    href: '#contact',
    accent: 'brightblue',
    popular: false,
  },
]

export default function Pricing() {
  return (
    <section id="membership" className="bg-mist py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Membership"
          title="Membership Plans"
          subtitle="Simple, transparent pricing to power your career — or your entire workforce."
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6 lg:gap-8">
          {PLANS.map((plan, i) => (
            <ScrollReveal
              key={plan.id}
              delay={i * 120}
              className={`relative flex flex-col rounded-3xl p-7 transition-all duration-300 ${
                plan.popular
                  ? 'bg-gradient-to-b from-navy to-deepblue text-white shadow-2xl shadow-purple/30 ring-2 ring-purple/60 hover:-translate-y-2'
                  : 'border border-slate-100 bg-white text-navy shadow-lg shadow-navy/5 hover:-translate-y-2 hover:shadow-2xl hover:shadow-navy/15'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple to-purple-soft px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-lg shadow-purple/30">
                  Popular
                </span>
              )}

              <div className="flex items-center gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    plan.popular
                      ? 'bg-white/10 text-gold'
                      : plan.accent === 'green'
                        ? 'bg-green/10 text-green'
                        : 'bg-brightblue/10 text-brightblue'
                  }`}
                >
                  <plan.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3
                  className={`font-display text-lg font-bold uppercase leading-tight ${
                    plan.popular ? 'text-white' : 'text-navy'
                  }`}
                >
                  {plan.name}
                </h3>
              </div>

              <div className="mt-6 flex items-end gap-2">
                <span
                  className={`font-display text-3xl font-bold tracking-tight ${
                    plan.popular
                      ? 'text-gold'
                      : 'text-navy'
                  }`}
                >
                  {plan.price}
                </span>
                <span
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    plan.popular ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {plan.period}
                </span>
              </div>
              <p
                className={`mt-2 text-sm ${
                  plan.popular ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {plan.tagline}
              </p>

              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm">
                    <span
                      className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full ${
                        plan.popular
                          ? 'bg-green/25 text-green-soft'
                          : 'bg-green/10 text-green'
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span
                      className={plan.popular ? 'text-slate-100' : 'text-slate-600'}
                    >
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <a
                href={plan.href}
                className={`mt-8 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-wider transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                  plan.popular
                    ? 'bg-gradient-to-r from-purple to-purple-soft text-white shadow-lg shadow-purple/40 hover:shadow-xl hover:shadow-purple/50 focus-visible:ring-purple'
                    : plan.accent === 'green'
                      ? 'border-2 border-deepblue/20 text-navy hover:border-green hover:text-green hover:shadow-lg hover:shadow-green/15 focus-visible:ring-green'
                      : 'border-2 border-deepblue/20 text-navy hover:border-brightblue hover:text-brightblue hover:shadow-lg hover:shadow-brightblue/15 focus-visible:ring-brightblue'
                }`}
              >
                {plan.cta}
              </a>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal className="mt-10 text-center text-sm text-slate-500">
          All plans include lifetime career support.{' '}
          <a href="#contact" className="font-semibold text-purple hover:underline">
            Talk to our team
          </a>{' '}
          for custom corporate plans.
        </ScrollReveal>
      </div>
    </section>
  )
}
