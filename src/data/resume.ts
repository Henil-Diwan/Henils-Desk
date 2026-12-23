// All resume content lives here. Edit freely — scene and panel code read from this file only.
// Source: Henil_Diwan_Resume.pdf (wins over the spec where they differ). No phone number on the site.

import type { CardRef } from './cards'

export interface Link {
  label: string
  url: string
}

export interface Profile {
  name: string
  initials: string
  title: string
  location: string
  email: string
  links: { linkedin: Link; github: Link; site: Link; iitm: Link }
}

export type EducationId = 'ucla' | 'vit' | 'iitm'

export interface Education {
  id: EducationId
  school: string
  shortName: string
  degree: string
  location: string
  start: string
  end: string
  current?: boolean
  gpa?: string
  notes: string[]
  link?: Link
}

export interface TestScore {
  name: string
  score: string
  detail?: string
}

export type ExperienceId = 'digipro' | 'moodale'

export interface Experience {
  id: ExperienceId
  company: string
  shortName: string
  role: string
  location: string
  terms: { start: string; end: string }[]
  bullets: string[]
  link?: Link
}

export interface KeyNumber {
  value: string
  label: string
}

export interface Project {
  id: string
  name: string
  tagline: string
  tech: string[]
  bullets: string[]
  numbers: KeyNumber[]
  github?: string
  live?: string
  npm?: string
}

export interface Publication {
  id: string
  title: string
  shortTitle: string
  venue: string
  date: string
  url: string
}

export interface SkillGroup {
  id: string
  name: string
  items: string[]
}

export interface Certification {
  id: string
  name: string
  issuer: string
  year?: string
  kind: 'aws' | 'azure' | 'gcp' | 'other'
  url?: string
}

export interface Activity {
  id: string
  role: string
  org: string
  start?: string
  end?: string
  summary: string
}

export interface JourneyStop {
  city: string
  /** Optional detail shown under the city, e.g. "B.Tech. at VIT". */
  what?: string
  when?: string
}

export interface TimelineStep {
  label: string
  date: string
  status: 'done' | 'current' | 'upcoming'
  target: CardRef
}

export const profile: Profile = {
  name: 'Henil Diwan',
  initials: 'HD',
  title: 'CS Grad Student, UCLA',
  location: 'Los Angeles, CA',
  email: 'henildiwan@g.ucla.edu',
  links: {
    linkedin: { label: 'linkedin.com/in/henil-diwan', url: 'https://www.linkedin.com/in/henil-diwan' },
    github: { label: 'github.com/Henil-Diwan', url: 'https://github.com/Henil-Diwan' },
    site: { label: 'web.cs.ucla.edu/~henildiwan', url: 'https://web.cs.ucla.edu/~henildiwan' },
    iitm: {
      label: 'IIT Madras profile',
      url: 'https://app.onlinedegree.iitm.ac.in/student/23F1001603',
    },
  },
}

export const about =
  'CS grad student at UCLA. I build full-stack web apps and AI tools — voice agents, RAG bots, data agents — and like shipping things people actually use. Previously: Freight Tracking at Digipro, a landing page for Moodale, and two degrees at once (VIT + IIT Madras).'

export const education: Education[] = [
  {
    id: 'ucla',
    school: 'University of California, Los Angeles',
    shortName: 'UCLA',
    degree: 'M.S. in Computer Science, Henry Samueli School of Engineering',
    location: 'Los Angeles, CA',
    start: 'Sep 2026',
    end: 'Jun 2028 (expected)',
    current: true,
    notes: [],
  },
  {
    id: 'vit',
    school: 'Vellore Institute of Technology',
    shortName: 'VIT',
    degree: 'B.Tech. in Computer Science and Engineering',
    location: 'Vellore, India',
    start: 'Sep 2022',
    end: 'Jun 2026',
    gpa: '9.36/10',
    notes: ['Capstone: Pitch Gym, an AI investor-simulation platform (BCSE498J), awarded an S grade'],
  },
  {
    id: 'iitm',
    school: 'Indian Institute of Technology Madras',
    shortName: 'IIT Madras',
    degree: 'B.Sc. in Programming and Data Science',
    location: 'Chennai, India',
    start: 'Jan 2023',
    end: 'May 2026',
    gpa: '9.26/10',
    notes: [
      'Completed alongside the VIT B.Tech.; Diplomas in Programming (2024) and Data Science (2025)',
      'Certificate of Merit for maintaining a CGPA of 9+ throughout both diplomas',
    ],
    link: profile.links.iitm,
  },
]

export const testScores: TestScore[] = [
  { name: 'GRE', score: '336/340', detail: 'Quant 169 · Verbal 167 · AWA 5.0' },
  { name: 'TOEFL iBT', score: '115/120' },
]

