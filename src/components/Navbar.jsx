import { useEffect, useState } from 'react'
import { Menu, X, LogIn, Sparkles } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'AI Solutions', href: '#ai-solutions' },
  { label: 'Candidates', href: '#candidates' },
  { label: 'Employers', href: '#employers' },
  { label: 'Membership', href: '#membership' },
  { label: 'About Us', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('#home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => l.href.slice(1))
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const linkClass = (href) =>
    `rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
      active === href
        ? 'bg-purple/10 text-purple'
        : 'text-slate-600 hover:bg-slate-100 hover:text-navy'
    }`

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 w-full bg-white transition-all duration-300 ${
        scrolled
          ? 'shadow-lg shadow-navy/5'
          : 'shadow-[inset_0_-1px_0_0_rgba(7,26,61,0.08)]'
      }`}
    >
      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 transition-all duration-300 lg:px-8 ${
          scrolled ? 'py-2.5' : 'py-4'
        }`}
        aria-label="Primary"
      >
        <a href="#home" className="flex flex-col" onClick={() => setOpen(false)}>
          <span className="font-display text-xl font-bold leading-none tracking-tight text-navy md:text-2xl">
            Nex<span className="text-purple">Rise</span>
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brightblue">
            Talent Solutions
          </span>
          <span className="mt-0.5 hidden text-[10px] text-slate-400 md:block">
            A Division of Shimvenkat Training and Placement Pvt Ltd
          </span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors hover:text-purple"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Login
          </a>
          <a
            href="#membership"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-purple px-5 py-2.5 font-display text-sm font-semibold text-white shadow-md shadow-purple/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-purple/40"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Join NexRise
          </a>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-navy transition-colors hover:bg-slate-100 lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-slate-100 bg-white px-5 pb-6 pt-3 shadow-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-base font-medium text-slate-700 transition-colors hover:bg-mist hover:text-purple"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4">
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-deepblue/20 px-5 py-3 font-display text-sm font-semibold text-navy"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Login
            </a>
            <a
              href="#membership"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-purple px-5 py-3 font-display text-sm font-semibold text-white shadow-md shadow-purple/25"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Join NexRise
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
