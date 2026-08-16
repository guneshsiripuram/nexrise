export const FIELD_STYLES =
  'w-full rounded-xl border border-slate-200 bg-mist/60 px-4 py-3 text-sm text-navy outline-none transition-all focus:border-purple focus:bg-white focus:ring-2 focus:ring-purple/20 placeholder:text-slate-400'

export const LABEL_STYLES =
  'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500'

export function DemoBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-purple/20 bg-purple/5 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-purple">
      <span className="h-1.5 w-1.5 rounded-full bg-purple animate-glow-pulse" aria-hidden="true" />
      Interactive Demo
    </span>
  )
}

export function DemoNote({ tone = 'ok', children }) {
  const tones = {
    ok: 'border-green/20 bg-green/10 text-green',
    warn: 'border-amber-300 bg-amber-50 text-amber-800',
  }
  return (
    <p
      className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium ${tones[tone]}`}
    >
      <span aria-hidden="true" className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-current/10">
        {tone === 'ok' ? (
          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor">
            <path d="M9.9 2.3a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 0 1-1.06 0l-2.5-2.5a.75.75 0 0 1 1.06-1.06L4.4 6.65l4.44-4.35a.75.75 0 0 1 1.06 0z" />
          </svg>
        ) : (
          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor">
            <path d="M6 1a.75.75 0 0 1 .67.42l4.5 9a.75.75 0 0 1-.67 1.08H1.5a.75.75 0 0 1-.67-1.08l4.5-9A.75.75 0 0 1 6 1zm0 3.25a.75.75 0 0 0-.75.75v2.5a.75.75 0 0 0 1.5 0V5a.75.75 0 0 0-.75-.75zM6 9.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
          </svg>
        )}
      </span>
      <span>{children}</span>
    </p>
  )
}
