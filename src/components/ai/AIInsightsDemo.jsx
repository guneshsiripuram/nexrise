import { useState } from 'react'
import { BadgeCheck, TrendingUp, Filter, Inbox } from 'lucide-react'
import { DemoBadge } from './shared'

const ACCENT_TEXT = {
  green: 'text-green',
  purple: 'text-purple',
  blue: 'text-brightblue',
}

const ACCENT_SOFT = {
  green: 'bg-green/10',
  purple: 'bg-purple/10',
  blue: 'bg-brightblue/10',
}

export default function AIInsightsDemo({ demo }) {
  const [filter, setFilter] = useState('all')
  const rows = filter === 'all' ? demo.rows : demo.rows.filter((r) => r.filter === filter)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-navy">{demo.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{demo.subtitle}</p>
        </div>
        <DemoBadge />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {demo.kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-lg shadow-navy/5"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {kpi.label}
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-navy">{kpi.value}</p>
            <p
              className={`mt-1 flex items-center gap-1.5 text-xs font-semibold ${ACCENT_TEXT[kpi.accent] || 'text-green'}`}
            >
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              {kpi.delta}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Filter className="h-3.5 w-3.5" aria-hidden="true" />
          Filter
        </span>
        {demo.filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
              filter === f.id
                ? 'border-transparent bg-gradient-to-r from-deepblue to-purple text-white shadow-md'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-navy'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg shadow-navy/5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-mist/60">
                {demo.columns.map((c) => (
                  <th
                    key={c}
                    className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={demo.columns.length} className="px-5 py-12 text-center">
                    <Inbox className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm text-slate-500">{demo.emptyText}</p>
                  </td>
                </tr>
              )}
              {rows.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-slate-50 transition-colors last:border-0 hover:bg-mist/50"
                >
                  {row.cells.map((cell, j) => (
                    <td key={j} className="px-5 py-4 text-slate-600">
                      {j === 0 ? (
                        <span className="flex items-center gap-2 font-semibold text-navy">
                          {cell}
                          {row.badge && (
                            <span
                              className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${ACCENT_SOFT.green} text-green`}
                              title="Verified"
                            >
                              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          )}
                        </span>
                      ) : j === demo.columns.length - 1 && row.badge ? (
                        <span className="rounded-full bg-green/10 px-3 py-1 text-xs font-semibold text-green">
                          {cell}
                        </span>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
