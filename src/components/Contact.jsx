import { useState } from 'react'
import {
  Mail,
  Phone,
  Globe,
  MapPin,
  Send,
  CheckCircle2,
  Loader2,
  AlertTriangle,
} from 'lucide-react'
import { insertRow } from '../lib/supabaseClient'
import { SectionHeading } from './ui'
import ScrollReveal from './ScrollReveal'

const FIELD_STYLES =
  'w-full rounded-xl border border-slate-200 bg-mist/60 px-4 py-3 text-sm text-navy outline-none transition-all focus:border-purple focus:bg-white focus:ring-2 focus:ring-purple/20 placeholder:text-slate-400'

const CONTACTS = [
  {
    icon: Phone,
    label: 'Phone',
    value: '+91 79811 91895',
    href: 'tel:+917981191895',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'nexrisetalent@gmail.com',
    href: 'mailto:nexrisetalent@gmail.com',
  },
  {
    icon: Globe,
    label: 'Website',
    value: 'www.nexrisetalent.com',
    href: 'https://www.nexrisetalent.com',
  },
  {
    icon: MapPin,
    label: 'Location',
    value: 'Remote | Pan India | Global Opportunities',
    href: null,
  },
]

export default function Contact() {
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    const form = e.target
    const data = new FormData(form)
    if (data.get('website')) {
      setStatus('sent')
      form.reset()
      return
    }
    const payload = {
      name: (data.get('name') || '').trim(),
      email: (data.get('email') || '').trim(),
      phone: data.get('phone') || null,
      subject: data.get('subject'),
      message: (data.get('message') || '').trim(),
    }
    setStatus('sending')
    setError('')
    const result = await insertRow('contact_submissions', payload)
    if (result.ok) {
      setStatus('sent')
      form.reset()
    } else {
      setStatus('error')
      setError(result.error)
    }
  }

  return (
    <section id="contact" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Get in Touch"
          title="Let's Build Your Future Together"
          subtitle="Whether you're a candidate ready to grow or an employer ready to hire — we're one message away."
        />

        <div className="grid gap-10 lg:grid-cols-5 lg:gap-14">
          <ScrollReveal className="lg:col-span-2">
            <div className="flex h-full flex-col gap-6 rounded-[2rem] bg-gradient-to-br from-deepblue to-navy p-8 text-white">
              <h3 className="font-display text-xl font-bold">
                Contact Information
              </h3>
              <p className="text-sm leading-relaxed text-slate-300">
                Reach out to our team for membership, corporate hiring or any
                query about the NexRise Talent Universe.
              </p>
              <ul className="mt-2 space-y-5">
                {CONTACTS.map((c) => (
                  <li key={c.label} className="flex items-center gap-4">
                    <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-white/10 text-sky-300">
                      <c.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-400">
                        {c.label}
                      </p>
                      {c.href ? (
                        <a
                          href={c.href}
                          className="text-sm font-semibold text-white hover:text-sky-300"
                        >
                          {c.value}
                        </a>
                      ) : (
                        <p className="text-sm font-semibold text-white">
                          {c.value}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-auto rounded-2xl border border-white/15 bg-white/5 p-5">
                <p className="text-sm font-semibold text-sky-300">
                  Response within 24 hours
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Our career advisors are available Mon–Sat, 10 AM – 7 PM IST.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={150} className="lg:col-span-3">
            <form
              onSubmit={onSubmit}
              className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-xl shadow-navy/5 md:p-8"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  name="website"
                  autoComplete="off"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="hidden"
                />
                <div>
                  <label htmlFor="c-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Full Name
                  </label>
                  <input id="c-name" name="name" type="text" required maxLength={100} placeholder="Your name" className={FIELD_STYLES} />
                </div>
                <div>
                  <label htmlFor="c-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email Address
                  </label>
                  <input id="c-email" name="email" type="email" required maxLength={254} placeholder="you@example.com" className={FIELD_STYLES} />
                </div>
                <div>
                  <label htmlFor="c-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Phone (optional)
                  </label>
                  <input id="c-phone" name="phone" type="tel" maxLength={20} placeholder="+91 XXXXX XXXXX" className={FIELD_STYLES} />
                </div>
                <div>
                  <label htmlFor="c-subject" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Subject
                  </label>
                  <select id="c-subject" name="subject" required className={FIELD_STYLES}>
                    <option value="" disabled>
                      Select a subject
                    </option>
                    <option>Candidate Enquiry</option>
                    <option>Employer / Corporate Hiring</option>
                    <option>Membership &amp; Plans</option>
                    <option>Partnership / Institution</option>
                    <option>General Query</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="c-message" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Message
                  </label>
                  <textarea
                    id="c-message"
                    name="message"
                    required
                    maxLength={2000}
                    rows="5"
                    placeholder="Tell us about your goals or hiring needs..."
                    className={FIELD_STYLES}
                  />
                </div>
              </div>

              {status === 'sent' && (
                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-green/20 bg-green/10 p-4">
                  <CheckCircle2 className="h-6 w-6 flex-none text-green" aria-hidden="true" />
                  <p className="text-sm font-semibold text-green">
                    Thank you! Your message has been submitted. Our team will
                    respond within 24 hours.
                  </p>
                </div>
              )}

              {status === 'error' && (
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4">
                  <AlertTriangle className="h-5 w-5 flex-none text-red-600" aria-hidden="true" />
                  <p className="text-sm font-medium text-red-700">{error}</p>
                </div>
              )}

              {status !== 'sent' && (
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deepblue via-purple to-purple px-8 py-4 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-purple/40 disabled:opacity-70 sm:w-auto"
                >
                  {status === 'sending' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Send Message
                    </>
                  )}
                </button>
              )}
            </form>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
