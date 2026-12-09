export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type DurationBucket = 'short' | 'medium' | 'long';
export type LearningFormat =
  | 'Self-Paced Interactive'
  | 'Project-Based'
  | 'Case-Study Workshop';

export interface CategoryItem {
  slug: string;
  name: string;
  shortDescription: string;
  iconName:
    | 'code'
    | 'briefcase'
    | 'pen-tool'
    | 'bar-chart'
    | 'landmark'
    | 'message-square'
    | 'compass';
  accentTone: 'sage' | 'tangerine' | 'neutral' | 'info';
}

export interface InstructorProfile {
  name: string;
  role: string;
  bio: string;
  initials: string;
}

export interface CourseLesson {
  title: string;
  duration: string;
  type: 'Reading' | 'Interactive' | 'Exercise' | 'Project';
}

export interface CourseModule {
  title: string;
  duration: string;
  summary: string;
  lessons: CourseLesson[];
}

export interface CourseItem {
  slug: string;
  title: string;
  categorySlug: string;
  categoryLabel: string;
  instructor: string;
  instructorProfile: InstructorProfile;
  level: DifficultyLevel;
  duration: string;
  durationHours: number;
  durationBucket: DurationBucket;
  format: LearningFormat;
  publishedAt: string;
  popularityScore: number;
  summary: string;
  description: string;
  skills: string[];
  prerequisites: string[];
  image: string;
  imageAlt: string;
  featured: boolean;
  certificateAvailable: boolean;
  language: string;
  outcomes: string[];
  modules: CourseModule[];
}

export interface PathCourseEntry {
  courseSlug: string;
  required: boolean;
  rationale: string;
}

export interface LearningPathItem {
  slug: string;
  title: string;
  level: string;
  difficultyGroup: DifficultyLevel;
  categorySlugs: string[];
  description: string;
  outcomes: string[];
  skills: string[];
  courses: PathCourseEntry[];
  /** Preserved for compatibility with existing homepage cards */
  courseSlugs: string[];
  estimatedDuration: string;
  accentLabel: string;
  relatedPathSlugs: string[];
  featured: boolean;
}

export const DURATION_FILTERS: Array<{ value: DurationBucket; label: string }> = [
  { value: 'short', label: 'Under 5 hours' },
  { value: 'medium', label: '5–8 hours' },
  { value: 'long', label: '9+ hours' },
];

export const FORMAT_FILTERS: LearningFormat[] = [
  'Self-Paced Interactive',
  'Project-Based',
  'Case-Study Workshop',
];

export const DIFFICULTY_FILTERS: DifficultyLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

const INSTRUCTORS: Record<string, InstructorProfile> = {
  amina: {
    name: 'Dr. Amina Okafor',
    role: 'Principal Frontend Architect & Web Educator',
    bio: 'Focuses on resilient web standards, accessible UI engineering, and practical frontend architecture for modern product teams.',
    initials: 'AO',
  },
  daniel: {
    name: 'Daniel Mensah',
    role: 'Staff Product Designer & Design Systems Lead',
    bio: 'Helps emerging and practising designers build scalable token libraries, typographic hierarchies, and WCAG AA product interfaces.',
    initials: 'DM',
  },
  priya: {
    name: 'Priya Nair',
    role: 'Lead Analytics Engineer',
    bio: 'Specialises in relational data modelling, SQL clarity, and turning messy operational datasets into trustworthy decisions.',
    initials: 'PN',
  },
  tomasz: {
    name: 'Tomasz Kowalski',
    role: 'Product Strategy Director',
    bio: 'Guides early-career product managers and analysts in problem discovery, prioritisation frameworks, and calm delivery habits.',
    initials: 'TK',
  },
  nadia: {
    name: 'Nadia Benali',
    role: 'Financial Literacy & Planning Educator',
    bio: 'Teaches practical budgeting, cash-flow mechanics, and corporate financial statement interpretation without unnecessary jargon.',
    initials: 'NB',
  },
  claire: {
    name: 'Claire Henderson',
    role: 'Technical Communication Specialist',
    bio: 'Coaches engineers, analysts, and team leads on crisp written memos, technical documentation, and structured presentations.',
    initials: 'CH',
  },
  samuel: {
    name: 'Samuel Adeyemi',
    role: 'Senior Platform & Systems Engineer',
    bio: 'Works on collaborative Git workflows, automated testing practices, and reliable backend API architecture.',
    initials: 'SA',
  },
  meiling: {
    name: 'Mei-Ling Zhou',
    role: 'Career Systems & Learning Coach',
    bio: 'Supports university students and working professionals in building sustainable self-directed study routines and proof-of-work portfolios.',
    initials: 'MZ',
  },
};

export const CATEGORIES: CategoryItem[] = [
  {
    slug: 'technology',
    name: 'Technology',
    shortDescription: 'Software engineering, web systems, and technical problem-solving.',
    iconName: 'code',
    accentTone: 'sage',
  },
  {
    slug: 'business',
    name: 'Business',
    shortDescription: 'Product strategy, operations, and commercial fundamentals.',
    iconName: 'briefcase',
    accentTone: 'neutral',
  },
  {
    slug: 'design',
    name: 'Design',
    shortDescription: 'Interface systems, visual hierarchy, and accessible user experiences.',
    iconName: 'pen-tool',
    accentTone: 'tangerine',
  },
  {
    slug: 'data-analytics',
    name: 'Data & Analytics',
    shortDescription: 'Structured inquiry, data modelling, and evidence-led decisions.',
    iconName: 'bar-chart',
    accentTone: 'info',
  },
  {
    slug: 'finance',
    name: 'Finance',
    shortDescription: 'Personal finance, budgeting frameworks, and business cash flow.',
    iconName: 'landmark',
    accentTone: 'sage',
  },
  {
    slug: 'communication',
    name: 'Communication',
    shortDescription: 'Clear workplace writing, structured persuasion, and team collaboration.',
    iconName: 'message-square',
    accentTone: 'tangerine',
  },
  {
    slug: 'personal-development',
    name: 'Personal Development',
    shortDescription: 'Self-directed study habits, focus systems, and career navigation.',
    iconName: 'compass',
    accentTone: 'neutral',
  },
];