export const experience: Experience[] = [
  {
    id: 'digipro',
    company: 'Digipro Systems Pvt. Ltd.',
    shortName: 'Digipro',
    role: 'Web Development Intern',
    location: 'Mumbai, India',
    terms: [
      { start: 'Jun 2024', end: 'Jul 2024' },
      { start: 'May 2025', end: 'Jul 2025' },
    ],
    bullets: [
      "Developed key components of the company's Freight Tracking platform in Angular across two internship terms, following industry-standard development practices",
    ],
  },
  {
    id: 'moodale',
    company: 'Moodale (VIT-incubated startup)',
    shortName: 'Moodale',
    role: 'Frontend Developer (Freelance)',
    location: 'Remote',
    terms: [{ start: 'Feb 2025', end: 'Apr 2025' }],
    bullets: [
      "Designed and developed the startup's responsive landing page in React, focused on smooth UX",
      'Implemented fluid transitions and interactive animations with Framer Motion',
    ],
    link: { label: 'Live site', url: 'https://moodale.vercel.app/' },
  },
]

export const projects: Project[] = [
  {
    id: 'pitch-gym',
    name: 'Pitch Gym',
    tagline: 'AI investor simulation — pitch live to an AI investor and get scored',
    tech: ['React', 'Vapi AI', 'WebRTC', 'Supabase', 'Razorpay'],
    bullets: [
      'Built a voice-first web app where founders pitch live to an AI investor that asks tough follow-ups, then scores each metric 1–5 with feedback across 10 scenarios; capstone, S grade',
      'Engineered a serverless Supabase backend (PostgreSQL, Auth, row-level security, Deno Edge Functions) with server-enforced time-based credits and HMAC-SHA256-verified, idempotent Razorpay payments',
      'Built real-time WebRTC voice with live transcripts, an Idea Bank, session context carry-forward, and an analytics dashboard; covered core logic with 52 Vitest unit tests',
    ],
    numbers: [
      { value: '10', label: 'scenarios' },
      { value: '52', label: 'tests' },
      { value: 'S', label: 'grade' },
    ],
    github: 'https://github.com/Henil-Diwan/Pitch-Gym',
  },
  {
    id: 'data-agent',
    name: 'Data Analysis Agent',
    tagline: 'GenAI assistant that turns datasets and questions into visual reports',
    tech: ['Python', 'FastAPI', 'LangChain', 'Google Gemini', 'Docker'],
    bullets: [
      'Built a GenAI assistant that turns uploaded datasets (CSV, Excel, JSON, Parquet) and natural-language queries into visual reports, AI insights, and automated workflows',
      'A LangChain agent writes and runs Python in a sandbox, scrapes web data when none is uploaded, and falls back across 5 Gemini models and up to 10 API keys; containerized with Docker',
    ],
    numbers: [
      { value: '4', label: 'file formats' },
      { value: '5', label: 'model fallbacks' },
      { value: '10', label: 'API keys' },
    ],
    github: 'https://github.com/Henil-Diwan/Data-Analysis-Agent',
  },
  {
    id: 'virtual-ta',
    name: 'IITM Virtual TA',
    tagline: 'RAG Q&A bot answering student queries with source links',
    tech: ['Python', 'FastAPI', 'SQLite', 'OpenAI API'],
    bullets: [
      'Built a Retrieval-Augmented Generation bot answering student queries from scraped IIT Madras course-site and Discourse-forum content (5,500+ posts across 426 threads, 104 pages)',
      'Chunked and embedded 6,600+ passages into SQLite; OpenAI API returns answers with source links, with image questions via GPT-4o-mini vision; evaluated with promptfoo',
    ],
    numbers: [
      { value: '5,500+', label: 'posts' },
      { value: '6,600+', label: 'passages' },
      { value: '426', label: 'threads' },
    ],
    github: 'https://github.com/Henil-Diwan/RAG-Q-A-Bot',
  },
  {
    id: 'engage2value',
    name: 'Engage2Value',
    tagline: 'ML purchase-value prediction on 116K e-commerce sessions',
    tech: ['Python', 'Pandas', 'scikit-learn', 'XGBoost'],
    bullets: [
      'Predicted session-level purchase value on a Kaggle e-commerce dataset (116K sessions, 40+ raw features); engineered 30+ new features from engagement, bounce-rate, and geo context',
      'Built pipelines with target encoding, imputation, and RFE (18 features kept); tuned ElasticNet and HistGB, then stacked Random Forest + XGBoost under a Ridge meta-learner (R² = 0.69)',
    ],
    numbers: [
      { value: '116K', label: 'sessions' },
      { value: '30+', label: 'features' },
      { value: 'R² 0.69', label: 'stacked model' },
    ],
    github: 'https://github.com/Henil-Diwan/EngagetoValue',
  },
  {
    id: 'universitylx',
    name: 'UniversityLX',
    tagline: 'Student-to-student marketplace for a verified campus community',
    tech: ['React', 'TypeScript', 'Express', 'MongoDB'],
    bullets: [
      'Deployed a full-stack marketplace for a closed, verified campus community with 150+ registrations; buyers filter by hostel and contact sellers on WhatsApp',
      'Built 13 REST endpoints with JWT auth, email OTP verification, listing management, and Cloudinary image uploads on an Express/MongoDB Atlas API',
    ],
    numbers: [
      { value: '150+', label: 'users' },
      { value: '13', label: 'endpoints' },
    ],
    github: 'https://github.com/Henil-Diwan/University-LX',
    live: 'https://universitylx.vercel.app/',
  },
  {
    id: 'brandbridge',
    name: 'BrandBridge',
    tagline: 'Influencer and sponsorship campaign platform',
    tech: ['Vue', 'Flask', 'SQLite', 'Celery', 'Redis'],
    bullets: [
      'Built a full-stack sponsor–influencer campaign platform with 3 user roles and 54 REST endpoints; scored 100/100 in both IIT Madras App Dev projects',
      'Added 1-to-1 chat, JWT auth, admin moderation, Redis caching, and Celery/Redis background jobs for CSV exports and monthly email reminders',
    ],
    numbers: [
      { value: '3', label: 'roles' },
      { value: '54', label: 'endpoints' },
      { value: '100/100', label: 'score' },
    ],
    github: 'https://github.com/Henil-Diwan/BrandBridge',
  },
  {
    id: 'poshtique',
    name: 'Startup Data Analysis',
    tagline: "Poshtique — finding lost revenue in a snacking startup's orders",
    tech: ['Python', 'Excel', 'Power BI'],
    bullets: [
      "End-to-end analysis of a Mumbai health-snacking startup's 2024 order data (544 orders, 340 customers), including pin-code geo-tagging",
      'Applied RFM, Pareto, ABC, and SWOT analyses to find revenue drivers; EOQ/ROL inventory models uncovered an estimated INR 31.6K revenue loss from 27 stockouts',
    ],
    numbers: [
      { value: '544', label: 'orders' },
      { value: '27', label: 'stockouts' },
      { value: '₹31.6K', label: 'found' },
    ],
    github: 'https://github.com/Henil-Diwan/Business-Data-Analysis',
  },
  {
    id: 'cli-resume',
    name: 'Command Line Resume',
    tagline: 'My resume in your terminal: npx henil-resume',
    tech: ['JavaScript', 'Node.js', 'npm'],
    bullets: [
      'Published an interactive terminal resume to npm (npx henil-resume) with arrow-key menus and live links',
    ],
    numbers: [{ value: '1', label: 'command' }],
    github: 'https://github.com/Henil-Diwan/CLI-Resume',
    npm: 'https://www.npmjs.com/package/henil-resume',
  },
]

