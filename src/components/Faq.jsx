import { useState } from 'react'
import { ChevronDown, MessageCircleQuestion } from 'lucide-react'
import { SectionHeading } from './ui'
import ScrollReveal from './ScrollReveal'

const FAQS = [
  {
    q: 'What is an AI Career Digital Twin?',
    a: 'It is a living, evolving AI profile that tracks your skills, certifications, projects, communication and leadership scores, salary prediction and promotion readiness. It grows with your career and updates every day — so employers always see your real-time potential, not just an old résumé.',
  },
  {
    q: 'Who can join the NexRise Talent Universe?',
    a: 'The Talent Universe is invite-only and open to students, working professionals, and employers. Candidates get an AI Career Partner for guidance and growth, while employers get verified talent access with predictive hiring analytics.',
  },
  {
    q: 'What do the membership plans include?',
    a: 'The Candidate Membership (₹999/year) includes your AI Digital Twin, resume optimizer and interview simulator. Premium (₹4,999/year) adds an AI Mentor, unlimited mock interviews, salary predictor and priority placement. Employer plans are customised from ₹25,000/year.',
  },
  {
    q: 'How does the AI Hiring Warranty work?',
    a: 'After placement, AI analyzes performance gaps and creates a personalised 30-day learning plan with weekly performance reports and an AI Coach. This drives better retention and stronger results for both the candidate and the employer.',
  },
  {
    q: 'Is the career analysis in the demo real AI?',
    a: 'The demo on this page uses a smart mock engine to showcase the concept. In the live product, your Digital Twin performs deep, real-time analysis using your verified profile data to generate recommendations.',
  },
  {
    q: 'How do I contact the team for corporate hiring?',
    a: 'Use the contact form on this page, email us at nexrisetalent@gmail.com, or call +91 79811 91895. Our employer success team responds within 24 hours with a tailored workforce plan.',
  },
]

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="bg-mist py-20 md:py-28">
      <div className="mx-auto max-w-4xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="FAQ"
          title="Frequently Asked Questions"
          subtitle="Everything you need to know about the NexRise Talent Universe."
        />

        <div className="space-y-4">
          {FAQS.map((faq, i) => {
            const open = openIndex === i
            return (
              <ScrollReveal key={faq.q} delay={i * 60}>
                <div
                  className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                    open
                      ? 'border-purple/30 shadow-lg shadow-purple/10'
                      : 'border-slate-100 shadow-sm hover:border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(open ? -1 : i)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <span className="flex items-center gap-3">
                      <MessageCircleQuestion
                        className={`h-5 w-5 flex-none ${open ? 'text-purple' : 'text-slate-400'}`}
                        aria-hidden="true"
                      />
                      <span className="font-display text-sm font-semibold text-navy md:text-base">
                        {faq.q}
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 flex-none text-slate-400 transition-transform duration-300 ${open ? 'rotate-180 text-purple' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="border-t border-slate-100 px-5 pb-5 pt-4 text-sm leading-relaxed text-slate-600 md:pl-14">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
