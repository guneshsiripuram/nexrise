// Server-side mirror of src/lib/scoring.js (the frontend source of truth).
// Kept as a separate, self-contained module because Deno (Supabase Edge
// Runtime) cannot import the browser ESM directly without a deno.json import
// map. When scoring rules change, update BOTH files; the parity test
// (scripts/verify-phase7a-edge.mjs) asserts they stay in sync.

type CareerPath = {
  role: string
  skills: string[]
  action: string
}

export const CAREER_PATHS: Record<string, CareerPath> = {
  software: {
    role: 'Software Engineer',
    skills: ['React', 'SQL', 'Data Structures', 'Cloud Computing'],
    action: 'Improve DSA and build 2 production-level projects.',
  },
  data: {
    role: 'Data Analyst',
    skills: ['SQL', 'Python', 'Power BI', 'Statistics'],
    action: 'Master SQL and build a portfolio of 3 data dashboards.',
  },
  marketing: {
    role: 'Digital Marketing Specialist',
    skills: ['SEO', 'Google Ads', 'Content Strategy', 'Analytics'],
    action: 'Run 2 live campaigns and earn Google Ads certification.',
  },
  design: {
    role: 'UI/UX Designer',
    skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
    action: 'Create 3 case studies and a polished design portfolio.',
  },
  finance: {
    role: 'Financial Analyst',
    skills: ['Excel', 'Financial Modeling', 'Power BI', 'CFA Basics'],
    action: 'Complete financial modeling and prepare for 2 internships.',
  },
  hr: {
    role: 'HR & Talent Specialist',
    skills: ['Sourcing', 'ATS Tools', 'Interviewing', 'HR Analytics'],
    action: 'Earn HR certification and build your recruiting portfolio.',
  },
  ai: {
    role: 'AI/ML Engineer',
    skills: ['Python', 'Machine Learning', 'Deep Learning', 'LLMs'],
    action: 'Deploy 2 ML models and complete a hands-on AI project.',
  },
}

export const DEFAULT_PATH: CareerPath = {
  role: 'Software Engineer',
  skills: ['React', 'SQL', 'Data Structures', 'Cloud Computing'],
  action: 'Improve DSA and build 2 production-level projects.',
}

export function scoreFrom(options: { education: unknown; skills: string[]; experience: unknown }): number {
  let score = 55
  const eduMap: Record<string, number> = {
    'B.Tech': 10,
    'M.Tech': 14,
    'B.Sc': 7,
    'M.Sc': 10,
    'BCA': 7,
    'MCA': 11,
    'MBA': 9,
    'Diploma': 5,
    'B.Com': 6,
    'Others': 5,
  }
  score += eduMap[String(options.education ?? '')] ?? 5
  const skillCount = Array.isArray(options.skills) ? options.skills.length : 0
  score += Math.min(skillCount, 6) * 3
  const expNum = parseInt(String(options.experience), 10) || 0
  score += Math.min(expNum, 6) * 2
  return Math.max(42, Math.min(96, score))
}

export function matchPath(goal: unknown, role: unknown): CareerPath {
  const text = `${String(goal ?? '')} ${String(role ?? '')}`.toLowerCase()
  const found = Object.keys(CAREER_PATHS).find((key) => text.includes(key))
  return CAREER_PATHS[found] || DEFAULT_PATH
}

export function growthFor(score: number): string {
  return score >= 75 ? 'High' : score >= 55 ? 'Medium' : 'Steady'
}

export function salaryForecast(experience: unknown, recommendedRole: unknown): string {
  const base: Record<string, number> = {
    'Software Engineer': 12,
    'Data Analyst': 9,
    'Digital Marketing Specialist': 7,
    'UI/UX Designer': 8,
    'Financial Analyst': 9,
    'HR & Talent Specialist': 7,
    'AI/ML Engineer': 16,
  }
  const lakh = (base[String(recommendedRole ?? '')] ?? 9) + Math.min(parseInt(String(experience), 10) || 0, 10) * 0.8
  return `₹${lakh.toFixed(1)}L`
}
