import { useCallback, useEffect, useState } from 'react'
import {
  Users,
  Mail,
  BrainCircuit,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  Database,
  KeyRound,
  RefreshCw,
  Inbox,
  UserCheck,
  Route,
  Download,
  FileText,
  Briefcase,
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function orDash(value) {
  return value || '—'
}

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-lg shadow-navy/5">
      <span
        className={`flex h-12 w-12 flex-none items-center justify-center rounded-2xl ${accent}`}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div>
        <p className="font-display text-2xl font-bold text-navy">{value}</p>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>
      </div>
    </div>
  )
}

function SetupScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist p-6">
      <div className="w-full max-w-lg rounded-[2rem] border border-slate-100 bg-white p-8 text-center shadow-xl shadow-navy/5">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple/10 text-purple">
          <Database className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy">
          Supabase Not Configured
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          The admin dashboard needs a Supabase connection. Add your project
          details to a <code className="rounded bg-mist px-1.5 py-0.5 font-mono text-xs text-purple">.env</code> file:
        </p>
        <pre className="mt-4 overflow-x-auto rounded-2xl bg-navy p-4 text-left font-mono text-xs leading-relaxed text-green-soft">
{`VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key`}
        </pre>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Then run <code className="font-mono text-xs">npm run dev</code> again.
          The full setup steps are in <code className="font-mono text-xs">.env.example</code> and{' '}
          <code className="font-mono text-xs">supabase/schema.sql</code>.
        </p>
      </div>
    </div>
  )
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    setLoading(false)
    if (authError) {
      setError(authError.message)
    } else {
      onLogin()
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy to-deepblue p-6">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-2xl">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple/10 text-purple">
          <KeyRound className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy">
          Admin Sign In
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in to view candidate registrations, enquiries and assessments.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@nexrisetalent.com"
              className="w-full rounded-xl border border-slate-200 bg-mist/60 px-4 py-3 text-sm text-navy outline-none transition-all focus:border-purple focus:bg-white focus:ring-2 focus:ring-purple/20"
            />
          </div>
          <div>
            <label htmlFor="admin-pass" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Password
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 bg-mist/60 px-4 py-3 text-sm text-navy outline-none transition-all focus:border-purple focus:bg-white focus:ring-2 focus:ring-purple/20"
            />
          </div>
          {error && (
            <p className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deepblue to-purple px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-lg shadow-purple/25 transition-all hover:-translate-y-0.5 disabled:opacity-70"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            )}
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="mt-5 rounded-xl bg-mist p-3 text-center text-[11px] text-slate-500">
          Create the admin user in Supabase (Authentication → Users → Add user)
          and sign in with those credentials.
        </p>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [session, setSession] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [data, setData] = useState({
    candidates: [],
    contacts: [],
    assessments: [],
    resumes: [],
    placements: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('overview')
  const [refreshing, setRefreshing] = useState(false)
  const [adminStatus, setAdminStatus] = useState('checking') // checking | admin | denied | error

  const fetchAll = useCallback(async () => {
    setRefreshing(true)
    setError('')
    try {
      const [c, co, a, r, p] = await Promise.all([
        supabase
          .from('candidates')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('contact_submissions')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('career_assessments')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('candidate_resumes')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('placements')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50),
      ])
      if (c.error) throw c.error
      if (co.error) throw co.error
      if (a.error) throw a.error
      if (r.error) throw r.error
      if (p.error) throw p.error
      setData({ candidates: c.data, contacts: co.data, assessments: a.data, resumes: r.data, placements: p.data })
    } catch (err) {
      setError(`Could not load data: ${err.message}`)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  const checkRole = useCallback(async () => {
    setAdminStatus('checking')
    const { data, error } = await supabase.rpc('is_admin')
    if (error) {
      setAdminStatus('error')
      return
    }
    setAdminStatus(data === true ? 'admin' : 'denied')
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthChecked(true)
      if (data.session) checkRole()
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      if (s) {
        checkRole()
      } else {
        setAdminStatus('checking')
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [checkRole])

  useEffect(() => {
    if (!session || adminStatus !== 'admin') return
    fetchAll()

    const channel = supabase
      .channel('admin-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'candidates' },
        (payload) => {
          setData((d) => ({
            ...d,
            candidates: [payload.new, ...d.candidates].slice(0, 50),
          }))
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'contact_submissions' },
        (payload) => {
          setData((d) => ({
            ...d,
            contacts: [payload.new, ...d.contacts].slice(0, 50),
          }))
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'career_assessments' },
        (payload) => {
          setData((d) => ({
            ...d,
            assessments: [payload.new, ...d.assessments].slice(0, 50),
          }))
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'candidate_resumes' },
        (payload) => {
          setData((d) => ({
            ...d,
            resumes: [payload.new, ...d.resumes].slice(0, 50),
          }))
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'placements' },
        (payload) => {
          setData((d) => ({
            ...d,
            placements: [payload.new, ...d.placements].slice(0, 50),
          }))
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [session, adminStatus, fetchAll])

  if (!isSupabaseConfigured) return <SetupScreen />
  if (!authChecked) return null
  if (!session) return <LoginScreen onLogin={() => {}} />
  if (adminStatus === 'checking') return null
  if (adminStatus === 'denied') return <AccessDeniedScreen />
  if (adminStatus === 'error') {
    return (
      <AccessDeniedScreen message="Your administrator role could not be verified. Please make sure the security migration has been applied to your Supabase project, then try again." />
    )
  }

  const counts = {
    candidates: data.candidates.length,
    contacts: data.contacts.length,
    assessments: data.assessments.length,
  }
  const total = counts.candidates + counts.contacts + counts.assessments

  const recentActivity = [
    ...data.contacts.map((r) => ({
      id: r.id,
      type: 'Enquiry',
      label: r.name,
      sub: r.subject,
      time: r.created_at,
    })),
    ...data.candidates.map((r) => ({
      id: r.id,
      type: 'Candidate',
      label: r.full_name,
      sub: `${r.education || ''} · ${r.career_goal || 'Career goal not set'}`,
      time: r.created_at,
    })),
    ...data.assessments.map((r) => ({
      id: r.id,
      type: 'Assessment',
      label: r.candidate_name,
      sub: `${r.recommended_career || ''} · ${r.readiness_score ?? ''}%`,
      time: r.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 10)

  const TABS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'candidates', label: 'Candidates', icon: UserCheck },
    { id: 'messages', label: 'Messages', icon: Inbox },
    { id: 'assessments', label: 'Assessments', icon: BrainCircuit },
    { id: 'journey', label: 'Journey', icon: Route },
  ]

  const downloadResume = async (row) => {
    const { data, error } = await supabase.storage
      .from('resumes')
      .createSignedUrl(row.file_path, 120)
    if (error || !data?.signedUrl) {
      setError('Could not open this resume. Make sure the storage policies are applied.')
      return
    }
    window.open(data.signedUrl, '_blank')
  }

  return (
    <div className="min-h-screen bg-mist">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-purple-soft">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-bold leading-none">
                NexRise <span className="text-purple-soft">Admin</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Talent Intelligence Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => { fetchAll(); }}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
            <a
              href="/"
              className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to site
            </a>
            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="inline-flex items-center gap-2 rounded-full bg-purple px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-purple-soft"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-red-600" aria-hidden="true" />
            <p className="text-sm font-medium text-red-700">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard icon={Users} label="Total Candidates" value={counts.candidates} accent="bg-green/10 text-green" />
          <StatCard icon={Mail} label="Contact Enquiries" value={counts.contacts} accent="bg-brightblue/10 text-brightblue" />
          <StatCard icon={BrainCircuit} label="Career Assessments" value={counts.assessments} accent="bg-purple/10 text-purple" />
          <StatCard icon={Database} label="Total Submissions" value={total} accent="bg-gold/15 text-gold" />
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-display text-sm font-semibold transition-all ${
                tab === t.id
                  ? 'bg-gradient-to-r from-deepblue to-purple text-white shadow-md shadow-purple/25'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-purple/30 hover:text-purple'
              }`}
            >
              <t.icon className="h-4 w-4" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-[2rem] border border-slate-100 bg-white py-24 text-slate-500">
              <Loader2 className="h-8 w-8 animate-spin text-purple" aria-hidden="true" />
              <p className="text-sm font-medium">Loading dashboard...</p>
            </div>
          ) : tab === 'overview' ? (
            <div className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-lg shadow-navy/5 md:p-8">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy">
                <RefreshCw className="h-4 w-4 text-purple" aria-hidden="true" />
                Recent Activity
              </h2>
              {recentActivity.length === 0 ? (
                <p className="mt-6 text-center text-sm text-slate-400">
                  No submissions yet. Activity will appear here in real time.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {recentActivity.map((item) => (
                    <li key={item.id} className="flex items-center gap-4 py-3.5">
                      <span
                        className={`flex h-9 w-9 flex-none items-center justify-center rounded-xl text-xs font-bold ${
                          item.type === 'Candidate'
                            ? 'bg-green/10 text-green'
                            : item.type === 'Enquiry'
                              ? 'bg-brightblue/10 text-brightblue'
                              : 'bg-purple/10 text-purple'
                        }`}
                      >
                        {item.type === 'Candidate' ? 'C' : item.type === 'Enquiry' ? 'E' : 'A'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-navy">
                          {item.label}
                        </p>
                        <p className="truncate text-xs text-slate-500">{item.sub}</p>
                      </div>
                      <span className="flex-none rounded-full bg-mist px-3 py-1 text-[11px] font-semibold text-slate-500">
                        {item.type}
                      </span>
                      <span className="hidden w-40 flex-none text-right text-xs text-slate-400 md:block">
                        {formatDate(item.time)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : tab === 'candidates' ? (
            <TableCard
              title="Candidate Registrations"
              empty="No candidate registrations yet."
              head={['Name', 'Email', 'Phone', 'Education', 'Experience', 'Career Goal', 'Registered']}
            >
              {data.candidates.map((c) => (
                <tr key={c.id} className="border-b border-slate-100 last:border-0 hover:bg-mist/50">
                  <td className="px-4 py-3 text-sm font-semibold text-navy">{c.full_name}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{c.email}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{orDash(c.phone)}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{orDash(c.education)}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{orDash(c.experience)}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{orDash(c.career_goal)}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{formatDate(c.created_at)}</td>
                </tr>
              ))}
            </TableCard>
          ) : tab === 'messages' ? (
            <div className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-lg shadow-navy/5 md:p-8">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy">
                <Inbox className="h-4 w-4 text-brightblue" aria-hidden="true" />
                Contact Messages
              </h2>
              {data.contacts.length === 0 ? (
                <p className="mt-6 text-center text-sm text-slate-400">
                  No messages yet.
                </p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {data.contacts.map((m) => (
                    <li key={m.id} className="rounded-2xl border border-slate-100 bg-mist/40 p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-navy">{m.name}</p>
                        <a href={`mailto:${m.email}`} className="text-sm text-brightblue hover:underline">
                          {m.email}
                        </a>
                        {m.phone && <span className="text-sm text-slate-500">· {m.phone}</span>}
                        <span className="ml-auto text-xs text-slate-400">{formatDate(m.created_at)}</span>
                      </div>
                      <span className="mt-2 inline-block rounded-full bg-purple/10 px-3 py-1 text-xs font-semibold text-purple">
                        {orDash(m.subject)}
                      </span>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : tab === 'journey' ? (
            <div className="flex flex-col gap-6">
              <div className="overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-lg shadow-navy/5">
                <div className="flex items-center gap-2 p-6 md:p-8">
                  <FileText className="h-5 w-5 text-brightblue" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-navy">Resume Uploads</h2>
                </div>
                {data.resumes.length === 0 ? (
                  <p className="pb-10 text-center text-sm text-slate-400">
                    No resumes uploaded yet. Students upload their resumes during the journey.
                  </p>
                ) : (
                  <div className="overflow-x-auto pb-2">
                    <table className="w-full min-w-[48rem] text-left">
                      <thead>
                        <tr className="border-b border-slate-100 bg-mist/60">
                          {['Candidate', 'File', 'Type', 'Size', 'Uploaded', ''].map((h) => (
                            <th key={h} className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.resumes.map((r) => (
                          <tr key={r.id} className="border-b border-slate-100 last:border-0 hover:bg-mist/50">
                            <td className="px-4 py-3 text-sm font-semibold text-navy">{orDash(r.candidate_name)}</td>
                            <td className="px-4 py-3 text-sm text-slate-600">{orDash(r.original_name)}</td>
                            <td className="px-4 py-3 text-sm text-slate-600">{orDash(r.mime_type)}</td>
                            <td className="px-4 py-3 text-sm text-slate-600">
                              {r.file_size ? `${Math.round(r.file_size / 1024)} KB` : '—'}
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-400">{formatDate(r.created_at)}</td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => downloadResume(r)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brightblue transition-colors hover:border-brightblue hover:bg-brightblue/5"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                Open
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-lg shadow-navy/5">
                <div className="flex items-center gap-2 p-6 md:p-8">
                  <Briefcase className="h-5 w-5 text-green" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-navy">Placement Pipeline</h2>
                </div>
                {data.placements.length === 0 ? (
                  <p className="pb-10 text-center text-sm text-slate-400">
                    No placement profiles yet. They appear here when students finish the journey.
                  </p>
                ) : (
                  <div className="overflow-x-auto pb-2">
                    <table className="w-full min-w-[48rem] text-left">
                      <thead>
                        <tr className="border-b border-slate-100 bg-mist/60">
                          {['Candidate', 'Career Goal', 'Status', 'Stage', 'Applied'].map((h) => (
                            <th key={h} className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.placements.map((p) => (
                          <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-mist/50">
                            <td className="px-4 py-3 text-sm font-semibold text-navy">{orDash(p.candidate_name)}</td>
                            <td className="px-4 py-3 text-sm text-slate-600">{orDash(p.career_goal)}</td>
                            <td className="px-4 py-3 text-sm">
                              <span className="rounded-full bg-green/10 px-2.5 py-1 text-xs font-bold text-green">
                                {orDash(p.status)}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600">{orDash(p.stage)}</td>
                            <td className="px-4 py-3 text-xs text-slate-400">{formatDate(p.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <TableCard
              title="Career Assessments"
              empty="No career assessments yet."
              head={['Name', 'Education', 'Experience', 'Goal', 'Readiness', 'Recommended Career', 'Recommended Skills']}
            >
              {data.assessments.map((a) => (
                <tr key={a.id} className="border-b border-slate-100 last:border-0 hover:bg-mist/50">
                  <td className="px-4 py-3 text-sm font-semibold text-navy">{a.candidate_name}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{orDash(a.education)}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{orDash(a.experience)}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{orDash(a.career_goal)}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className="rounded-full bg-green/10 px-2.5 py-1 text-xs font-bold text-green">
                      {a.readiness_score ?? '—'}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{orDash(a.recommended_career)}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{orDash(a.recommended_skills)}</td>
                </tr>
              ))}
            </TableCard>
          )}
        </div>
      </main>
    </div>
  )
}

function AccessDeniedScreen({ message }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy to-deepblue p-6">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 text-center shadow-2xl">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy">
          Access Denied
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {message ||
            'Your account is not authorized to access the NexRise admin dashboard. Please contact your administrator.'}
        </p>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-deepblue"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  )
}

function TableCard({ title, empty, head, children }) {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-lg shadow-navy/5">
      <div className="p-6 md:p-8">
        <h2 className="font-display text-lg font-bold text-navy">{title}</h2>
      </div>
      {children.length === 0 ? (
        <p className="pb-10 text-center text-sm text-slate-400">{empty}</p>
      ) : (
        <div className="overflow-x-auto pb-2">
          <table className="w-full min-w-[52rem] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-mist/60">
                {head.map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}
