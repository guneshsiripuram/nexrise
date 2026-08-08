import ScrollReveal from './ScrollReveal'

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  light = false,
  align = 'center',
}) {
  const alignCls =
    align === 'left' ? 'text-left items-start' : 'text-center items-center'
  return (
    <ScrollReveal className={`flex flex-col gap-4 ${alignCls} mb-12 md:mb-16`}>
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] ${
            light
              ? 'bg-white/10 text-green-300 ring-1 ring-white/15'
              : 'bg-purple-50 text-purple ring-1 ring-purple/15'
          }`}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className={`font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-[2.75rem] ${
          light ? 'text-white' : 'text-navy'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`max-w-2xl text-base leading-relaxed md:text-lg ${
            light ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          {subtitle}
        </p>
      )}
    </ScrollReveal>
  )
}

export function PrimaryButton({
  children,
  href,
  type,
  onClick,
  className = '',
}) {
  const classes = `group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-deepblue via-purple to-purple px-7 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-purple/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple focus-visible:ring-offset-2 ${className}`
  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    )
  }
  return (
    <button type={type || 'button'} onClick={onClick} className={classes}>
      {children}
    </button>
  )
}

export function SecondaryButton({
  children,
  href,
  type,
  onClick,
  className = '',
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full border-2 border-deepblue/20 bg-white px-7 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-navy transition-all duration-300 hover:-translate-y-0.5 hover:border-brightblue hover:text-brightblue hover:shadow-lg hover:shadow-brightblue/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-brightblue focus-visible:ring-offset-2 ${className}`
  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    )
  }
  return (
    <button type={type || 'button'} onClick={onClick} className={classes}>
      {children}
    </button>
  )
}

export function CheckItem({ children, color = 'text-green' }) {
  return (
    <li className="flex items-start gap-2.5 text-sm text-slate-600">
      <span
        className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full ${color} bg-green-50 ring-1 ring-green/20`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor">
          <path d="M9.9 2.3a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 0 1-1.06 0l-2.5-2.5a.75.75 0 0 1 1.06-1.06L4.4 6.65l4.44-4.35a.75.75 0 0 1 1.06 0z" />
        </svg>
      </span>
      <span>{children}</span>
    </li>
  )
}

export function GlowDot({ color = 'bg-green' }) {
  return (
    <span className="relative inline-flex h-2 w-2">
      <span
        className={`absolute inline-flex h-full w-full rounded-full ${color} opacity-70 animate-ping`}
      />
      <span
        className={`relative inline-flex h-2 w-2 rounded-full ${color}`}
      />
    </span>
  )
}
