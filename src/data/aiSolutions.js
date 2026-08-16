import {
  UserRound,
  Users,
  Compass,
  BookOpen,
  Mic,
  Handshake,
  FileText,
  UserSearch,
  BadgeCheck,
  ClipboardList,
  BarChart3,
  HeartPulse,
  GitBranch,
} from 'lucide-react'
import { CAREER_PATHS, DEFAULT_PATH } from '../lib/scoring'

export const ACCENTS = {
  green: {
    text: 'text-green',
    softBg: 'bg-green/10',
    chip: 'border-green/20 bg-green/5 text-green',
    badge: 'bg-green/10 text-green ring-green/25',
    gradient: 'from-deepblue to-green',
    ring: 'ring-green/25',
    hub: 'from-green to-deepblue',
    glow: 'shadow-green/25 hover:shadow-green/35',
  },
  blue: {
    text: 'text-brightblue',
    softBg: 'bg-brightblue/10',
    chip: 'border-brightblue/20 bg-brightblue/5 text-brightblue',
    badge: 'bg-brightblue/10 text-brightblue ring-brightblue/25',
    gradient: 'from-deepblue to-brightblue',
    ring: 'ring-brightblue/25',
    hub: 'from-brightblue to-deepblue',
    glow: 'shadow-brightblue/25 hover:shadow-brightblue/35',
  },
}

export const ROUTE_PREFIX = '#/ai/'

export const aiRoute = (id) => `${ROUTE_PREFIX}${id}`

const CANDIDATE_CTA = {
  label: 'Start Your Student Journey',
  href: '#/journey',
}

const EMPLOYER_CTA = {
  label: 'Talk to Our Team',
  href: '#contact',
}

const ROLE_KEYWORDS = {
  'Software Engineer': ['react', 'javascript', 'sql', 'node', 'full-stack', 'frontend', 'backend', 'data structures', 'cloud', 'api'],
  'Data Analyst': ['sql', 'python', 'power bi', 'tableau', 'excel', 'statistics', 'dashboard', 'analytics'],
  'AI/ML Engineer': ['python', 'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nlp', 'llm', 'model'],
  'UI/UX Designer': ['figma', 'wireframe', 'prototype', 'user research', 'design system', 'usability'],
  'Digital Marketing Specialist': ['seo', 'google ads', 'content', 'social media', 'email marketing', 'analytics', 'campaign'],
  'Financial Analyst': ['excel', 'financial modeling', 'power bi', 'valuation', 'accounting', 'forecasting'],
  'HR & Talent Specialist': ['sourcing', 'ats', 'recruiting', 'interviewing', 'hr analytics', 'onboarding'],
}

const GOAL_TO_PATH = {
  'Software Development': 'software',
  'Data & Analytics': 'data',
  'AI & Machine Learning': 'ai',
  'Digital Marketing': 'marketing',
  'UI/UX Design': 'design',
  'Finance': 'finance',
  'HR & Talent': 'hr',
  'Business & Management': 'software',
}

