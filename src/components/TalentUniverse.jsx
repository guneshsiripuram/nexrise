import {
  UserRound,
  Compass,
  Mic,
  FileText,
  Handshake,
  BookOpen,
  Users,
  UserSearch,
  ClipboardList,
  HeartPulse,
  GitBranch,
  BarChart3,
  BadgeCheck,
} from 'lucide-react'
import ScrollReveal from './ScrollReveal'

function OrbitHub({ title, tagline, color, label, services }) {
  const radius = 42
  const startAngle = -90
  const step = 360 / services.length
  const dots = color === 'green' ? 'text-green' : 'text-brightblue'

  const positions = services.map((_, i) => {
    const angle = ((startAngle + i * step) * Math.PI) / 180
    return {
      x: 50 + radius * Math.cos(angle),
      y: 50 + radius * Math.sin(angle),
    }
  })

  return (
    <ScrollReveal className="flex flex-col items-center">
      <h3 className="font-display text-2xl font-bold uppercase tracking-wider text-white md:text-3xl">
        For <span className={dots}>{label}</span>
      </h3>

      <div className="relative mt-8 aspect-square w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[440px]">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {positions.map((p, i) => (
            <line
              key={i}
              x1="50"
              y1="50"
              x2={p.x}
              y2={p.y}
              stroke={color === 'green' ? '#43A047' : '#1769AA'}
              strokeOpacity="0.35"
              strokeDasharray="2 3"
              strokeWidth="0.4"
            />
          ))}
        </svg>

        <div
          className={`absolute left-1/2 top-1/2 flex aspect-square w-44 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full sm:w-52 ${
            color === 'green'
              ? 'bg-gradient-to-br from-green to-deepblue shadow-[0_0_60px_rgba(67,160,71,0.45)]'
              : 'bg-gradient-to-br from-brightblue to-deepblue shadow-[0_0_60px_rgba(23,105,170,0.45)]'
          }`}
        >
          <div className="absolute inset-1.5 rounded-full border border-white/25" />
          <div
            className={`absolute inset-0 rounded-full border animate-pulse-ring ${
              color === 'green' ? 'border-green/40' : 'border-brightblue/40'
            }`}
          />
          <div className="text-center">
            <p className="font-display whitespace-pre-line text-sm font-bold uppercase leading-snug tracking-wide text-white sm:text-base">
              {title.join('\n')}
            </p>
          </div>
        </div>

        {services.map((service, i) => {
          const Icon = service.icon
          return (
            <div
              key={service.label}
              className="absolute flex -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${positions[i].x}%`, top: `${positions[i].y}%` }}
            >
              <a
                href={color === 'green' ? '#/journey' : '#contact'}
                className={`group flex items-center gap-2 rounded-full border bg-white/95 px-3 py-2 shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${
                  color === 'green'
                    ? 'border-green/20 hover:shadow-green/25'
                    : 'border-brightblue/20 hover:shadow-brightblue/25'
                }`}
              >
                <span
                  className={`flex h-7 w-7 flex-none items-center justify-center rounded-full ${
                    color === 'green'
                      ? 'bg-green/10 text-green'
                      : 'bg-brightblue/10 text-brightblue'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-navy sm:text-xs">
                  {service.label}
                </span>
              </a>
            </div>
          )
        })}
      </div>

      <p className="mt-4 text-sm text-slate-400">{tagline}</p>
    </ScrollReveal>
  )
}

export default function TalentUniverse() {
  return (
    <section
      id="universe"
      className="relative overflow-hidden bg-gradient-to-b from-navy to-navy-deep py-20 md:py-28"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(40rem 24rem at 20% 0%, rgba(67,160,71,0.10), transparent 60%), radial-gradient(40rem 24rem at 80% 100%, rgba(23,105,170,0.14), transparent 60%)',
        }}
      />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <ScrollReveal className="flex flex-col items-center gap-4 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 ring-1 ring-white/15">
            The Ecosystem
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl lg:text-[2.75rem]">
            NexRise Talent Universe
          </h2>
          <p className="max-w-xl text-base text-slate-300 md:text-lg">
            An Invite-Only AI Talent Operating System
          </p>
        </ScrollReveal>

        <div className="mt-14 grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-10">
          <OrbitHub
            title={['Your AI', 'Career Partner']}
            color="green"
            label="Candidates"
            tagline="One AI companion for every step of your career."
              services={[
                { label: 'Personal AI Mentor', icon: UserRound },
                { label: 'AI Career Advisor', icon: Compass },
                { label: 'AI Interview Simulator', icon: Mic },
                { label: 'AI Resume Optimizer', icon: FileText },
                { label: 'AI Salary Negotiator', icon: Handshake },
                { label: 'AI Learning Recommender', icon: BookOpen },
                { label: 'AI Networking Assistant', icon: Users },
              ]}
          />
          <OrbitHub
            title={['Your AI', 'Hiring Partner']}
            color="blue"
            label="Employers"
            tagline="An intelligent command center for your workforce."
              services={[
                { label: 'AI Recruiter', icon: UserSearch },
                { label: 'AI Workforce Planner', icon: ClipboardList },
                { label: 'AI Retention Predictor', icon: HeartPulse },
                { label: 'AI Succession Planner', icon: GitBranch },
                { label: 'Hiring Analytics', icon: BarChart3 },
                { label: 'Verified Talent Pool Access', icon: BadgeCheck },
              ]}
          />
        </div>
      </div>
    </section>
  )
}