export const publications: Publication[] = [
  {
    id: 'spacecraft-ai',
    title: 'Onboard Artificial Intelligence and Edge Computing for Spacecraft – A Review',
    shortTitle: 'Onboard AI for Spacecraft',
    venue: 'Zenodo (Preprint)',
    date: 'Sep 2026',
    url: 'https://www.researchgate.net/publication/414251782_Onboard_Artificial_Intelligence_and_Edge_Computing_for_Spacecraft_-_a_Review',
  },
  {
    id: 'spectral-clustering',
    title:
      'Bridging Spectral Analysis and Clustering: A Novel Method for Identifying Hidden Patterns in Complex Data',
    shortTitle: 'Spectral Clustering',
    venue: 'IRJET, Vol. 12, Issue 10',
    date: 'Oct 2025',
    url: 'https://www.irjet.net/archives/V12/i10/IRJET-V12I1009.pdf',
  },
  {
    id: 'recursive-ai',
    title:
      'Analysing Recursive Artificial Intelligence: A Multidomain Case-Based Study of Risks, Concerns, and Oversight Mechanisms',
    shortTitle: 'Recursive AI',
    venue: 'IJARIIT, Vol. 11, Issue 3',
    date: '2025',
    url: 'https://www.ijariit.com/manuscript/analysing-recursive-artificial-intelligence-a-multidomain-case-based-study-of-risks-concerns-and-oversight-mechanisms/',
  },
]

