import { useState } from 'react'
import { ScanLine, Loader2, Target, GraduationCap, TrendingUp, ListChecks, RefreshCw, Sparkles } from 'lucide-react'
import { FIELD_STYLES, LABEL_STYLES, DemoBadge, DemoNote } from './shared'

function ResultSection({ icon: Icon, label, children, accent }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <p className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500`}>
        <Icon className={`h-4 w-4 ${accent.text}`} aria-hidden="true" />
        {label}
      </p>
      <div className="mt-2.5">{children}</div>
    </div>
  )
}

export default function AIFormDemo({ demo, accent = 'green' }) {
  const initial = {}
  demo.fields.forEach((f) => {
    initial[f.key] = ''
  })

  const [values, setValues] = useState(initial)
  const [phase, setPhase] = useState('idle') // idle | busy | done
  const [result, setResult] = useState(null)
  const [activePrefill, setActivePrefill] = useState(null)

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    setResult(null)
    setPhase('idle')
    setActivePrefill(null)
  }

  const applyPrefill = (prefill) => {
    setValues((v) => ({ ...v, ...prefill.values }))
    setResult(null)
    setPhase('idle')
    setActivePrefill(prefill.label)
  }

  const analyze = (e) => {
    e.preventDefault()
    if (phase === 'busy') return
    setPhase('busy')
    setResult(null)
    setTimeout(() => {
      setResult(demo.analyze(values))
      setPhase('done')
    }, 1800)
  }

  const reset = () => {
    setValues(initial)
    setResult(null)
    setPhase('idle')
    setActivePrefill(null)
  }

  const ready = demo.fields.every((f) => !f.required || String(values[f.key] || '').trim().length > 0)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-navy">{demo.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{demo.subtitle}</p>
        </div>
        <DemoBadge />
      </div>

      {demo.prefills && demo.prefills.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Try a demo:
          </span>
          {demo.prefills.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPrefill(p)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                activePrefill === p.label
                  ? `${accent.chip}`
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-navy'
              }`}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:gap-8">
        <form
          onSubmit={analyze}
          className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-xl shadow-navy/5 md:p-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {demo.fields.map((f) => (
              <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <label htmlFor={`ai-${f.key}`} className={LABEL_STYLES}>
                  {f.label}
                </label>
                {f.type === 'select' ? (
                  <select
                    id={`ai-${f.key}`}
                    required={f.required}
                    value={values[f.key]}
                    onChange={set(f.key)}
                    className={FIELD_STYLES}
                  >
                    <option value="" disabled>
                      Select…
                    </option>
                    {f.options.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea
                    id={`ai-${f.key}`}
                    required={f.required}
                    rows={f.rows || 4}
                    value={values[f.key]}
                    onChange={set(f.key)}
                    placeholder={f.placeholder}
                    className={FIELD_STYLES}
                  />
                ) : (
                  <input
                    id={`ai-${f.key}`}
                    type={f.type}
                    required={f.required}
                    min={f.min}
                    max={f.max}
                    value={values[f.key]}
                    onChange={set(f.key)}
                    placeholder={f.placeholder}
                    className={FIELD_STYLES}
                  />
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={!ready || phase === 'busy'}
            className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r px-8 py-4 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 ${accent.gradient} ${accent.glow}`}
          >
            {phase === 'busy' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {demo.busyLabel || 'Analysing…'}
              </>
            ) : (
              <>
                <ScanLine className="h-4 w-4" aria-hidden="true" />
                {demo.runLabel}
              </>
            )}
          </button>
        </form>

        <div className="flex flex-col rounded-[2rem] border border-slate-100 bg-gradient-to-b from-mist to-white p-6 shadow-xl shadow-navy/5 md:p-7">
          {phase === 'idle' && (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
              <span className={`flex h-16 w-16 items-center justify-center rounded-2xl ${accent.softBg} ${accent.text} animate-float`}>
                <ScanLine className="h-8 w-8" aria-hidden="true" />
              </span>
              <p className="max-w-xs text-sm text-slate-500">
                Fill in your details and press{' '}
                <span className="font-semibold text-navy">{demo.runLabel}</span> to see your
                personalised result.
              </p>
            </div>
          )}

          {phase === 'busy' && (
            <div className="relative flex flex-1 flex-col items-center justify-center gap-6 overflow-hidden py-16">
              <div className="relative w-full max-w-sm rounded-2xl border border-purple/20 bg-white p-6 shadow-lg">
                <div
                  className="pointer-events-none absolute inset-x-4 h-1 rounded-full bg-gradient-to-r from-transparent via-purple to-transparent shadow-[0_0_14px_2px_rgba(102,51,153,0.6)] animate-scan"
                  aria-hidden="true"
                />
                {[70, 50, 85, 40].map((w, i) => (
                  <div key={i} className="mb-3 space-y-1.5">
                    <div className="h-2.5 rounded-full bg-slate-100" style={{ width: '80%' }} />
                    <div className="h-2.5 rounded-full bg-slate-100" style={{ width: `${w}%` }} />
                  </div>
                ))}
                <p className="flex items-center gap-2 pt-2 text-xs font-semibold uppercase tracking-wider text-purple">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  {demo.busyLabel || 'Analysing…'}
                </p>
              </div>
            </div>
          )}

          {phase === 'done' && result && (
            <div className="flex flex-1 flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-1 items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div
                    className={`flex h-16 w-16 flex-none items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${accent.hub}`}
                  >
                    <span className="font-display text-lg font-bold">
                      {result.metric.value}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {result.metric.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{result.metric.hint}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={reset}
                  className="ml-3 flex h-10 w-10 flex-none items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-purple hover:text-purple"
                  aria-label="Run again"
                  title="Run again"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <ResultSection icon={Target} label="Recommendation" accent={accent}>
                <p className="font-display text-base font-bold text-navy">
                  {result.recommendation.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {result.recommendation.text}
                </p>
              </ResultSection>

              {result.chips && (
                <ResultSection icon={GraduationCap} label={result.chips.label} accent={accent}>
                  <div className="flex flex-wrap gap-2">
                    {result.chips.items.map((c) => (
                      <span
                        key={c}
                        className="rounded-full border border-purple/20 bg-purple/5 px-3 py-1.5 text-xs font-semibold text-purple"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </ResultSection>
              )}

              {result.steps && (
                <ResultSection icon={ListChecks} label={result.steps.label} accent={accent}>
                  <ul className="space-y-2">
                    {result.steps.items.map((s) => (
                      <li key={s} className="flex items-start gap-2 text-sm text-slate-600">
                        <TrendingUp className={`mt-0.5 h-4 w-4 flex-none ${accent.text}`} aria-hidden="true" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </ResultSection>
              )}

              {result.note && <DemoNote tone={result.note.tone}>{result.note.text}</DemoNote>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