export const CANDIDATE_AI_SOLUTIONS = [
  {
    id: 'personal-ai-mentor',
    name: 'Personal AI Mentor',
    category: 'candidate',
    accent: 'green',
    icon: UserRound,
    tagline: 'Your always-on career companion for guidance, motivation and direction.',
    description:
      'A personal AI mentor that understands your goals, keeps you accountable and gives you structured, honest advice whenever you need a second opinion on a career decision.',
    benefits: [
      '24/7 career guidance',
      'Personalised action plans',
      'Progress & accountability tracking',
      'Honest, structured feedback',
      'Confidence-building coaching',
      'Goals that stay on track',
    ],
    workflow: [
      { title: 'Share your goal', text: 'Tell your mentor what you are working towards.' },
      { title: 'Get a personalised plan', text: 'Receive clear, structured next steps.' },
      { title: 'Check in regularly', text: 'Get reminders and honest feedback on progress.' },
      { title: 'Refine as you grow', text: 'Your plan evolves as your career evolves.' },
    ],
    cta: CANDIDATE_CTA,
    demo: {
      kind: 'chat',
      title: 'Ask your AI Mentor',
      subtitle: 'Type a question about your career — try a demo prompt below.',
      placeholder: 'e.g. I am confused between a data analyst and software developer role…',
      quick: [
        'Which career should I choose?',
        'How do I prepare for campus placements?',
        'I feel stuck in my learning journey',
        'How do I stay motivated?',
      ],
      replyFor(input) {
        const text = input.toLowerCase()
        if (text.includes('placement') || text.includes('campus') || text.includes('interview'))
          return {
            heading: 'A mentor-style game plan for placements',
            body: 'Placements reward preparation done early and consistently. Here is the structure I recommend:',
            bullets: [
              'Master 1-2 core skills deeply instead of 10 shallowly',
              'Build 2 portfolio projects you can explain end to end',
              'Practice mock interviews weekly — speed and clarity win',
              'Prepare 3 STAR stories (Situation, Task, Action, Result)',
              'Track every application so no follow-up is forgotten',
            ],
            next: 'Start your structured Student Journey to practice the interview step with instant feedback.',
          }
        if (text.includes('motivat') || text.includes('stuck') || text.includes('focus'))
          return {
            heading: 'Let us break the stuck feeling',
            body: 'Motivation rarely comes first — momentum does. Shrink your next step until it is easy to start:',
            bullets: [
              'Set a 25-minute "start only" timer today — no bigger goal yet',
              'Pick ONE skill gap and schedule 30 focused minutes daily',
              'Celebrate tiny wins: each completed module counts',
              'Share your plan with a friend or mentor for accountability',
            ],
            next: 'Your AI Mentor can track these check-ins inside the full Student Journey.',
          }
        if (text.includes('choose') || text.includes('which') || text.includes('career') || text.includes('role'))
          return {
            heading: 'A decision framework for choosing a career path',
            body: 'Great choices balance what you enjoy, what you are good at, and where demand is growing:',
            bullets: [
              'List 3 roles that excite you — then score your skill fit for each',
              'Talk to 2 professionals in each field before you decide',
              'Prototype with a small project in your top field',
              'Revisit the decision in 3 months with real evidence',
            ],
            next: 'Run the AI Career Advisor demo to see a data-informed recommendation.',
          }
        return {
          heading: 'Here is how I would approach this',
          body: 'Every career question gets clearer when you break it into what you know, what you are missing, and what you will do next:',
          bullets: [
            'Define the outcome you actually want in 6 months',
            'Identify the 1-2 skills that create the biggest gap',
            'Commit to one concrete action this week',
            'Review progress with a mentor every 2 weeks',
          ],
          next: 'Build a full AI Digital Twin in the Student Journey to get personal recommendations.',
        }
      },
    },
  },
  {
    id: 'networking-assistant',
    name: 'AI Networking Assistant',
    category: 'candidate',
    accent: 'green',
    icon: Users,
    tagline: 'Turn your professional network into real opportunities.',
    description:
      'Understand exactly who to connect with, what to say, and how to build a professional network that opens doors — guided step by step, with ready-to-use templates.',
    benefits: [
      'Targeted connection suggestions',
      'Personalised outreach messages',
      'Event & community guidance',
      'Follow-up strategies that work',
      'LinkedIn profile presence tips',
      'Confidence for every conversation',
    ],
    workflow: [
      { title: 'Share your field', text: 'Tell us your domain, interests and goals.' },
      { title: 'Get a connection strategy', text: 'See who to connect with and why.' },
      { title: 'Use ready templates', text: 'Personalised messages you can send today.' },
      { title: 'Grow your network', text: 'Follow up, engage and turn contacts into opportunities.' },
    ],
    cta: CANDIDATE_CTA,
    demo: {
      kind: 'chat',
      title: 'Network coach',
      subtitle: 'Tell us your field or goal — get a personal networking plan.',
      placeholder: 'e.g. I am a final-year CS student looking for software roles…',
      quick: [
        'I am a CS student — who should I connect with?',
        'Help me write a LinkedIn message',
        'How do I network as an introvert?',
        'Prepare me for a career fair',
      ],
      replyFor(input) {
        const text = input.toLowerCase()
        if (text.includes('message') || text.includes('linkedin') || text.includes('write'))
          return {
            heading: 'A message template that gets replies',
            body: 'Short, specific and respectful messages outperform long ones. Use this structure:',
            bullets: [
              'Greet them by name and give one genuine reason you reached out',
              'Reference something specific they do or posted',
              'Ask ONE easy question — never ask for a job directly',
              'Example: "Hi [Name], I loved your post on system design. I am a final-year CS student learning this now. Could I ask how you approached learning distributed systems?"',
            ],
            next: 'The full AI Networking Assistant will tailor templates to your exact profile in the Student Journey.',
          }
        if (text.includes('introvert') || text.includes('shy') || text.includes('nervous'))
          return {
            heading: 'Networking for introverts',
            body: 'Networking is relationships, not performance. These low-pressure moves work well:',
            bullets: [
              'Start with 1-on-1 messages — much easier than rooms full of people',
              'Use the "comment and share" approach to build visibility first',
              'Prepare 2 questions you genuinely want answers to',
              'Reconnect with past teachers and classmates — your warmest network',
            ],
            next: 'Your mentor can rehearse these conversations with you in the AI Interview Simulator.',
          }
        if (text.includes('career fair') || text.includes('event') || text.includes('conference'))
          return {
            heading: 'Your career fair playbook',
            body: 'Walk in with a plan so every conversation counts:',
            bullets: [
              'Research the 5 companies you want to speak with before you arrive',
              'Prepare a 30-second intro: who you are, what you do, what you want',
              'Ask each recruiter one smart question about their team',
              'Collect a name + email and send a thank-you note the same evening',
            ],
            next: 'Practice your 30-second intro in the AI Interview Simulator before the event.',
          }
        return {
          heading: 'A starter connection strategy',
          body: 'A strong network is built in layers. Start here:',
          bullets: [
            'Connect with 5 alumni from your college in your target field',
            'Follow and engage with 3 industry voices in your niche',
            'Join 2 communities — one online, one local',
            'Share one thing you are learning this week publicly',
          ],
          next: 'The full Networking Assistant inside the Student Journey builds a personalised map for you.',
        }
      },
    },
  },
  {
    id: 'career-advisor',
    name: 'AI Career Advisor',
    category: 'candidate',
    accent: 'green',
    icon: Compass,
    tagline: 'A clear, data-informed direction based on your profile.',
    description:
      'Combines your education, skills and experience to recommend the career paths where you are most likely to succeed — and the exact next steps to get there.',
    benefits: [
      'Role recommendations matched to your profile',
      'Skill-gap analysis you can act on',
      'Realistic growth trajectory',
      'Salary outlook by role',
      'Step-by-step action plan',
      'Aligned with your career goals',
    ],
    workflow: [
      { title: 'Share your profile', text: 'Education, skills and experience.' },
      { title: 'Set your goal', text: 'Where you want your career to go.' },
      { title: 'AI analyses the fit', text: 'Your profile vs. market demand.' },
      { title: 'Get your roadmap', text: 'Role, skills and next actions.' },
    ],
    cta: CANDIDATE_CTA,
    demo: {
      kind: 'form',
      title: 'Career Advisor demo',
      subtitle: 'Fill your profile to get a personalised career recommendation.',
      runLabel: 'Get My Recommendation',
      busyLabel: 'Analysing your career…',
      fields: [
        { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Your name', required: true },
        { key: 'education', label: 'Education', type: 'select', required: true, options: ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'MBA', 'B.Com', 'Diploma', 'Others'] },
        { key: 'experience', label: 'Experience (years)', type: 'number', placeholder: '0', required: true },
        { key: 'skills', label: 'Skills (comma separated)', type: 'text', placeholder: 'e.g. SQL, Python, Communication', required: true },
        { key: 'goal', label: 'Career Goal', type: 'select', required: true, options: ['Software Development', 'Data & Analytics', 'AI & Machine Learning', 'Digital Marketing', 'UI/UX Design', 'Finance', 'HR & Talent', 'Business & Management'] },
      ],
      prefills: [
        { label: 'Fresher → Software', values: { name: 'Aarav Sharma', education: 'B.Tech', experience: '0', skills: 'C, Python, SQL, Communication', goal: 'Software Development' } },
        { label: 'Analytics → Data', values: { name: 'Meera Iyer', education: 'B.Sc', experience: '2', skills: 'Excel, SQL, Python, Communication', goal: 'Data & Analytics' } },
      ],
      analyze(values) {
        const skills = values.skills.split(',').map((s) => s.trim()).filter(Boolean)
        const score = Math.max(42, Math.min(96, 55
          + ({ 'B.Tech': 10, 'M.Tech': 14, 'B.Sc': 7, 'M.Sc': 10, 'BCA': 7, 'MCA': 11, 'MBA': 9, 'Diploma': 5, 'B.Com': 6, 'Others': 5 }[values.education] ?? 5)
          + Math.min(skills.length, 6) * 3
          + Math.min(parseInt(values.experience, 10) || 0, 6) * 2))
        const path = CAREER_PATHS[GOAL_TO_PATH[values.goal]] || DEFAULT_PATH
        return {
          metric: { label: 'Career Fit Score', value: `${score}%`, hint: 'Based on your education, skills and experience.' },
          recommendation: {
            title: `Recommended path: ${path.role}`,
            text: path.action,
          },
          chips: { label: 'Skills to build', items: path.skills },
          steps: {
            label: 'Next steps',
            items: [
              'Close your top 2 skill gaps with focused learning',
              'Build one portfolio project around this role',
              'Run a mock interview to test your readiness',
              'Apply to 10 matching roles with your optimised resume',
            ],
          },
          note: { tone: 'ok', text: 'Demo recommendation generated from your profile — the full advisor uses live market data.' },
        }
      },
    },
  },
  {
    id: 'learning-recommender',
    name: 'AI Learning Recommender',
    category: 'candidate',
    accent: 'green',
    icon: BookOpen,
    tagline: 'Close your skill gaps with a personalised learning path.',
    description:
      'Identifies the gap between the skills you have today and the ones your target role demands, then recommends the most relevant modules and resources to close that gap.',
    benefits: [
      'Skill-gap analysis in seconds',
      'Role-specific learning paths',
      'Curated modules & resources',
      'Progress-friendly milestones',
      'Fits around your schedule',
      'Aligns learning to hiring demand',
    ],
    workflow: [
      { title: 'Choose your target role', text: 'The career you are building towards.' },
      { title: 'List your current skills', text: 'What you already know today.' },
      { title: 'AI maps the gap', text: 'Target skills minus your current ones.' },
      { title: 'Follow your path', text: 'Recommended modules in order.' },
    ],
    cta: CANDIDATE_CTA,
    demo: {
      kind: 'form',
      title: 'Learning path demo',
      subtitle: 'Pick a target role to see your personalised learning path.',
      runLabel: 'Build My Learning Path',
      busyLabel: 'Mapping your skill gap…',
      fields: [
        { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Your name', required: true },
        { key: 'role', label: 'Target Role', type: 'select', required: true, options: ['Software Engineer', 'Data Analyst', 'AI/ML Engineer', 'UI/UX Designer', 'Digital Marketing Specialist', 'Financial Analyst', 'HR & Talent Specialist'] },
        { key: 'skills', label: 'Current Skills (comma separated)', type: 'text', placeholder: 'e.g. Python, Excel', required: true },
        { key: 'hours', label: 'Hours per week', type: 'select', required: true, options: ['2-4 hours', '5-8 hours', '9-12 hours'] },
      ],
      prefills: [
        { label: 'Software Engineer path', values: { name: 'Rahul Verma', role: 'Software Engineer', skills: 'Python, Java', hours: '5-8 hours' } },
        { label: 'Data Analyst path', values: { name: 'Sneha Rao', role: 'Data Analyst', skills: 'Excel, Communication', hours: '2-4 hours' } },
      ],
      analyze(values) {
        const path = CAREER_PATHS[Object.keys(CAREER_PATHS).find((k) => k && CAREER_PATHS[k].role === values.role)] || DEFAULT_PATH
        const have = values.skills.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
        const gap = path.skills.filter((s) => !have.some((h) => s.toLowerCase().includes(h) || h.includes(s.toLowerCase())))
        const pace = values.hours === '9-12 hours' ? 'Fast' : values.hours === '5-8 hours' ? 'Balanced' : 'Gentle'
        const weeks = Math.max(3, Math.round(gap.length * 2.5))
        return {
          metric: { label: 'Skill Gap', value: `${gap.length}`, hint: 'Skills to build for this role.' },
          recommendation: {
            title: `Learn: ${gap.join(', ')}`,
            text: `${pace} pace — aim to complete this learning path in about ${weeks} weeks.`,
          },
          chips: { label: 'Recommended modules', items: gap.map((s, i) => `${s} (${i === 0 ? 'Start here' : 'Then'})`) },
          steps: {
            label: 'Your learning plan',
            items: [
              `Begin with ${gap[0] || path.skills[0]} — foundation first`,
              `Build a small project using your new skill`,
              `Re-run this demo to track your progress`,
              `Add 2 projects to your resume as you complete each module`,
            ],
          },
          note: { tone: 'ok', text: 'Demo path generated from your role and skills — the full recommender suggests live courses and resources.' },
        }
      },
    },
  },
  {
    id: 'interview-simulator',
    name: 'AI Interview Simulator',
    category: 'candidate',
    accent: 'green',
    icon: Mic,
    tagline: 'Practice real interviews with instant, structured feedback.',
    description:
      'A demo interviewer that walks you through real questions, scores your answers and shows you exactly how to improve — before you face the real thing.',
    benefits: [
      'Role-specific practice questions',
      'Instant feedback on every answer',
      'Performance score at the end',
      'Realistic pressure, zero risk',
      'Built-in tips & STAR guidance',
      'Unlimited retakes',
    ],
    workflow: [
      { title: 'Choose your role', text: 'Pick the interview type you want to practise.' },
      { title: 'Answer questions', text: 'Type your spoken answer — be specific.' },
      { title: 'Get instant feedback', text: 'AI grades each answer with tips.' },
      { title: 'Track your score', text: 'See your performance improve with reps.' },
    ],
    cta: CANDIDATE_CTA,
    demo: {
      kind: 'interview',
      title: 'Mock interview demo',
      subtitle: 'Choose a role and run through a short practice interview.',
      roles: [
        { id: 'software', label: 'Software Developer' },
        { id: 'data', label: 'Data Analyst' },
        { id: 'general', label: 'General / Campus' },
      ],
      questions: [
        'Tell me a little about yourself.',
        'Why do you want to build a career in this field?',
        'What is your greatest strength?',
        'Where do you see yourself in five years?',
        'Do you have any questions for us?',
      ],
      tips: [
        'Cover your education, your top skills and the career you are building.',
        'Connect your interests, strengths and the impact you want to make.',
        'Pick one real skill and give a short example of using it.',
        'Show ambition plus a realistic growth plan.',
        'Ask about the role, the team, or the company culture.',
      ],
      feedback: [
        'Strong introduction. Keep it under 60 seconds and end with why you are the right fit.',
        'Great — a clear why. Back it with one concrete project or example.',
        'Good. Quantify it (e.g. "improved load time by 30%") to make it memorable.',
        'Solid ambition. Show the steps you are taking right now to get there.',
        'Excellent — asking questions shows genuine interest. Keep 2-3 ready.',
      ],
      scoreNote: 'Demo interview — your full Student Journey interview includes a complete scoring report.',
    },
  },
  {
    id: 'salary-negotiator',
    name: 'AI Salary Negotiator',
    category: 'candidate',
    accent: 'green',
    icon: Handshake,
    tagline: 'Know your worth — and negotiate with confidence.',
    description:
      'Get salary benchmarks, talking points and a clear negotiation script tailored to your role, experience and situation, so you never leave money on the table.',
    benefits: [
      'Role & experience benchmarks',
      'Ready-to-use negotiation scripts',
      'What to say and what to avoid',
      'Confidence for the counter-offer',
      'Non-cash benefits to consider',
      'Professional, respectful approach',
    ],
    workflow: [
      { title: 'Share your offer', text: 'Role, experience and the offer you received.' },
      { title: 'Get your benchmark', text: 'Understand your market value instantly.' },
      { title: 'Build your case', text: 'Talking points grounded in your profile.' },
      { title: 'Negotiate & close', text: 'Scripts for a confident conversation.' },
    ],
    cta: CANDIDATE_CTA,
    demo: {
      kind: 'chat',
      title: 'Negotiation coach',
      subtitle: 'Describe your offer or role — get a negotiation strategy.',
      placeholder: 'e.g. I got a software developer offer of ₹6 LPA in Bangalore…',
      quick: [
        'How do I counter an offer?',
        'What should I say in the call?',
        'What if they say the budget is fixed?',
        'Can I negotiate as a fresher?',
      ],
      replyFor(input) {
        const text = input.toLowerCase()
        if (text.includes('budget') || text.includes('fixed') || text.includes('no room'))
          return {
            heading: 'When the budget looks fixed',
            body: 'A fixed salary does not mean a fixed package. Shift the conversation to total value:',
            bullets: [
              'Ask for a review after 6 months with clear milestones',
              'Negotiate joining bonus, relocation or a signing bonus',
              'Negotiate benefits: certification budget, flexible hours, leaves',
              'Propose a variable pay component tied to targets',
            ],
            next: 'Practise the exact conversation in the AI Interview Simulator — confidence is a skill.',
          }
        if (text.includes('fresher') || text.includes('entry') || text.includes('first'))
          return {
            heading: 'Negotiating as a fresher',
            body: 'Freshers absolutely can negotiate — respectfully, with research:',
            bullets: [
              'Research the market range for your role and city',
              'Lead with your strengths and relevant projects, not entitlement',
              'Ask for clarity: stipend, benefits, appraisal policy',
              'Compare the offer on growth, not just the number',
            ],
            next: 'Benchmarks for your exact role appear inside the Student Journey Digital Twin.',
          }
        if (text.includes('counter') || text.includes('higher') || text.includes('ask'))
          return {
            heading: 'How to counter an offer',
            body: 'Counter with a number, a reason and gratitude:',
            bullets: [
              'Thank them and express genuine enthusiasm first',
              'State a researched range, e.g. "based on the market, I was expecting ₹7–8 LPA"',
              'Back it with your skills, projects or competing offers',
              'Be ready to walk away only if you truly are',
            ],
            next: 'Rehearse your counter-offer delivery in the AI Interview Simulator.',
          }
        return {
          heading: 'Your negotiation strategy',
          body: 'Successful negotiation is preparation, not pressure:',
          bullets: [
            'Research the benchmark for your role, experience and city',
            'Write down your top 3 strengths and one story for each',
            'Practise the opening lines until they feel natural',
            'Ask for time — never accept under pressure on the spot',
          ],
          next: 'The full Salary Negotiator in the Student Journey benchmarks your exact profile.',
        }
      },
    },
  },
  {
    id: 'resume-optimizer',
    name: 'AI Resume Optimizer',
    category: 'candidate',
    accent: 'green',
    icon: FileText,
    tagline: 'Turn a good resume into a great one.',
    description:
      'Analyses your resume for structure, keywords and impact, then shows you exactly how to improve it — section by section — so recruiters notice you.',
    benefits: [
      'Instant resume score',
      'Role-specific keyword analysis',
      'Clear strengths & weak spots',
      'Actionable rewrite suggestions',
      'Impact & action-verb guidance',
      'ATS-friendly structure tips',
    ],
    workflow: [
      { title: 'Add your resume', text: 'Use a demo resume or your own summary.' },
      { title: 'AI analyses it', text: 'Structure, keywords and impact.' },
      { title: 'See your score', text: 'Strengths and improvement areas.' },
      { title: 'Apply suggestions', text: 'A clear rewrite plan you can use.' },
    ],
    cta: CANDIDATE_CTA,
    demo: {
      kind: 'form',
      title: 'Resume analyser demo',
      subtitle: 'Choose a demo resume or paste your own summary.',
      runLabel: 'Analyse My Resume',
      busyLabel: 'Analysing your resume…',
      fields: [
        { key: 'name', label: 'Candidate Name', type: 'text', placeholder: 'Your name', required: true },
        { key: 'role', label: 'Target Role', type: 'select', required: true, options: ['Software Engineer', 'Data Analyst', 'AI/ML Engineer', 'UI/UX Designer', 'Digital Marketing Specialist', 'Financial Analyst', 'HR & Talent Specialist'] },
        { key: 'summary', label: 'Resume Summary', type: 'textarea', placeholder: 'Paste your resume summary here — or choose a demo resume above.', required: true, rows: 5 },
      ],
      prefills: [
        { label: 'Demo resume — Fresher', values: { name: 'Aarav Sharma', role: 'Software Engineer', summary: 'Recent B.Tech graduate skilled in Python and SQL. Worked on a college project building a library management system. Looking for an entry-level software role to learn and contribute.' } },
        { label: 'Demo resume — Analyst', values: { name: 'Meera Iyer', role: 'Data Analyst', summary: 'Data analyst with 2 years of experience using Excel and SQL to build weekly sales dashboards. Improved reporting accuracy by 25% by automating manual monthly reports with Python.' } },
      ],
      analyze(values) {
        const summary = values.summary || ''
        const keywords = ROLE_KEYWORDS[values.role] || []
        const hits = keywords.filter((k) => summary.toLowerCase().includes(k))
        const miss = keywords.filter((k) => !summary.toLowerCase().includes(k)).slice(0, 3)
        const length = summary.trim().length
        let score = 42
        if (length > 60) score += 12
        if (length > 140) score += 8
        if (/\b(built|improved|reduced|led|increased|delivered|designed|automated)\b/i.test(summary)) score += 12
        if (/\d/.test(summary)) score += 8
        score += Math.min(hits.length, 5) * 4
        score = Math.min(98, score)
        const strengths = [
          ...(hits.length ? [`Strong keyword match for ${values.role} (${hits.slice(0, 3).join(', ')})`] : []),
          ...(/\b(built|improved|led|increased|delivered|designed)\b/i.test(summary) ? ['Good use of action verbs'] : []),
          ...(/\d/.test(summary) ? ['Includes measurable outcomes'] : []),
          'Clear, readable summary structure',
        ]
        const improvements = [
          ...(miss.length ? [`Add keywords: ${miss.join(', ')}`] : []),
          ...(!/\b(built|improved|led|increased|delivered|designed)\b/i.test(summary) ? ['Start bullets with strong action verbs'] : []),
          ...(length < 120 ? ['Expand your summary to cover skills + outcomes'] : []),
          'Quantify results with numbers where possible',
        ]
        return {
          metric: { label: 'Resume Score', value: `${score}`, hint: 'Overall optimisation score.' },
          recommendation: {
            title: score >= 78 ? 'Strong resume — small refinements left' : score >= 60 ? 'Good foundation — clear improvements available' : 'Needs work — follow the plan below',
            text: `You matched ${hits.length} of ${keywords.length} target keywords for ${values.role}.`,
          },
          chips: { label: 'Strengths', items: strengths.slice(0, 3) },
          steps: { label: 'Improvement areas', items: improvements.slice(0, 4) },
          note: { tone: score >= 60 ? 'ok' : 'warn', text: 'Demo analysis on your text — the full Optimizer parses your actual resume file with detailed suggestions.' },
        }
      },
    },
  },
]

export const EMPLOYER_AI_SOLUTIONS = [
  {
    id: 'ai-recruiter',
    name: 'AI Recruiter',
    category: 'employer',
    accent: 'blue',
    icon: UserSearch,
    tagline: 'Find the right talent faster with AI-matched candidates.',
    description:
      'Describes the role you are hiring for and surfaces the strongest, pre-verified candidates from the NexRise talent universe — ranked by fit, not just keywords.',
    benefits: [
      'Role-based candidate matching',
      'Pre-verified candidate profiles',
      'Fit scoring you can trust',
      'Faster shortlisting cycles',
      'Reduced hiring bias',
      'Ready-to-contact pipeline',
    ],
    workflow: [
      { title: 'Describe the role', text: 'Title, skills and expectations.' },
      { title: 'AI matches your needs', text: 'Scans the verified talent pool.' },
      { title: 'Review top candidates', text: 'Ranked by fit score.' },
      { title: 'Contact & hire', text: 'Move the best fits to your pipeline.' },
    ],
    cta: EMPLOYER_CTA,
    demo: {
      kind: 'form',
      title: 'Recruiter demo',
      subtitle: 'Describe a role to see AI-matched candidates from the pool.',
      runLabel: 'Find Candidates',
      busyLabel: 'Matching candidates…',
      fields: [
        { key: 'role', label: 'Role Title', type: 'select', required: true, options: ['Frontend Developer', 'Data Analyst', 'AI/ML Engineer', 'Digital Marketing Executive', 'HR Executive', 'Full-Stack Developer'] },
        { key: 'skills', label: 'Required Skills', type: 'text', placeholder: 'e.g. React, TypeScript, SQL', required: true },
        { key: 'level', label: 'Experience Level', type: 'select', required: true, options: ['Fresher / 0-1 yrs', '1-3 yrs', '3-5 yrs', '5+ yrs'] },
      ],
      prefills: [
        { label: 'Frontend role', values: { role: 'Frontend Developer', skills: 'React, JavaScript, HTML, CSS', level: '1-3 yrs' } },
        { label: 'Data role', values: { role: 'Data Analyst', skills: 'SQL, Power BI, Excel', level: '1-3 yrs' } },
      ],
      analyze(values) {
        const pool = [
          { name: 'Aarav Sharma', fit: 92, exp: '1.5 yrs', badges: ['Verified', 'Twin Score 84%'] },
          { name: 'Meera Iyer', fit: 88, exp: '2 yrs', badges: ['Verified', 'Twin Score 81%'] },
          { name: 'Rahul Verma', fit: 79, exp: '3 yrs', badges: ['Verified'] },
          { name: 'Sneha Rao', fit: 74, exp: '1 yr', badges: ['Verified', 'Twin Score 77%'] },
          { name: 'Karan Mehta', fit: 67, exp: '2.5 yrs', badges: ['Verified'] },
        ]
        const count = values.level.includes('3-5') || values.level.includes('5+') ? pool.length : pool.length - 1
        return {
          metric: { label: 'Best Match', value: `${pool[0].fit}%`, hint: `${pool[0].name} — ${pool[0].exp}` },
          recommendation: {
            title: `${count} verified matches found`,
            text: `Top fit for "${values.role}": ${pool[0].name} (${pool[0].exp}). Every match is pre-verified with a NexRise Digital Twin assessment.`,
          },
          chips: { label: 'Top matches', items: pool.slice(0, count > 3 ? 3 : count).map((c) => `${c.name} · ${c.fit}%`) },
          steps: {
            label: 'Next steps',
            items: [
              'Review the full Digital Twin report for your top matches',
              'Shortlist 3-5 candidates for screening',
              'Schedule interviews through your NexRise hiring workspace',
              'Access the complete verified profile with one click',
            ],
          },
          note: { tone: 'ok', text: 'Demo matching on a sample pool — the live AI Recruiter scans the real verified talent universe.' },
        }
      },
    },
  },
  {
    id: 'verified-talent-pool',
    name: 'Verified Talent Pool Access',
    category: 'employer',
    accent: 'blue',
    icon: BadgeCheck,
    tagline: 'Tap into a pre-verified, ready-to-hire talent pool.',
    description:
      'Search a pool of candidates whose skills, assessments and identities have been verified through the NexRise Digital Twin — hire with confidence and less risk.',
    benefits: [
      'Pre-verified candidate identities',
      'Digital Twin readiness scores',
      'Skill & assessment verification',
      'Instant profile search',
      'Reduced hiring risk',
      'Faster, safer shortlists',
    ],
    workflow: [
      { title: 'Search the pool', text: 'Filter by skills, domain and score.' },
      { title: 'Review verified profiles', text: 'Twin scores and assessment history.' },
      { title: 'Shortlist with confidence', text: 'Verified data on every candidate.' },
      { title: 'Connect & hire', text: 'Directly reach the right people.' },
    ],
    cta: EMPLOYER_CTA,
    demo: {
      kind: 'insights',
      title: 'Talent pool explorer',
      subtitle: 'Browse a sample of verified candidate profiles.',
      kpis: [
        { label: 'Verified Candidates', value: '1,240+', delta: '+18% this quarter', accent: 'green' },
        { label: 'Avg. Twin Score', value: '78%', delta: '+4 pts', accent: 'purple' },
        { label: 'Avg. Time-to-Hire', value: '18 days', delta: '-6 days vs market', accent: 'blue' },
      ],
      filters: [
        { id: 'all', label: 'All Domains' },
        { id: 'tech', label: 'Technology' },
        { id: 'data', label: 'Data & Analytics' },
        { id: 'marketing', label: 'Marketing' },
        { id: 'hr', label: 'HR & Talent' },
      ],
      columns: ['Candidate', 'Domain', 'Twin Score', 'Experience', 'Status'],
      rows: [
        { filter: 'tech', cells: ['Aarav Sharma', 'Software', '84%', '1.5 yrs', 'Available'], badge: true },
        { filter: 'data', cells: ['Meera Iyer', 'Data & Analytics', '81%', '2 yrs', 'Available'], badge: true },
        { filter: 'tech', cells: ['Rahul Verma', 'Full-Stack', '79%', '3 yrs', 'Interviewing'], badge: true },
        { filter: 'marketing', cells: ['Sneha Rao', 'Digital Marketing', '77%', '1 yr', 'Available'], badge: true },
        { filter: 'hr', cells: ['Karan Mehta', 'HR & Talent', '75%', '2.5 yrs', 'Available'], badge: true },
        { filter: 'data', cells: ['Priya Nair', 'Data Engineering', '88%', '4 yrs', 'Interviewing'], badge: true },
        { filter: 'tech', cells: ['Vikram Singh', 'Backend', '73%', '2 yrs', 'Available'], badge: true },
        { filter: 'marketing', cells: ['Ananya Das', 'Content & SEO', '71%', '1 yr', 'Available'], badge: true },
      ],
      emptyText: 'No profiles match this filter yet — try another domain.',
    },
  },
  {
    id: 'workforce-planner',
    name: 'AI Workforce Planner',
    category: 'employer',
    accent: 'blue',
    icon: ClipboardList,
    tagline: 'Plan the workforce for the future you are building.',
    description:
      'Projects your hiring needs from growth goals and turnover patterns, so you build the right team — in the right roles — at the right time.',
    benefits: [
      'Growth-based staffing projections',
      'Role & skills gap analysis',
      'Turnover-aware planning',
      'Timeline & budget visibility',
      'Scenario planning made easy',
      'Hiring that matches strategy',
    ],
    workflow: [
      { title: 'Share your plan', text: 'Team size and growth targets.' },
      { title: 'AI projects the need', text: 'Roles to hire, considering attrition.' },
      { title: 'Review the gaps', text: 'Skills you will need to build.' },
      { title: 'Execute the plan', text: 'A clear hiring roadmap.' },
    ],
    cta: EMPLOYER_CTA,
    demo: {
      kind: 'form',
      title: 'Workforce planning demo',
      subtitle: 'Enter your team metrics for a projected staffing plan.',
      runLabel: 'Generate Workforce Plan',
      busyLabel: 'Building your workforce plan…',
      fields: [
        { key: 'team', label: 'Current Team Size', type: 'number', placeholder: 'e.g. 25', required: true },
        { key: 'growth', label: 'Revenue Growth Target', type: 'select', required: true, options: ['Up to 25%', '25-50%', '50-100%', '100%+'] },
        { key: 'attrition', label: 'Expected Annual Attrition', type: 'select', required: true, options: ['Low (under 10%)', 'Normal (10-20%)', 'High (20%+)'] },
      ],
      prefills: [
        { label: 'Startup scaling', values: { team: '25', growth: '50-100%', attrition: 'Normal (10-20%)' } },
        { label: 'Steady growth', values: { team: '80', growth: '25-50%', attrition: 'Low (under 10%)' } },
      ],
      analyze(values) {
        const team = parseInt(values.team, 10) || 0
        const growthMult = { 'Up to 25%': 1.2, '25-50%': 1.4, '50-100%': 1.7, '100%+': 2 }[values.growth] || 1.2
        const attrition = { 'Low (under 10%)': 0.07, 'Normal (10-20%)': 0.15, 'High (20%+)': 0.25 }[values.attrition]
        const hires = Math.max(1, Math.round(team * growthMult - team + team * attrition))
        return {
          metric: { label: 'Projected Hires', value: `${hires}`, hint: 'Over the next 12 months.' },
          recommendation: {
            title: `Plan for ${hires} new hires`,
            text: `At ${growthMult} growth and ${attrition * 100}% attrition, your team of ${team} needs about ${hires} new roles in the next year.`,
          },
          chips: { label: 'Prioritised roles', items: ['Engineering (40%)', 'Product & Design (25%)', 'Revenue & Growth (20%)', 'Operations (15%)'] },
          steps: {
            label: 'Suggested timeline',
            items: [
              `Hire ${Math.max(1, Math.round(hires * 0.5))} in the next 6 months`,
              'Start sourcing 3 months before each role is needed',
              'Build a bench for critical skills using the talent pool',
              'Review the plan quarterly against real hiring outcomes',
            ],
          },
          note: { tone: 'ok', text: 'Demo projections using standard planning heuristics — the live planner uses your real workforce data.' },
        }
      },
    },
  },
  {
    id: 'hiring-analytics',
    name: 'Hiring Analytics',
    category: 'employer',
    accent: 'blue',
    icon: BarChart3,
    tagline: 'See exactly how your hiring is performing — live.',
    description:
      'A live command centre for your recruitment funnel: time-to-hire, source performance, offer rates and pipeline health — in one clear view.',
    benefits: [
      'Real-time funnel visibility',
      'Time-to-hire tracking',
      'Source performance insights',
      'Offer & acceptance analytics',
      'Pipeline health monitoring',
      'Data-driven hiring decisions',
    ],
    workflow: [
      { title: 'Connect your pipeline', text: 'Applications, sources and stages.' },
      { title: 'AI builds the view', text: 'Funnel health and key metrics.' },
      { title: 'Spot the bottleneck', text: 'Where hiring slows down.' },
      { title: 'Improve & track', text: 'Decisions backed by data.' },
    ],
    cta: EMPLOYER_CTA,
    demo: {
      kind: 'insights',
      title: 'Analytics demo',
      subtitle: 'A live-style view of a sample hiring pipeline.',
      kpis: [
        { label: 'Time-to-Hire', value: '18 days', delta: '-12% vs last quarter', accent: 'green' },
        { label: 'Offer Acceptance', value: '84%', delta: '+6 pts', accent: 'purple' },
        { label: 'Active Roles', value: '14', delta: '5 closing this month', accent: 'blue' },
      ],
      filters: [
        { id: 'all', label: 'All Sources' },
        { id: 'talent', label: 'Talent Pool' },
        { id: 'referral', label: 'Referrals' },
        { id: 'portal', label: 'Job Portals' },
        { id: 'social', label: 'Social' },
      ],
      columns: ['Source', 'Applications', 'Interviews', 'Offers', 'Accept Rate'],
      rows: [
        { filter: 'talent', cells: ['Verified Talent Pool', '312', '64', '22', '91%'], badge: true },
        { filter: 'referral', cells: ['Employee Referrals', '118', '31', '15', '87%'], badge: true },
        { filter: 'portal', cells: ['Job Portals', '1,042', '78', '19', '74%'], badge: true },
        { filter: 'social', cells: ['Social Media', '356', '24', '8', '63%'], badge: true },
        { filter: 'portal', cells: ['Campus Hiring', '240', '40', '12', '83%'], badge: true },
      ],
      emptyText: 'No data for this filter in the demo set yet.',
    },
  },
  {
    id: 'retention-predictor',
    name: 'AI Retention Predictor',
    category: 'employer',
    accent: 'blue',
    icon: HeartPulse,
    tagline: 'Spot flight risk before it happens.',
    description:
      'Uses engagement, tenure and role signals to predict which team members are at risk of leaving — and recommends timely, targeted actions to keep them.',
    benefits: [
      'Flight-risk identification',
      'Engagement signal analysis',
      'At-risk segment insights',
      'Timely intervention nudges',
      'Retention action playbook',
      'Lower replacement costs',
    ],
    workflow: [
      { title: 'Share team signals', text: 'Size, tenure and engagement.' },
      { title: 'AI scores the risk', text: 'Which segments are at risk.' },
      { title: 'See the pattern', text: 'Why the risk is rising.' },
      { title: 'Act early', text: 'Targeted retention actions.' },
    ],
    cta: EMPLOYER_CTA,
    demo: {
      kind: 'form',
      title: 'Retention risk demo',
      subtitle: 'Enter team signals to see predicted flight risk.',
      runLabel: 'Predict Retention Risk',
      busyLabel: 'Analysing engagement signals…',
      fields: [
        { key: 'team', label: 'Team Size', type: 'number', placeholder: 'e.g. 40', required: true },
        { key: 'tenure', label: 'Avg. Tenure of Team', type: 'select', required: true, options: ['Under 1 year', '1-2 years', '2-4 years', '4+ years'] },
        { key: 'engagement', label: 'Engagement Level', type: 'select', required: true, options: ['High', 'Moderate', 'Low'] },
      ],
      prefills: [
        { label: 'High-growth startup', values: { team: '40', tenure: 'Under 1 year', engagement: 'Moderate' } },
        { label: 'Stable team', values: { team: '60', tenure: '2-4 years', engagement: 'High' } },
      ],
      analyze(values) {
        const team = parseInt(values.team, 10) || 0
        const riskByEngagement = { High: 8, Moderate: 18, Low: 30 }[values.engagement]
        const riskByTenure = { 'Under 1 year': 20, '1-2 years': 14, '2-4 years': 10, '4+ years': 12 }[values.tenure]
        const risk = Math.max(5, Math.min(60, Math.round((riskByEngagement + riskByTenure) / 2)))
        const atRisk = Math.max(1, Math.round((risk / 100) * team))
        return {
          metric: { label: 'Predicted Flight Risk', value: `${risk}%`, hint: `~${atRisk} of ${team} team members at risk this year.` },
          recommendation: {
            title: risk >= 25 ? 'Elevated risk — act this quarter' : 'Manageable risk — stay watchful',
            text: risk >= 25
              ? `About ${atRisk} people may be at risk within 12 months. Early, visible action will meaningfully reduce this.`
              : `Your signals point to a healthy team. Reinforce what is working and monitor engagement trends.`,
          },
          chips: { label: 'At-risk signals', items: ['Engagement dip', 'Tenure spike', 'Manager change', 'Role stagnation'] },
          steps: {
            label: 'Recommended actions',
            items: [
              risk >= 25 ? 'Run skip-level check-ins with at-risk members this month' : 'Maintain quarterly 1:1s across the team',
              'Offer a growth conversation — projects, role, or learning budget',
              'Review compensation for high performers',
              'Track sentiment monthly and re-run this demo to see trends',
            ],
          },
          note: { tone: risk >= 25 ? 'warn' : 'ok', text: 'Demo prediction from standard signals — the live predictor trains on your workforce data.' },
        }
      },
    },
  },
  {
    id: 'succession-planner',
    name: 'AI Succession Planner',
    category: 'employer',
    accent: 'blue',
    icon: GitBranch,
    tagline: 'Build a leadership pipeline for tomorrow.',
    description:
      'Maps the readiness of internal talent for your key roles, highlights coverage gaps and suggests development steps — so critical positions are never empty.',
    benefits: [
      'Readiness mapping for key roles',
      'Internal talent gap analysis',
      'Individual development plans',
      'Risk coverage for critical roles',
      'Career paths that retain talent',
      'Succession that is always ready',
    ],
    workflow: [
      { title: 'List key roles', text: 'The positions that matter most.' },
      { title: 'Assess internal readiness', text: 'Who is ready, and how soon.' },
      { title: 'Spot the gaps', text: 'Roles with no ready successor.' },
      { title: 'Build the bench', text: 'Development plans for successors.' },
    ],
    cta: EMPLOYER_CTA,
    demo: {
      kind: 'form',
      title: 'Succession planning demo',
      subtitle: 'Check readiness across your key roles.',
      runLabel: 'Generate Succession Plan',
      busyLabel: 'Mapping readiness…',
      fields: [
        { key: 'roles', label: 'Number of Key Roles', type: 'number', placeholder: 'e.g. 5', required: true },
        { key: 'successor', label: 'Talent Ready Internally', type: 'select', required: true, options: ['Mostly yes', 'Some gaps', 'Mostly no'] },
        { key: 'timeline', label: 'Planning Horizon', type: 'select', required: true, options: ['12 months', '24 months', '36 months'] },
      ],
      prefills: [
        { label: 'Leadership review', values: { roles: '5', successor: 'Some gaps', timeline: '24 months' } },
        { label: 'Rapid growth', values: { roles: '8', successor: 'Mostly no', timeline: '12 months' } },
      ],
      analyze(values) {
        const roles = parseInt(values.roles, 10) || 0
        const ready = { 'Mostly yes': 0.7, 'Some gaps': 0.45, 'Mostly no': 0.2 }[values.successor]
        const covered = Math.round(roles * ready)
        const gaps = Math.max(0, roles - covered)
        const horizon = values.timeline
        return {
          metric: { label: 'Roles Covered', value: `${covered}/${roles}`, hint: 'With a ready successor.' },
          recommendation: {
            title: gaps > 0 ? `${gaps} critical role(s) need a successor plan` : 'Your key roles are well covered',
            text: gaps > 0
              ? `Within ${horizon}, build internal successors for ${gaps} uncovered role(s) rather than hiring externally.`
              : `Strong internal bench. Maintain development plans to keep readiness levels high.`,
          },
          chips: { label: 'Coverage status', items: [`${covered} ready now`, `${Math.round(roles * 0.25)} ready in 12 mo`, `${gaps} gaps to close`] },
          steps: {
            label: 'Your succession roadmap',
            items: [
              gaps > 0 ? `Identify 1-2 internal candidates per uncovered role` : 'Keep mentoring active for your ready-now candidates',
              'Create individual development plans (stretch projects, shadowing, training)',
              'Review readiness every 6 months and update the plan',
              'Pair high-potential talent with senior mentors',
            ],
          },
          note: { tone: 'ok', text: 'Demo plan based on your inputs — the live planner maps real role and talent data.' },
        }
      },
    },
  },
]

export const ALL_AI_SOLUTIONS = [...CANDIDATE_AI_SOLUTIONS, ...EMPLOYER_AI_SOLUTIONS]

export function getAISolution(slug) {
  return ALL_AI_SOLUTIONS.find((s) => s.id === slug)
}