export const skills: SkillGroup[] = [
  { id: 'programming', name: 'Programming', items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'SQL', 'HTML/CSS'] },
  {
    id: 'web',
    name: 'Web & Backend',
    items: ['React', 'Vue', 'Next.js', 'Angular', 'Tailwind CSS', 'Node.js', 'Express', 'Flask', 'FastAPI'],
  },
  {
    id: 'ai',
    name: 'AI/ML & Data',
    items: ['scikit-learn', 'XGBoost', 'Pandas', 'NumPy', 'Matplotlib', 'LangChain', 'OpenAI API', 'Power BI'],
  },
  {
    id: 'cloud',
    name: 'Cloud & Tools',
    items: ['AWS', 'Azure', 'GCP', 'Supabase', 'Firebase', 'Docker', 'Git', 'PostgreSQL', 'MongoDB', 'Redis'],
  },
  { id: 'languages', name: 'Languages', items: ['English', 'Gujarati', 'Hindi (native/bilingual)'] },
]

export const certifications: Certification[] = [
  { id: 'aws-ccp', name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2026', kind: 'aws' },
  { id: 'az-900', name: 'Azure Fundamentals (AZ-900)', issuer: 'Microsoft', year: '2026', kind: 'azure' },
  { id: 'dp-900', name: 'Azure Data Fundamentals (DP-900)', issuer: 'Microsoft', year: '2025', kind: 'azure' },
  { id: 'ai-900', name: 'Azure AI Fundamentals (AI-900)', issuer: 'Microsoft', kind: 'azure' },
  {
    id: 'genai-swe',
    name: 'Generative AI for Software Development',
    issuer: 'DeepLearning.AI',
    year: '2026',
    kind: 'other',
  },
  { id: 'isro-geodata', name: 'Geodata Processing Using Python', issuer: 'ISRO', kind: 'other' },
  {
    id: 'gcp-badges',
    name: 'Google Cloud labs & badges',
    issuer: 'Google Cloud Skills',
    kind: 'gcp',
    url: 'https://www.skills.google/public_profiles/7f1acf92-1b3e-4882-931b-be118c29d589',
  },
]

export const leadership: Activity[] = [
  {
    id: 'red-cross',
    role: 'Core Committee Member',
    org: 'Youth Red Cross, VIT',
    start: 'Dec 2022',
    end: 'Jul 2025',
    summary: 'Coordinated blood donation drives at CMC Vellore and led awareness drives within VIT',
  },
  {
    id: 'riviera-gravitas',
    role: 'Finance Volunteer',
    org: 'Riviera & graVITas, VIT',
    start: 'Sep 2023',
    end: 'Mar 2024',
    summary: "Handled budgeting and event coordination for VIT's flagship cultural and technical festivals",
  },
  {
    id: 'blog',
    role: 'Technology Blogger',
    org: 'Ctrl+Alt+Discover',
    start: 'Jul 2024',
    end: 'Jul 2026',
    summary: 'Ran an independent blog of tech tutorials, insights, and trends for peers and aspiring developers',
  },
  {
    id: 'volunteering',
    role: 'Volunteer',
    org: 'Community & healthcare',
    summary: 'PMC Plastic Awareness & Collection Drive; Clinic Volunteer, healthcare (2025)',
  },
]

export const karate = {
  belt: 'Black Belt (Shodan)',
  association: 'Karate Association of India',
  medal: 'State Gold Medalist (Kata & Kumite)',
}

export const interests: Activity[] = [
  {
    id: 'cubing',
    role: 'Core Committee',
    org: 'The Cubing Club, VIT',
    summary: "Rubik's cubes — solving, teaching and running club events",
  },
  { id: 'reading', role: 'Reader', org: 'Books', summary: 'Reading' },
]

export const journey: JourneyStop[] = [
  { city: 'Mumbai' },
  { city: 'New Jersey' },
  { city: 'Hyderabad' },
  { city: 'Pune' },
  { city: 'Vellore', what: 'B.Tech. at VIT', when: '2022 – 2026' },
  { city: 'Los Angeles', what: 'M.S. CS at UCLA', when: '2026 – 2028' },
]

export const timeline: TimelineStep[] = [
  { label: 'VIT', date: 'Sep 2022', status: 'done', target: { kind: 'education', id: 'vit' } },
  { label: 'IIT Madras', date: 'Jan 2023', status: 'done', target: { kind: 'education', id: 'iitm' } },
  { label: 'Digipro', date: 'Jun 2024', status: 'done', target: { kind: 'experience', id: 'digipro' } },
  { label: 'Moodale', date: 'Feb 2025', status: 'done', target: { kind: 'experience', id: 'moodale' } },
  { label: 'Digipro', date: 'May 2025', status: 'done', target: { kind: 'experience', id: 'digipro' } },
  { label: 'Graduated VIT', date: 'Jun 2026', status: 'done', target: { kind: 'education', id: 'vit' } },
  { label: 'UCLA', date: 'Sep 2026', status: 'current', target: { kind: 'education', id: 'ucla' } },
  { label: 'Next role', date: '2028', status: 'upcoming', target: { kind: 'contact' } },
]

export const resumePdf = 'Henil_Diwan_Resume.pdf'