export const COURSES: CourseItem[] = [
  {
    slug: 'modern-frontend-foundations',
    title: 'Modern Frontend Engineering Foundations',
    categorySlug: 'technology',
    categoryLabel: 'Technology',
    instructor: INSTRUCTORS.amina.name,
    instructorProfile: INSTRUCTORS.amina,
    level: 'Beginner',
    duration: '8 hours',
    durationHours: 8,
    durationBucket: 'medium',
    format: 'Project-Based',
    publishedAt: '2026-10-18',
    popularityScore: 98,
    summary:
      'Build semantic, responsive web interfaces using structured HTML, modern CSS layout systems, and clean TypeScript patterns.',
    description:
      'A practical introduction to building resilient web interfaces from the ground up. You will structure accessible documents, engineer responsive CSS grids, and write modular interactive code ready for real team environments.',
    skills: ['Semantic HTML', 'CSS Grid & Flexbox', 'TypeScript', 'Web Accessibility'],
    prerequisites: ['Basic familiarity with using a code editor and web browser'],
    image: '/images/course-tech.jpg',
    imageAlt: 'Software developer writing clean frontend code on a laptop in a bright studio',
    featured: true,
    certificateAvailable: true,
    language: 'English',
    outcomes: [
      'Structure semantic, keyboard-accessible web layouts',
      'Build responsive grids and fluid typography without fragile hacks',
      'Organise modular TypeScript components with predictable state',
    ],
    modules: [
      {
        title: 'Semantic Document Architecture & Accessibility',
        duration: '2 hours',
        summary: 'Establish landmark regions, heading hierarchy, and keyboard-first interactive controls.',
        lessons: [
          { title: 'Why document semantics drive usability', duration: '25 min', type: 'Reading' },
          { title: 'Landmarks, forms, and accessible labels', duration: '45 min', type: 'Interactive' },
          { title: 'Audit a multi-section page with keyboard only', duration: '50 min', type: 'Exercise' },
        ],
      },
      {
        title: 'CSS Grid, Flexbox & Fluid Layout Systems',
        duration: '2.5 hours',
        summary: 'Master modern responsive layouts across desktop, tablet, and mobile viewports.',
        lessons: [
          { title: '12-column grids and fluid spacing tokens', duration: '40 min', type: 'Interactive' },
          { title: 'Preventing overflow and brittle breakpoints', duration: '45 min', type: 'Exercise' },
          { title: 'Responsive card and navigation patterns', duration: '65 min', type: 'Project' },
        ],
      },
      {
        title: 'TypeScript Fundamentals for Interface Logic',
        duration: '2 hours',
        summary: 'Model UI state safely with strict types and composable event handlers.',
        lessons: [
          { title: 'Typing component props and state transitions', duration: '45 min', type: 'Interactive' },
          { title: 'Handling async states and form validation cleanly', duration: '40 min', type: 'Reading' },
          { title: 'Build a filterable directory state module', duration: '35 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Practical Build: Responsive Multi-Section Interface',
        duration: '1.5 hours',
        summary: 'Combine semantics, responsive layout, and typed interactions in one reviewable project.',
        lessons: [
          { title: 'Project specification and layout architecture', duration: '20 min', type: 'Reading' },
          { title: 'Guided build and responsive verification', duration: '70 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'interface-design-systems',
    title: 'Design Systems & Accessible Visual Hierarchy',
    categorySlug: 'design',
    categoryLabel: 'Design',
    instructor: INSTRUCTORS.daniel.name,
    instructorProfile: INSTRUCTORS.daniel,
    level: 'Intermediate',
    duration: '7 hours',
    durationHours: 7,
    durationBucket: 'medium',
    format: 'Project-Based',
    publishedAt: '2026-11-04',
    popularityScore: 95,
    summary:
      'Learn how to define reusable colour tokens, typography scales, spacing grids, and WCAG AA component specifications.',
    description:
      'Move beyond one-off screens to systematic product design. This course covers visual hierarchy, typographic rhythm, accessible contrast validation, and documenting reusable interface foundations.',
    skills: ['Design Tokens', 'Typography Scales', 'WCAG AA Contrast', 'Component Specs'],
    prerequisites: ['Basic familiarity with UI design tools or frontend styling'],
    image: '/images/course-design.jpg',
    imageAlt: 'Designer sketching geometric UI grid layouts next to a tablet on a minimalist desk',
    featured: true,
    certificateAvailable: true,
    language: 'English',
    outcomes: [
      'Construct scalable spacing, grid, and typographic hierarchies',
      'Validate colour roles and interactive states against WCAG AA',
      'Translate visual foundations into developer-ready component specs',
    ],
    modules: [
      {
        title: 'Visual Hierarchy & Typographic Discipline',
        duration: '1.5 hours',
        summary: 'Pair display and interface typefaces with readable scales and line heights.',
        lessons: [
          { title: 'Type scale proportions across viewports', duration: '35 min', type: 'Reading' },
          { title: 'Building an editorial hierarchy exercise', duration: '55 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Colour Roles, Tokens & Contrast Validation',
        duration: '2 hours',
        summary: 'Map brand colours into semantic surface, text, border, and status tokens.',
        lessons: [
          { title: 'Brand palette vs. semantic interface tokens', duration: '40 min', type: 'Interactive' },
          { title: 'Running WCAG AA contrast audits on real surfaces', duration: '45 min', type: 'Exercise' },
          { title: 'Guardrails for accent colours and dark surfaces', duration: '35 min', type: 'Reading' },
        ],
      },
      {
        title: 'Component States & Interactive Ergonomics',
        duration: '2 hours',
        summary: 'Define hover, focus-visible, pressed, disabled, loading, and error states.',
        lessons: [
          { title: 'Anatomy of resilient buttons, inputs, and dialogs', duration: '50 min', type: 'Interactive' },
          { title: 'Touch targets and keyboard focus choreography', duration: '70 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Documenting & Maintaining a Shared System',
        duration: '1.5 hours',
        summary: 'Package clear usage guidelines that engineers and designers trust.',
        lessons: [
          { title: 'Writing concise component documentation', duration: '30 min', type: 'Reading' },
          { title: 'Capstone: Mini token and component specification', duration: '60 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'applied-data-analytics-sql',
    title: 'Applied Data Analysis with Spreadsheets & SQL',
    categorySlug: 'data-analytics',
    categoryLabel: 'Data & Analytics',
    instructor: INSTRUCTORS.priya.name,
    instructorProfile: INSTRUCTORS.priya,
    level: 'Beginner',
    duration: '7 hours',
    durationHours: 7,
    durationBucket: 'medium',
    format: 'Self-Paced Interactive',
    publishedAt: '2026-10-29',
    popularityScore: 96,
    summary:
      'Clean messy datasets, query relational tables, and communicate clear findings without drowning stakeholders in charts.',
    description:
      'Develop dependable analytical habits for real operational questions. You will learn structured spreadsheet modelling, foundational SQL querying, and concise data storytelling.',
    skills: ['SQL Querying', 'Data Cleaning', 'Spreadsheet Modelling', 'Analytical Reporting'],
    prerequisites: ['No prior programming or SQL experience required'],
    image: '/images/course-data.jpg',
    imageAlt: 'Working professional analysing structured data visualisations on a modern laptop',
    featured: true,
    certificateAvailable: true,
    language: 'English',
    outcomes: [
      'Audit, normalise, and structure raw tabular datasets cleanly',
      'Write core SQL SELECT, JOIN, and aggregation queries confidently',
      'Present concise, defensible insights to non-technical peers',
    ],
    modules: [
      {
        title: 'Framing Analytical Questions & Data Hygiene',
        duration: '1.5 hours',
        summary: 'Define unambiguous metrics and spot missing, duplicated, or skewed entries.',
        lessons: [
          { title: 'Separating useful questions from noisy data', duration: '30 min', type: 'Reading' },
          { title: 'Data cleaning checklist and practice sheet', duration: '60 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Structured Spreadsheet Modelling',
        duration: '2 hours',
        summary: 'Build transparent pivot summaries and dynamic lookups without brittle formulas.',
        lessons: [
          { title: 'Clean table layout and lookup functions', duration: '55 min', type: 'Interactive' },
          { title: 'Cohort and category summary workshop', duration: '65 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Core SQL Queries & Relational Joins',
        duration: '2 hours',
        summary: 'Query multi-table schemas with WHERE, GROUP BY, HAVING, and LEFT JOIN.',
        lessons: [
          { title: 'Filtering and aggregating transactional tables', duration: '60 min', type: 'Interactive' },
          { title: 'Joining tables safely without row duplication', duration: '60 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Clear Visual Summaries & Decision Briefs',
        duration: '1.5 hours',
        summary: 'Turn analytical outputs into one-page recommendations people actually read.',
        lessons: [
          { title: 'Choosing honest charts and concise annotations', duration: '40 min', type: 'Reading' },
          { title: 'Practical brief: Operations performance review', duration: '50 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'product-strategy-execution',
    title: 'Product Thinking & Business Execution',
    categorySlug: 'business',
    categoryLabel: 'Business',
    instructor: INSTRUCTORS.tomasz.name,
    instructorProfile: INSTRUCTORS.tomasz,
    level: 'Intermediate',
    duration: '6 hours',
    durationHours: 6,
    durationBucket: 'medium',
    format: 'Case-Study Workshop',
    publishedAt: '2026-10-05',
    popularityScore: 91,
    summary:
      'Translate user needs into scoped roadmaps, evaluate trade-offs, and coordinate cross-functional delivery effectively.',
    description:
      'Built for aspiring product managers, founders, and team leads. Learn how organisations define clear problem statements, prioritise initiatives, and measure practical progress.',
    skills: ['Problem Framing', 'Prioritisation', 'Roadmapping', 'Stakeholder Alignment'],
    prerequisites: ['Some familiarity with digital products or team project work'],
    image: '/images/course-business.jpg',
    imageAlt: 'Three young professionals discussing project plans and strategy around a contemporary table',
    featured: true,
    certificateAvailable: true,
    language: 'English',
    outcomes: [
      'Write focused problem statements and measurable project scopes',
      'Prioritise initiatives using clear impact and effort trade-offs',
      'Run structured alignment meetings and stakeholder updates',
    ],
    modules: [
      {
        title: 'Problem Discovery & Opportunity Framing',
        duration: '1.5 hours',
        summary: 'Distinguish root user problems from premature feature requests.',
        lessons: [
          { title: 'Writing sharp problem statements', duration: '40 min', type: 'Reading' },
          { title: 'Case study: Diagnosing onboarding drop-off', duration: '50 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Scoping, Trade-offs & Prioritisation',
        duration: '1.5 hours',
        summary: 'Sequence work into lean releases with explicit non-goals.',
        lessons: [
          { title: 'Trade-off matrices and opportunity cost', duration: '45 min', type: 'Interactive' },
          { title: 'Cutting scope without losing user value', duration: '45 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Operational Metrics & Delivery Cadence',
        duration: '1.5 hours',
        summary: 'Choose leading indicators and keep cross-functional teams aligned.',
        lessons: [
          { title: 'Outcome metrics vs. vanity metrics', duration: '40 min', type: 'Reading' },
          { title: 'Weekly delivery reviews and risk logs', duration: '50 min', type: 'Interactive' },
        ],
      },
      {
        title: 'Practical Case: Writing a One-Page Initiative Brief',
        duration: '1.5 hours',
        summary: 'Draft and refine a concise initiative proposal for leadership review.',
        lessons: [
          { title: 'Structuring an executive-ready brief', duration: '30 min', type: 'Reading' },
          { title: 'Complete your initiative brief', duration: '60 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'practical-financial-literacy',
    title: 'Practical Finance & Cash-Flow Fundamentals',
    categorySlug: 'finance',
    categoryLabel: 'Finance',
    instructor: INSTRUCTORS.nadia.name,
    instructorProfile: INSTRUCTORS.nadia,
    level: 'Beginner',
    duration: '5 hours',
    durationHours: 5,
    durationBucket: 'medium',
    format: 'Self-Paced Interactive',
    publishedAt: '2026-09-22',
    popularityScore: 89,
    summary:
      'Understand budgeting mechanics, reading core financial statements, and making disciplined personal and project budget decisions.',
    description:
      'Demystify financial concepts for university students, freelancers, and early-career professionals. Build practical cash-flow templates and learn how operating budgets work inside organisations.',
    skills: ['Cash-Flow Budgeting', 'Financial Statements', 'Cost Analysis', 'Personal Planning'],
    prerequisites: ['No prior finance or accounting background required'],
    image: '/images/course-finance.jpg',
    imageAlt: 'Young professional reviewing financial planning models and a notebook at a sunlit desk',
    featured: true,
    certificateAvailable: false,
    language: 'English',
    outcomes: [
      'Build a sustainable monthly personal or freelance cash-flow plan',
      'Read income statements, balance sheets, and unit economics basics',
      'Evaluate cost trade-offs and savings buffers realistically',
    ],
    modules: [
      {
        title: 'Cash Flow, Fixed Costs & Financial Buffers',
        duration: '1.5 hours',
        summary: 'Map inflows, obligations, and realistic contingency planning.',
        lessons: [
          { title: 'Cash flow vs. net income explained simply', duration: '35 min', type: 'Reading' },
          { title: 'Build a personal cash-flow forecast', duration: '55 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Understanding Core Financial Statements',
        duration: '2 hours',
        summary: 'Read profit-and-loss statements and balance sheets with confidence.',
        lessons: [
          { title: 'Income statement mechanics and margins', duration: '60 min', type: 'Interactive' },
          { title: 'Balance sheets and liquidity signals', duration: '60 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Budgeting for Projects & Independent Work',
        duration: '1.5 hours',
        summary: 'Estimate project costs, pricing baselines, and operating runway.',
        lessons: [
          { title: 'Fixed vs. variable project costs', duration: '40 min', type: 'Reading' },
          { title: 'Mini project budget walkthrough', duration: '50 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'structured-workplace-communication',
    title: 'Structured Writing & Technical Communication',
    categorySlug: 'communication',
    categoryLabel: 'Communication',
    instructor: INSTRUCTORS.claire.name,
    instructorProfile: INSTRUCTORS.claire,
    level: 'Beginner',
    duration: '4 hours',
    durationHours: 4,
    durationBucket: 'short',
    format: 'Case-Study Workshop',
    publishedAt: '2026-11-12',
    popularityScore: 93,
    summary:
      'Write crisp memos, proposals, and asynchronous updates that respect people’s time and move decisions forward.',
    description:
      'Clear communication multiplies every technical or analytical skill you possess. Practise top-down structuring, concise editing, and persuasive written and spoken briefs.',
    skills: ['Executive Writing', 'Technical Documentation', 'Async Updates', 'Presentation Structure'],
    prerequisites: ['No prerequisites — open to all learners'],
    image: '/images/course-business.jpg',
    imageAlt: 'Professionals collaborating over written notes and project documentation',
    featured: true,
    certificateAvailable: false,
    language: 'English',
    outcomes: [
      'Structure decision memos and proposals for fast executive reading',
      'Eliminate filler and ambiguity in asynchronous team messages',
      'Deliver calm, well-paced project walkthroughs',
    ],
    modules: [
      {
        title: 'Top-Down Structure & Reader-First Writing',
        duration: '1.5 hours',
        summary: 'Lead with conclusions and organise supporting evidence logically.',
        lessons: [
          { title: 'The Pyramid Principle in workplace writing', duration: '40 min', type: 'Reading' },
          { title: 'Rewrite a tangled email into a decision memo', duration: '50 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Proposals, Documentation & Async Updates',
        duration: '1.5 hours',
        summary: 'Keep distributed teams aligned without scheduling unnecessary meetings.',
        lessons: [
          { title: 'Writing status updates that surface blockers early', duration: '45 min', type: 'Interactive' },
          { title: 'Practical README and handoff docs', duration: '45 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Structured Spoken Presentations',
        duration: '1 hour',
        summary: 'Design concise walkthroughs and handle tough Q&A calmly.',
        lessons: [
          { title: 'Pacing a five-minute project demo', duration: '30 min', type: 'Reading' },
          { title: 'Draft your structured outline', duration: '30 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'git-collaborative-workflows',
    title: 'Version Control & Collaborative Engineering',
    categorySlug: 'technology',
    categoryLabel: 'Technology',
    instructor: INSTRUCTORS.samuel.name,
    instructorProfile: INSTRUCTORS.samuel,
    level: 'Intermediate',
    duration: '6 hours',
    durationHours: 6,
    durationBucket: 'medium',
    format: 'Self-Paced Interactive',
    publishedAt: '2026-10-11',
    popularityScore: 88,
    summary:
      'Master Git branching strategies, clean code reviews, and issue-driven collaboration used across modern software teams.',
    description:
      'Bridge the gap between coding alone and shipping software with a team. Practise atomic commits, resolving merge conflicts calmly, and writing helpful pull request reviews.',
    skills: ['Git Branching', 'Pull Requests', 'Code Reviews', 'Release Hygiene'],
    prerequisites: ['Comfort with the command line and basic coding fundamentals'],
    image: '/images/course-tech.jpg',
    imageAlt: 'Engineer working on collaborative code and version control on a laptop',
    featured: false,
    certificateAvailable: true,
    language: 'English',
    outcomes: [
      'Manage feature branches, rebases, and conflict resolution safely',
      'Author clear pull requests with reproducible verification steps',
      'Give constructive, respectful engineering review feedback',
    ],
    modules: [
      {
        title: 'Commits, Branches & Clean Repository History',
        duration: '2 hours',
        summary: 'Keep commit histories readable and reversible across feature branches.',
        lessons: [
          { title: 'Atomic commits and clear commit messages', duration: '45 min', type: 'Reading' },
          { title: 'Branching, merging, and resolving conflicts cleanly', duration: '75 min', type: 'Interactive' },
        ],
      },
      {
        title: 'Pull Requests & Collaborative Code Reviews',
        duration: '2 hours',
        summary: 'Collaborate asynchronously with clarity and engineering rigour.',
        lessons: [
          { title: 'Writing reviewable pull requests', duration: '50 min', type: 'Exercise' },
          { title: 'Giving actionable, kind review comments', duration: '70 min', type: 'Interactive' },
        ],
      },
      {
        title: 'Debugging Workflows & Release Discipline',
        duration: '2 hours',
        summary: 'Use bisect, tagging, and changelogs to ship predictably.',
        lessons: [
          { title: 'Finding regressions quickly with git bisect', duration: '55 min', type: 'Exercise' },
          { title: 'Release checklists and semantic versioning', duration: '65 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'self-directed-learning-systems',
    title: 'Self-Directed Learning & Career Navigation',
    categorySlug: 'personal-development',
    categoryLabel: 'Personal Development',
    instructor: INSTRUCTORS.meiling.name,
    instructorProfile: INSTRUCTORS.meiling,
    level: 'Beginner',
    duration: '4 hours',
    durationHours: 4,
    durationBucket: 'short',
    format: 'Self-Paced Interactive',
    publishedAt: '2026-11-20',
    popularityScore: 87,
    summary:
      'Design realistic weekly study routines, build proof-of-work portfolios, and prepare thoughtfully for career transitions.',
    description:
      'Learning consistently alongside university or full-time work requires practical systems rather than fleeting motivation. Establish a repeatable cadence and turn study into tangible portfolio artefacts.',
    skills: ['Study Systems', 'Portfolio Building', 'Goal Setting', 'Career Preparation'],
    prerequisites: ['No prerequisites — suitable for students and working professionals'],
    image: '/images/hero-editorial.jpg',
    imageAlt: 'Young professionals planning study goals together at a modern studio table',
    featured: false,
    certificateAvailable: false,
    language: 'English',
    outcomes: [
      'Set realistic weekly study schedules that survive busy weeks',
      'Convert completed exercises into concise proof-of-work case studies',
      'Articulate developing skills clearly in applications and interviews',
    ],
    modules: [
      {
        title: 'Designing a Sustainable Weekly Study Cadence',
        duration: '1.5 hours',
        summary: 'Protect small, repeatable focus blocks around classes or work shifts.',
        lessons: [
          { title: 'Energy mapping and realistic weekly commitments', duration: '40 min', type: 'Reading' },
          { title: 'Build your personal 4-week study plan', duration: '50 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Active Practice vs. Passive Consumption',
        duration: '1 hour',
        summary: 'Retain skills through recall, reflection, and small applied outputs.',
        lessons: [
          { title: 'Turning notes into verifiable practice exercises', duration: '60 min', type: 'Interactive' },
        ],
      },
      {
        title: 'Building Practical Proof-of-Work Portfolios',
        duration: '1.5 hours',
        summary: 'Document your learning process cleanly for peers and hiring managers.',
        lessons: [
          { title: 'Anatomy of an honest, concise case study', duration: '40 min', type: 'Reading' },
          { title: 'Draft your first portfolio project summary', duration: '50 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'scalable-api-architecture',
    title: 'Backend API Design & System Reliability',
    categorySlug: 'technology',
    categoryLabel: 'Technology',
    instructor: INSTRUCTORS.samuel.name,
    instructorProfile: INSTRUCTORS.samuel,
    level: 'Advanced',
    duration: '10 hours',
    durationHours: 10,
    durationBucket: 'long',
    format: 'Project-Based',
    publishedAt: '2026-11-28',
    popularityScore: 92,
    summary:
      'Design clean REST contracts, authentication boundaries, error handling, and observable services built for scale.',
    description:
      'Go deeper into production backend engineering. You will design consistent API schemas, reason about database indexing and caching, and build defensive error and rate-limiting strategies.',
    skills: ['REST API Design', 'Auth & Security', 'Caching Strategies', 'Observability'],
    prerequisites: [
      'Experience building basic web applications',
      'Familiarity with HTTP requests, JSON, and relational databases',
    ],
    image: '/images/course-tech.jpg',
    imageAlt: 'Software engineer reviewing backend API architecture on a workstation',
    featured: false,
    certificateAvailable: true,
    language: 'English',
    outcomes: [
      'Design predictable, versioned HTTP API contracts and pagination models',
      'Implement least-privilege authentication and structured validation boundaries',
      'Diagnose bottlenecks with structured logs, metrics, and query plans',
    ],
    modules: [
      {
        title: 'Resource Modelling & Contract Design',
        duration: '3 hours',
        summary: 'Structure endpoints, status codes, idempotency, and backwards-compatible schemas.',
        lessons: [
          { title: 'Consistent resource naming and error envelopes', duration: '50 min', type: 'Reading' },
          { title: 'Cursor pagination and filtering contracts', duration: '65 min', type: 'Interactive' },
          { title: 'Design a learning-platform API specification', duration: '65 min', type: 'Project' },
        ],
      },
      {
        title: 'Security, Auth Flows & Defensive Boundaries',
        duration: '3.5 hours',
        summary: 'Protect sessions, validate untrusted input, and prevent common API vulnerabilities.',
        lessons: [
          { title: 'Session vs. token authentication trade-offs', duration: '60 min', type: 'Reading' },
          { title: 'Schema validation, rate limiting, and audit trails', duration: '75 min', type: 'Interactive' },
          { title: 'Security review checklist workshop', duration: '75 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Performance, Caching & Operational Clarity',
        duration: '3.5 hours',
        summary: 'Keep response times low under load without adding unnecessary complexity.',
        lessons: [
          { title: 'Indexing fundamentals and query inspection', duration: '70 min', type: 'Interactive' },
          { title: 'Cache invalidation patterns and graceful retries', duration: '65 min', type: 'Reading' },
          { title: 'End-to-end reliability blueprint', duration: '75 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'user-research-usability-testing',
    title: 'User Research & Practical Usability Testing',
    categorySlug: 'design',
    categoryLabel: 'Design',
    instructor: INSTRUCTORS.daniel.name,
    instructorProfile: INSTRUCTORS.daniel,
    level: 'Beginner',
    duration: '4.5 hours',
    durationHours: 4.5,
    durationBucket: 'short',
    format: 'Case-Study Workshop',
    publishedAt: '2026-11-15',
    popularityScore: 86,
    summary:
      'Plan ethical user interviews, run lightweight usability sessions, and synthesise findings into clear design decisions.',
    description:
      'Great products start with listening well. Learn how to ask non-leading questions, observe real friction in prototypes, and turn qualitative notes into prioritised improvements.',
    skills: ['User Interviews', 'Usability Testing', 'Research Synthesis', 'Journey Mapping'],
    prerequisites: ['No prerequisites — ideal for aspiring designers and product thinkers'],
    image: '/images/course-design.jpg',
    imageAlt: 'Designer planning wireframes and usability testing scripts on a clean desk',
    featured: false,
    certificateAvailable: true,
    language: 'English',
    outcomes: [
      'Write unbiased interview guides and realistic usability tasks',
      'Facilitate 30-minute usability sessions with five participants',
      'Synthesise observations into actionable product recommendations',
    ],
    modules: [
      {
        title: 'Asking Better Questions & Research Ethics',
        duration: '1.5 hours',
        summary: 'Avoid leading prompts and respect participant consent and privacy.',
        lessons: [
          { title: 'Spotting leading questions in interview scripts', duration: '40 min', type: 'Interactive' },
          { title: 'Draft a consent-first research plan', duration: '50 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Running Lightweight Usability Sessions',
        duration: '1.5 hours',
        summary: 'Observe real navigation behaviour without rescuing the participant.',
        lessons: [
          { title: 'Task framing and think-aloud facilitation', duration: '45 min', type: 'Reading' },
          { title: 'Structured observation note-taking template', duration: '45 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Synthesis & Sharing Insights with Teams',
        duration: '1.5 hours',
        summary: 'Cluster recurring friction points and rank design fixes clearly.',
        lessons: [
          { title: 'Affinity clustering and severity scoring', duration: '45 min', type: 'Interactive' },
          { title: 'Prepare a one-page usability findings summary', duration: '45 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'data-visualisation-storytelling',
    title: 'Data Visualisation & Analytical Storytelling',
    categorySlug: 'data-analytics',
    categoryLabel: 'Data & Analytics',
    instructor: INSTRUCTORS.priya.name,
    instructorProfile: INSTRUCTORS.priya,
    level: 'Intermediate',
    duration: '6 hours',
    durationHours: 6,
    durationBucket: 'medium',
    format: 'Project-Based',
    publishedAt: '2026-11-24',
    popularityScore: 90,
    summary:
      'Design clear charts, honest scales, and accessible dashboards that help decision-makers spot patterns immediately.',
    description:
      'Move past default spreadsheet graphs to purposeful visual communication. Learn visual encoding principles, colourblind-safe palettes, and narrative sequencing for analytical reports.',
    skills: ['Chart Selection', 'Accessible Visuals', 'Dashboard Layout', 'Data Storytelling'],
    prerequisites: ['Basic comfort with spreadsheets or introductory data analysis'],
    image: '/images/course-data.jpg',
    imageAlt: 'Laptop displaying clean multi-series analytical charts on a desk',
    featured: false,
    certificateAvailable: true,
    language: 'English',
    outcomes: [
      'Match analytical comparisons to the clearest chart form without visual clutter',
      'Apply accessible contrast and non-colour encodings across dashboards',
      'Craft concise executive narratives around key metrics and uncertainty',
    ],
    modules: [
      {
        title: 'Visual Encoding & Honest Chart Construction',
        duration: '2 hours',
        summary: 'Understand pre-attentive attributes, axis integrity, and clutter reduction.',
        lessons: [
          { title: 'Bar, line, scatter, and table selection rules', duration: '55 min', type: 'Reading' },
          { title: 'Redesign a misleading chart exercise', duration: '65 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Accessible Colour & Dashboard Hierarchy',
        duration: '2 hours',
        summary: 'Structure multi-metric views that work cleanly across screen sizes.',
        lessons: [
          { title: 'Colourblind-safe encodings and clear labelling', duration: '60 min', type: 'Interactive' },
          { title: 'Designing scannable summary dashboards', duration: '60 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Narrative Reports for Decision-Makers',
        duration: '2 hours',
        summary: 'Combine visual evidence with concise annotations and clear recommendations.',
        lessons: [
          { title: 'Annotation discipline and stating caveats clearly', duration: '45 min', type: 'Reading' },
          { title: 'Capstone: Build a three-chart insight brief', duration: '75 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'operations-project-delivery',
    title: 'Operations Planning & Agile Project Delivery',
    categorySlug: 'business',
    categoryLabel: 'Business',
    instructor: INSTRUCTORS.tomasz.name,
    instructorProfile: INSTRUCTORS.tomasz,
    level: 'Beginner',
    duration: '4 hours',
    durationHours: 4,
    durationBucket: 'short',
    format: 'Case-Study Workshop',
    publishedAt: '2026-09-14',
    popularityScore: 84,
    summary:
      'Break complex projects into realistic milestones, manage dependencies, and keep small teams delivering steadily.',
    description:
      'Practical project coordination without bloated bureaucracy. Learn milestone decomposition, dependency tracking, retrospective habits, and transparent risk communication.',
    skills: ['Project Scoping', 'Milestone Planning', 'Risk Tracking', 'Team Retrospectives'],
    prerequisites: ['No prerequisites — open to students and early-career professionals'],
    image: '/images/course-business.jpg',
    imageAlt: 'Team members aligning on project milestones at a modern studio table',
    featured: false,
    certificateAvailable: false,
    language: 'English',
    outcomes: [
      'Decompose ambiguous goals into sequenced two-week deliverables',
      'Spot schedule dependencies early and communicate trade-offs calmly',
      'Facilitate focused retrospectives that actually change team habits',
    ],
    modules: [
      {
        title: 'Milestone Decomposition & Realistic Scheduling',
        duration: '2 hours',
        summary: 'Turn high-level goals into concrete tasks with clear ownership.',
        lessons: [
          { title: 'Work breakdown structures made lightweight', duration: '50 min', type: 'Reading' },
          { title: 'Map dependencies for a launch plan', duration: '70 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Tracking Progress & Running Retrospectives',
        duration: '2 hours',
        summary: 'Maintain momentum and learn from every delivery cycle.',
        lessons: [
          { title: 'Lightweight status boards and risk logs', duration: '55 min', type: 'Interactive' },
          { title: 'Retrospective facilitation workshop', duration: '65 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'financial-modelling-forecasting',
    title: 'Financial Modelling & Scenario Forecasting',
    categorySlug: 'finance',
    categoryLabel: 'Finance',
    instructor: INSTRUCTORS.nadia.name,
    instructorProfile: INSTRUCTORS.nadia,
    level: 'Advanced',
    duration: '9 hours',
    durationHours: 9,
    durationBucket: 'long',
    format: 'Project-Based',
    publishedAt: '2026-11-30',
    popularityScore: 85,
    summary:
      'Construct three-statement operating models, sensitivity tables, and realistic scenario forecasts in spreadsheets.',
    description:
      'Designed for analysts, founders, and finance students ready to move from reading statements to building dynamic, auditable models that withstand executive scrutiny.',
    skills: ['Three-Statement Modelling', 'Scenario Analysis', 'Unit Economics', 'Sensitivity Testing'],
    prerequisites: [
      'Completion of Practical Finance & Cash-Flow Fundamentals or equivalent knowledge',
      'Comfortable writing spreadsheet formulas',
    ],
    image: '/images/course-finance.jpg',
    imageAlt: 'Notebook and laptop arranged for structured financial modelling at a desk',
    featured: false,
    certificateAvailable: true,
    language: 'English',
    outcomes: [
      'Link revenue drivers, cost structures, and cash-flow projections cleanly',
      'Run best-case, base-case, and conservative scenario comparisons',
      'Audit model formulas to prevent silent circular or hardcoding errors',
    ],
    modules: [
      {
        title: 'Driver-Based Revenue & Cost Architecture',
        duration: '3 hours',
        summary: 'Separate assumptions from calculations for crystal-clear auditability.',
        lessons: [
          { title: 'Model hygiene and assumption separation', duration: '60 min', type: 'Reading' },
          { title: 'Build a driver-based revenue schedule', duration: '120 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Connecting the Three Statements',
        duration: '3 hours',
        summary: 'Link operating performance to working capital and cash balances.',
        lessons: [
          { title: 'Working capital and cash conversion dynamics', duration: '90 min', type: 'Interactive' },
          { title: 'Balancing the model and error checks', duration: '90 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Scenario Planning & Executive Sensitivity',
        duration: '3 hours',
        summary: 'Stress-test key variables and summarise financial runway clearly.',
        lessons: [
          { title: 'Two-variable sensitivity tables', duration: '80 min', type: 'Interactive' },
          { title: 'Capstone: 24-month operating forecast', duration: '100 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'persuasive-presentations-facilitation',
    title: 'Facilitation, Feedback & Stakeholder Communication',
    categorySlug: 'communication',
    categoryLabel: 'Communication',
    instructor: INSTRUCTORS.claire.name,
    instructorProfile: INSTRUCTORS.claire,
    level: 'Intermediate',
    duration: '5 hours',
    durationHours: 5,
    durationBucket: 'medium',
    format: 'Case-Study Workshop',
    publishedAt: '2026-10-25',
    popularityScore: 83,
    summary:
      'Lead productive meetings, give clear constructive feedback, and navigate cross-functional disagreements professionally.',
    description:
      'As your responsibility grows, your impact depends on how clearly you align people. Practise structured facilitation, difficult conversations, and calm stakeholder alignment.',
    skills: ['Meeting Facilitation', 'Constructive Feedback', 'Conflict Resolution', 'Active Listening'],
    prerequisites: ['Helpful for anyone collaborating in project teams or student organisations'],
    image: '/images/hero-editorial.jpg',
    imageAlt: 'Diverse colleagues engaging in a structured discussion around a studio table',
    featured: false,
    certificateAvailable: false,
    language: 'English',
    outcomes: [
      'Design meeting agendas that end with documented decisions and owners',
      'Deliver direct, empathetic feedback grounded in observable facts',
      'De-escalate misaligned priorities between technical and business partners',
    ],
    modules: [
      {
        title: 'Designing High-Signal Meetings',
        duration: '1.5 hours',
        summary: 'Know when to meet, how to frame decisions, and how to close cleanly.',
        lessons: [
          { title: 'Pre-reads, decision logs, and timeboxing', duration: '45 min', type: 'Reading' },
          { title: 'Facilitate a cross-team trade-off scenario', duration: '45 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Feedback & Difficult Conversations',
        duration: '2 hours',
        summary: 'Give candid feedback that strengthens trust rather than defensiveness.',
        lessons: [
          { title: 'Situation-Behaviour-Impact feedback practice', duration: '60 min', type: 'Interactive' },
          { title: 'Navigating disagreement constructively', duration: '60 min', type: 'Exercise' },
        ],
      },
      {
        title: 'Stakeholder Alignment Playbook',
        duration: '1.5 hours',
        summary: 'Keep sponsors and peers informed without overwhelming them.',
        lessons: [
          { title: 'Mapping stakeholder priorities and cadence', duration: '40 min', type: 'Reading' },
          { title: 'Capstone: Stakeholder alignment brief', duration: '50 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'deep-focus-time-architecture',
    title: 'Deep Focus & Personal Productivity Architecture',
    categorySlug: 'personal-development',
    categoryLabel: 'Personal Development',
    instructor: INSTRUCTORS.meiling.name,
    instructorProfile: INSTRUCTORS.meiling,
    level: 'Intermediate',
    duration: '3.5 hours',
    durationHours: 3.5,
    durationBucket: 'short',
    format: 'Self-Paced Interactive',
    publishedAt: '2026-11-08',
    popularityScore: 82,
    summary:
      'Protect cognitive focus, manage competing commitments, and design low-friction workflows for demanding study or work weeks.',
    description:
      'Move past rigid productivity hacks to a calm personal operating system. You will audit attention leaks, structure weekly planning reviews, and build sustainable execution habits.',
    skills: ['Attention Management', 'Weekly Planning', 'Task Triage', 'Sustainable Pacing'],
    prerequisites: ['No prerequisites'],
    image: '/images/course-finance.jpg',
    imageAlt: 'Calm minimalist desk arranged with a journal and laptop for weekly planning',
    featured: false,
    certificateAvailable: false,
    language: 'English',
    outcomes: [
      'Identify and reduce high-cost context switching during study or work',
      'Run a 20-minute weekly reset that keeps priorities realistic',
      'Distinguish urgent noise from high-value deep work',
    ],
    modules: [
      {
        title: 'Auditing Attention & Reducing Friction',
        duration: '1.5 hours',
        summary: 'Understand how fragmented notifications undermine complex learning.',
        lessons: [
          { title: 'Attention residue and deep-work blocks', duration: '40 min', type: 'Reading' },
          { title: 'Conduct a 3-day focus audit', duration: '50 min', type: 'Exercise' },
        ],
      },
      {
        title: 'The Calm Weekly Operating System',
        duration: '2 hours',
        summary: 'Build a repeatable review routine you can stick with all year.',
        lessons: [
          { title: 'Prioritising three weekly outcomes', duration: '55 min', type: 'Interactive' },
          { title: 'Design your personal weekly reset template', duration: '65 min', type: 'Project' },
        ],
      },
    ],
  },
];

export const ALL_LEARNING_PATHS: LearningPathItem[] = [
  {
    slug: 'modern-web-engineering',
    title: 'Modern Web & Product Engineering',
    level: 'Beginner',
    difficultyGroup: 'Beginner',
    categorySlugs: ['technology', 'design'],
    description:
      'Move from semantic web fundamentals to collaborative TypeScript workflows and clean interface architecture.',
    outcomes: [
      'Build accessible, responsive interfaces with semantic HTML, CSS Grid, and TypeScript',
      'Collaborate cleanly in team repositories using feature branches and code reviews',
      'Translate structured design tokens into maintainable frontend components',
    ],
    skills: [
      'Semantic HTML & CSS Grid',
      'TypeScript UI Logic',
      'Git & Code Reviews',
      'Accessible Frontend Systems',
    ],
    courses: [
      {
        courseSlug: 'modern-frontend-foundations',
        required: true,
        rationale: 'Establishes core HTML, CSS layout, accessibility, and TypeScript fundamentals.',
      },
      {
        courseSlug: 'git-collaborative-workflows',
        required: true,
        rationale: 'Introduces team version control, branching discipline, and pull request reviews.',
      },
      {
        courseSlug: 'interface-design-systems',
        required: true,
        rationale: 'Connects frontend engineering with systematic tokens and WCAG AA craft.',
      },
      {
        courseSlug: 'structured-workplace-communication',
        required: false,
        rationale: 'Optional accelerator for writing clearer pull requests, RFCs, and team updates.',
      },
    ],
    courseSlugs: [
      'modern-frontend-foundations',
      'git-collaborative-workflows',
      'interface-design-systems',
      'structured-workplace-communication',
    ],
    estimatedDuration: '25 hours',
    accentLabel: 'Engineering Track',
    relatedPathSlugs: ['digital-product-design', 'systems-architecture-scale'],
    featured: true,
  },
  {
    slug: 'digital-product-design',
    title: 'Digital Product Design Foundations',
    level: 'Beginner to Intermediate',
    difficultyGroup: 'Intermediate',
    categorySlugs: ['design', 'business', 'communication'],
    description:
      'Develop systematic interface design skills, user research discipline, and the product communication habits needed to ship with engineers.',
    outcomes: [
      'Run lightweight, ethical user interviews and usability studies to validate assumptions',
      'Create accessible design tokens, typographic scales, and reusable component specs',
      'Frame product problems clearly and communicate design trade-offs with stakeholders',
    ],
    skills: [
      'User Research',
      'Design Systems & Tokens',
      'WCAG AA Accessibility',
      'Product Framing',
    ],
    courses: [
      {
        courseSlug: 'user-research-usability-testing',
        required: true,
        rationale: 'Grounds design decisions in real user behaviour and structured evidence.',
      },
      {
        courseSlug: 'interface-design-systems',
        required: true,
        rationale: 'Builds systematic typography, colour contrast, and reusable UI component craft.',
      },
      {
        courseSlug: 'product-strategy-execution',
        required: true,
        rationale: 'Aligns interface solutions with scoped product outcomes and priorities.',
      },
      {
        courseSlug: 'structured-workplace-communication',
        required: false,
        rationale: 'Optional boost for presenting design rationale and writing concise specs.',
      },
    ],
    courseSlugs: [
      'user-research-usability-testing',
      'interface-design-systems',
      'product-strategy-execution',
      'structured-workplace-communication',
    ],
    estimatedDuration: '21.5 hours',
    accentLabel: 'Design Track',
    relatedPathSlugs: ['modern-web-engineering', 'early-career-readiness'],
    featured: true,
  },
  {
    slug: 'applied-data-business',
    title: 'Applied Data & Business Decision-Making',
    level: 'Intermediate',
    difficultyGroup: 'Intermediate',
    categorySlugs: ['data-analytics', 'business', 'finance'],
    description:
      'Combine analytical inquiry, data storytelling, financial literacy, and product thinking to make well-reasoned operational recommendations.',
    outcomes: [
      'Clean operational datasets and write dependable SQL queries for core business questions',
      'Design clear, honest charts and executive visual briefs',
      'Connect quantitative findings with cash-flow literacy and product prioritisation',
    ],
    skills: [
      'Spreadsheet & SQL Analysis',
      'Data Visualisation',
      'Cash-Flow Literacy',
      'Product Prioritisation',
    ],
    courses: [
      {
        courseSlug: 'applied-data-analytics-sql',
        required: true,
        rationale: 'Builds core spreadsheet modelling and SQL querying fluency.',
      },
      {
        courseSlug: 'data-visualisation-storytelling',
        required: true,
        rationale: 'Turns analytical tables into clear, accessible decision visualisations.',
      },
      {
        courseSlug: 'practical-financial-literacy',
        required: true,
        rationale: 'Connects metrics to budgets, margins, and financial trade-offs.',
      },
      {
        courseSlug: 'product-strategy-execution',
        required: false,
        rationale: 'Optional course for translating analytical findings into product roadmaps.',
      },
    ],
    courseSlugs: [
      'applied-data-analytics-sql',
      'data-visualisation-storytelling',
      'practical-financial-literacy',
      'product-strategy-execution',
    ],
    estimatedDuration: '24 hours',
    accentLabel: 'Strategy & Data Track',
    relatedPathSlugs: ['early-career-readiness', 'systems-architecture-scale'],
    featured: true,
  },
  {
    slug: 'early-career-readiness',
    title: 'Career Readiness & Professional Effectiveness',
    level: 'Beginner',
    difficultyGroup: 'Beginner',
    categorySlugs: ['personal-development', 'communication', 'business', 'finance'],
    description:
      'Build the foundational study systems, clear communication habits, project planning, and personal finance clarity that accelerate early careers.',
    outcomes: [
      'Maintain sustainable self-directed learning routines and proof-of-work portfolios',
      'Write clear decision memos, updates, and structured proposals',
      'Coordinate milestones calmly and manage personal cash flow responsibly',
    ],
    skills: [
      'Self-Directed Study',
      'Executive Writing',
      'Project Planning',
      'Personal Budgeting',
    ],
    courses: [
      {
        courseSlug: 'self-directed-learning-systems',
        required: true,
        rationale: 'Establishes study routines and tangible portfolio-building habits.',
      },
      {
        courseSlug: 'structured-workplace-communication',
        required: true,
        rationale: 'Develops sharp, reader-first written and spoken workplace communication.',
      },
      {
        courseSlug: 'operations-project-delivery',
        required: true,
        rationale: 'Teaches practical milestone breakdown and dependable team follow-through.',
      },
      {
        courseSlug: 'practical-financial-literacy',
        required: false,
        rationale: 'Optional foundation for managing independent income and project budgets.',
      },
    ],
    courseSlugs: [
      'self-directed-learning-systems',
      'structured-workplace-communication',
      'operations-project-delivery',
      'practical-financial-literacy',
    ],
    estimatedDuration: '17 hours',
    accentLabel: 'Career Track',
    relatedPathSlugs: ['digital-product-design', 'applied-data-business'],
    featured: false,
  },
  {
    slug: 'systems-architecture-scale',
    title: 'Technical Leadership & Scalable Systems',
    level: 'Advanced',
    difficultyGroup: 'Advanced',
    categorySlugs: ['technology', 'communication', 'finance'],
    description:
      'Advance from individual contributor skills to designing reliable backend APIs, facilitating cross-team decisions, and understanding financial forecasting.',
    outcomes: [
      'Architect versioned, secure, observable backend services ready for real traffic',
      'Facilitate high-signal technical alignment and give clear peer feedback',
      'Evaluate resource trade-offs using scenario-based financial models',
    ],
    skills: [
      'REST API Architecture',
      'System Reliability',
      'Stakeholder Facilitation',
      'Scenario Forecasting',
    ],
    courses: [
      {
        courseSlug: 'scalable-api-architecture',
        required: true,
        rationale: 'Deepens production API contract, security, and performance architecture skills.',
      },
      {
        courseSlug: 'persuasive-presentations-facilitation',
        required: true,
        rationale: 'Strengthens meeting facilitation, candid feedback, and cross-team alignment.',
      },
      {
        courseSlug: 'deep-focus-time-architecture',
        required: false,
        rationale: 'Optional system for balancing leadership meetings with deep technical work.',
      },
      {
        courseSlug: 'financial-modelling-forecasting',
        required: false,
        rationale: 'Optional advanced course for technical leads evaluating operating budgets.',
      },
    ],
    courseSlugs: [
      'scalable-api-architecture',
      'persuasive-presentations-facilitation',
      'deep-focus-time-architecture',
      'financial-modelling-forecasting',
    ],
    estimatedDuration: '27.5 hours',
    accentLabel: 'Advanced Track',
    relatedPathSlugs: ['modern-web-engineering', 'applied-data-business'],
    featured: false,
  },
];

/** Curated featured subset preserved for existing homepage grid layout */
export const LEARNING_PATHS: LearningPathItem[] = ALL_LEARNING_PATHS.filter(
  (path) => path.featured
);

export function getCourseBySlug(slug: string): CourseItem | undefined {
  return COURSES.find((c) => c.slug === slug);
}

export function getPathBySlug(slug: string): LearningPathItem | undefined {
  return ALL_LEARNING_PATHS.find((p) => p.slug === slug);
}

export function getCoursesByCategory(categorySlug: string): CourseItem[] {
  return COURSES.filter((c) => c.categorySlug === categorySlug);
}

export function getCategoryBySlug(slug: string): CategoryItem | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getRelatedCourses(course: CourseItem, limit = 3): CourseItem[] {
  const others = COURSES.filter((c) => c.slug !== course.slug);
  const scored = others.map((candidate) => {
    let score = 0;
    if (candidate.categorySlug === course.categorySlug) score += 4;
    if (candidate.level === course.level) score += 2;
    const sharedSkills = candidate.skills.filter((s) =>
      course.skills.some((cs) => cs.toLowerCase() === s.toLowerCase())
    ).length;
    score += sharedSkills * 3;
    return { candidate, score };
  });

  scored.sort(
    (a, b) =>
      b.score - a.score || b.candidate.popularityScore - a.candidate.popularityScore
  );
  return scored.slice(0, limit).map((entry) => entry.candidate);
}

export function getRelatedPaths(path: LearningPathItem): LearningPathItem[] {
  const explicit = path.relatedPathSlugs
    .map((slug) => getPathBySlug(slug))
    .filter((item): item is LearningPathItem => Boolean(item));
  if (explicit.length > 0) return explicit;
  return ALL_LEARNING_PATHS.filter((p) => p.slug !== path.slug).slice(0, 2);
}

export function getPathsContainingCourse(courseSlug: string): LearningPathItem[] {
  return ALL_LEARNING_PATHS.filter((p) =>
    p.courses.some((entry) => entry.courseSlug === courseSlug)
  );
}
