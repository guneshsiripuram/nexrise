import { Mail, Phone, Globe, MapPin } from 'lucide-react'

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'currentColor',
  className: 'h-4.5 w-4.5',
  'aria-hidden': 'true',
}

const SOCIALS = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com',
    icon: (
      <svg {...iconProps}>
        <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com',
    icon: (
      <svg {...iconProps}>
        <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07zM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.9 5.9 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.9 5.9 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.13A5.9 5.9 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.85-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0z" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com',
    icon: (
      <svg {...iconProps}>
        <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com',
    icon: (
      <svg {...iconProps}>
        <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.02 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.32l-.53 3.49h-2.79V24C19.61 23.09 24 18.09 24 12.07z" />
      </svg>
    ),
  },
]

const QUICK_LINKS = [
  { label: 'AI Solutions', href: '#ai-solutions' },
  { label: 'Candidates', href: '#candidates' },
  { label: 'Employers', href: '#employers' },
  { label: 'Membership', href: '#membership' },
  { label: 'About Us', href: '#about' },
  { label: 'AI Career Demo', href: '#career-twin' },
]

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-navy-deep text-slate-300">
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-4 lg:gap-8">
          <div className="lg:col-span-2">
            <p className="font-display text-2xl font-bold text-white">
              Nex<span className="text-purple-soft">Rise</span>{' '}
              <span className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-300">
                Talent Solutions
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              A Division of Shimvenkat Training and Placement Pvt Ltd
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Building Digital Careers, Not Just Filling Jobs. An AI-powered
              recruitment and talent intelligence company for India&apos;s
              future workforce.
            </p>
            <div className="mt-6 flex gap-3">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-all duration-300 hover:-translate-y-1 hover:border-purple-soft hover:bg-purple-soft hover:text-white"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.href + l.label}>
                  <a
                    href={l.href}
                    className="text-sm text-slate-400 transition-colors hover:text-sky-300"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Contact
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li>
                <a
                  href="tel:+917981191895"
                  className="flex items-center gap-2.5 text-slate-400 transition-colors hover:text-sky-300"
                >
                  <Phone className="h-4 w-4 flex-none text-purple-soft" aria-hidden="true" />
                  +91 79811 91895
                </a>
              </li>
              <li>
                <a
                  href="mailto:nexrisetalent@gmail.com"
                  className="flex items-center gap-2.5 text-slate-400 transition-colors hover:text-sky-300"
                >
                  <Mail className="h-4 w-4 flex-none text-purple-soft" aria-hidden="true" />
                  nexrisetalent@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://www.nexrisetalent.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-slate-400 transition-colors hover:text-sky-300"
                >
                  <Globe className="h-4 w-4 flex-none text-purple-soft" aria-hidden="true" />
                  www.nexrisetalent.com
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-slate-400">
                <MapPin className="mt-0.5 h-4 w-4 flex-none text-purple-soft" aria-hidden="true" />
                Remote | Pan India | Global Opportunities
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 md:flex-row">
          <p className="text-xs text-slate-500">
            © {year} NexRise Talent Solutions · A Division of Shimvenkat
            Training and Placement Pvt Ltd. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs">
            <a href="#contact" className="text-slate-500 transition-colors hover:text-sky-300">
              Privacy Policy
            </a>
            <a href="#contact" className="text-slate-500 transition-colors hover:text-sky-300">
              Terms &amp; Conditions
            </a>
            <a href="#contact" className="text-slate-500 transition-colors hover:text-sky-300">
              Contact Us
            </a>
            <a href="/admin" className="text-slate-500 transition-colors hover:text-sky-300">
              Admin Dashboard
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
