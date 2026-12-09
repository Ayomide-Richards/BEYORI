import {
  ALL_LEARNING_PATHS,
  COURSES,
  getCourseBySlug,
  getPathBySlug,
} from '../data/catalog';
import type { CourseItem, LearningPathItem } from '../data/catalog';
import type {
  CertificateRecord,
  CourseEnrolment,
  LearningPathEnrolment,
  OnboardingPreferences,
} from '../types/account';
import { getCourseProgressMetrics, getPathProgressMetrics } from './learningMetrics';
import { getPersonalizedRecommendations } from './recommendations';

export interface CompanionContextData {
  learnerFirstName: string;
  onboarding: OnboardingPreferences;
  courseEnrolments: CourseEnrolment[];
  pathEnrolments: LearningPathEnrolment[];
  certificates: CertificateRecord[];
}

export interface CompanionResponse {
  text: string;
  /** Used strictly for explanatory facts or progress summaries—never to duplicate course cards */
  bullets?: string[];
  coursesHeading?: string;
  recommendedCourses?: CourseItem[];
  pathsHeading?: string;
  recommendedPaths?: LearningPathItem[];
  quickLinks?: Array<{ label: string; to: string }>;
  followUpPrompts?: string[];
}

export const COMPANION_SUGGESTED_PROMPTS: Array<{
  category: 'Discover' | 'Understand' | 'Progress';
  prompt: string;
}> = [
  {
    category: 'Discover',
    prompt: 'What courses can help me get started in data analytics?',
  },
  {
    category: 'Discover',
    prompt: 'I want to learn product design. Where should I begin?',
  },
  {
    category: 'Discover',
    prompt: 'Recommend a learning path for someone interested in entrepreneurship.',
  },
  {
    category: 'Understand',
    prompt: 'How do learning paths and individual course enrolments work on BEYORI?',
  },
  {
    category: 'Understand',
    prompt: 'How do I earn a completion certificate?',
  },
  {
    category: 'Progress',
    prompt: 'Summarise my current courses, learning paths, and certificates.',
  },
];

function dedupeCourses(list: CourseItem[]): CourseItem[] {
  const seen = new Set<string>();
  return list.filter((course) => {
    if (seen.has(course.slug)) return false;
    seen.add(course.slug);
    return true;
  });
}

function dedupePaths(list: LearningPathItem[]): LearningPathItem[] {
  const seen = new Set<string>();
  return list.filter((path) => {
    if (seen.has(path.slug)) return false;
    seen.add(path.slug);
    return true;
  });
}

const LEVEL_RANK: Record<string, number> = {
  Beginner: 0,
  Intermediate: 1,
  Advanced: 2,
};

interface TopicConfig {
  pattern: RegExp;
  categories: string[];
  primaryCategorySlug: string;
  browseLabel: string;
  topicLabel: string;
  intro: string;
  beginnerIntro: string;
  followUpPrompt: string;
}

const TOPIC_CONFIGS: TopicConfig[] = [
  {
    pattern:
      /\b(design[a-z]*|ui|ux|product design|wireframe[a-z]*|usability|design system[a-z]*|accessibility|tokens)\b/,
    categories: ['design'],
    primaryCategorySlug: 'design',
    browseLabel: 'Browse more Design courses',
    topicLabel: 'Design',
    intro:
      'Great choice! Product design combines user research, visual hierarchy, and practical problem-solving. Here are courses and a guided learning path in BEYORI to help you get started.',
    beginnerIntro:
      'Here are beginner-friendly design courses in BEYORI to help you build strong fundamentals in user research and interface clarity.',
    followUpPrompt: 'Show beginner-friendly Design recommendations',
  },
  {
    pattern: /\b(data|analyt[a-z]*|sql|spreadsheet[a-z]*|chart[a-z]*|visuali[sz][a-z]*)\b/,
    categories: ['data-analytics'],
    primaryCategorySlug: 'data-analytics',
    browseLabel: 'Browse more Data & Analytics courses',
    topicLabel: 'Data & Analytics',
    intro:
      'Data analytics is a practical way to turn raw numbers into clear decisions. Start with foundational spreadsheet and SQL analysis, then build towards visual storytelling with these options.',
    beginnerIntro:
      'Here is the best beginner-friendly starting point in Data & Analytics, along with a structured path you can grow into.',
    followUpPrompt: 'Show beginner-friendly Data & Analytics recommendations',
  },
  {
    pattern:
      /\b(entrepreneur[a-z]*|business[a-z]*|startup[a-z]*|product strategy|product thinking|strategy|management|operations)\b/,
    categories: ['business', 'finance'],
    primaryCategorySlug: 'business',
    browseLabel: 'Browse more Business courses',
    topicLabel: 'Business & Entrepreneurship',
    intro:
      'Building entrepreneurial skills works best when you pair product thinking and project execution with sound financial fundamentals. Here are curated courses and guided learning paths to consider.',
    beginnerIntro:
      'Here are beginner-friendly courses in operations and financial literacy to help you build practical entrepreneurial foundations.',
    followUpPrompt: 'Show beginner-friendly Business recommendations',
  },
  {
    pattern:
      /\b(tech[a-z]*|coding|software|frontend|web|api[s]?|git|engineer[a-z]*|developer[a-z]*|typescript)\b/,
    categories: ['technology'],
    primaryCategorySlug: 'technology',
    browseLabel: 'Browse more Technology courses',
    topicLabel: 'Technology',
    intro:
      'Whether you are writing your first accessible interfaces or strengthening your engineering workflow, these BEYORI courses and guided paths provide a structured progression.',
    beginnerIntro:
      'Here is a beginner-friendly technology course and guided learning path to help you start building on the web.',
    followUpPrompt: 'Show beginner-friendly Technology recommendations',
  },
  {
    pattern: /\b(financ[a-z]*|budget[a-z]*|money|cash|model[a-z]*|accounting)\b/,
    categories: ['finance'],
    primaryCategorySlug: 'finance',
    browseLabel: 'Browse more Finance courses',
    topicLabel: 'Finance',
    intro:
      'Financial clarity supports both personal decisions and business leadership. Here are the finance courses and related learning paths currently available on BEYORI.',
    beginnerIntro:
      'Here is our beginner-friendly finance course focused on practical cash-flow and budgeting fundamentals.',
    followUpPrompt: 'Show beginner-friendly Finance recommendations',
  },
  {
    pattern: /\b(communicat[a-z]*|writing|present[a-z]*|memo[s]?|meeting[s]?|feedback|speak[a-z]*)\b/,
    categories: ['communication'],
    primaryCategorySlug: 'communication',
    browseLabel: 'Browse more Communication courses',
    topicLabel: 'Communication',
    intro:
      'Clear writing and confident facilitation multiply the impact of every other skill. Here are BEYORI courses and learning paths designed to sharpen your workplace communication.',
    beginnerIntro:
      'Here is a beginner-friendly course on structured writing and workplace communication to help you get started.',
    followUpPrompt: 'Show beginner-friendly Communication recommendations',
  },
  {
    pattern:
      /\b(career[s]?|focus|productivity|study|portfolio|personal development|habit[s]?|time management)\b/,
    categories: ['personal-development'],
    primaryCategorySlug: 'personal-development',
    browseLabel: 'Browse more Personal Development courses',
    topicLabel: 'Personal Development',
    intro:
      'Strong personal learning systems and deep focus habits help you make steady progress across any discipline. Explore these courses and guided paths to get started.',
    beginnerIntro:
      'Here is a beginner-friendly course and learning path built for early-career readiness and sustainable study habits.',
    followUpPrompt: 'Show beginner-friendly Personal Development recommendations',
  },
];

const KEYWORD_STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'into',
  'about',
  'what',
  'where',
  'which',
  'when',
  'how',
  'can',
  'you',
  'help',
  'want',
  'learn',
  'learning',
  'course',
  'courses',
  'path',
  'paths',
  'recommend',
  'recommendation',
  'recommendations',
  'someone',
  'interested',
  'start',
  'started',
  'begin',
  'show',
  'some',
  'more',
  'good',
  'best',
]);

export function generateCompanionReply(
  rawPrompt: string,
  ctx: CompanionContextData
): CompanionResponse {
  const q = rawPrompt.trim().toLowerCase();

  // 1. Account-specific PROGRESS queries
  if (
    /\b(my progress|my courses|my learning|my path|my certificates|summarise|summarize|how am i doing|enrolled|completed|status)\b/.test(
      q
    )
  ) {
    const enrolled = ctx.courseEnrolments;
    const completed = enrolled.filter((e) => e.status === 'completed');
    const inProgress = enrolled.filter((e) => e.status === 'in_progress');
    const notStarted = enrolled.filter((e) => e.status === 'not_started');

    if (enrolled.length === 0 && ctx.pathEnrolments.length === 0) {
      const recs = getPersonalizedRecommendations(ctx.onboarding);
      return {
        text: `Hi ${ctx.learnerFirstName} — you haven't enrolled in any courses or learning paths yet, so your learning progress is ready for a fresh start. Here are personalised recommendations based on your profile:`,
        recommendedCourses: dedupeCourses(recs.courses.slice(0, 2).map((r) => r.course)),
        recommendedPaths: dedupePaths(recs.paths.slice(0, 1).map((r) => r.path)),
        quickLinks: [
          { label: 'Explore Discover', to: '/app/discover' },
          { label: 'View all learning paths', to: '/app/paths' },
        ],
        followUpPrompts: ['Show beginner-friendly recommendations'],
      };
    }

    const bullets: string[] = [
      `Courses enrolled: ${enrolled.length} (${inProgress.length} in progress, ${notStarted.length} not started, ${completed.length} completed).`,
      `Learning paths joined: ${ctx.pathEnrolments.length}.`,
      `Certificates earned: ${ctx.certificates.length}.`,
    ];

    for (const pe of ctx.pathEnrolments) {
      const pathObj = getPathBySlug(pe.pathSlug);
      if (pathObj) {
        const metrics = getPathProgressMetrics(pathObj, enrolled);
        bullets.push(
          `Path "${pathObj.title}": ${metrics.completedRequired} of ${metrics.requiredCourses} required courses completed (${metrics.percentage}%).`
        );
      }
    }

    const activeCourse = inProgress[0] ?? notStarted[0];
    const activeCourseObj = activeCourse ? getCourseBySlug(activeCourse.courseSlug) : undefined;
    const activeMetrics =
      activeCourseObj && activeCourse
        ? getCourseProgressMetrics(activeCourseObj, activeCourse)
        : null;

    return {
      text:
        activeCourseObj && activeMetrics
          ? `Here is a live summary of your BEYORI progress, ${ctx.learnerFirstName}. Your most relevant next step is continuing "${activeCourseObj.title}" (${activeMetrics.percentage}% complete).`
          : `Here is your current BEYORI learning summary, ${ctx.learnerFirstName}:`,
      bullets,
      coursesHeading: activeCourseObj ? 'Continue where you left off' : undefined,
      recommendedCourses: activeCourseObj ? [activeCourseObj] : undefined,
      quickLinks: [
        { label: 'Open My Progress', to: '/app/progress' },
        { label: 'View My Learning', to: '/app/learning' },
        { label: 'Achievements & Certificates', to: '/app/achievements' },
      ],
      followUpPrompts: ['How do I earn a completion certificate?'],
    };
  }

  // 2. Platform UNDERSTAND queries
  if (/\b(certificate|certificates|diploma|badge)\b/.test(q)) {
    const eligible = dedupeCourses(COURSES.filter((c) => c.certificateAvailable).slice(0, 2));
    return {
      text: 'BEYORI issues branded completion certificates automatically once you finish every required learning activity in a certificate-eligible course.',
      bullets: [
        'Check "Offered on completion" under Course details on any course page.',
        `You currently have ${ctx.certificates.length} earned certificate${ctx.certificates.length === 1 ? '' : 's'} in Achievements & Certificates.`,
        'Earned certificates include a unique reference code and can be viewed or downloaded anytime.',
      ],
      coursesHeading: 'Certificate-eligible courses to explore',
      recommendedCourses: eligible,
      quickLinks: [
        { label: 'Achievements & Certificates', to: '/app/achievements' },
        { label: 'Discover Courses', to: '/app/discover' },
      ],
      followUpPrompts: ['Summarise my current courses, learning paths, and certificates.'],
    };
  }

  if (/\b(how.*work|path.*enrol|enrol.*path|rule|difference|separate|automatically)\b/.test(q)) {
    return {
      text: 'BEYORI keeps learning path enrolment and individual course enrolment separate so you stay in full control of your pace and study list.',
      bullets: [
        'Joining a learning path adds that structured sequence to My Learning Paths without automatically enrolling you in every course inside it.',
        'You choose when to enrol in each individual course, whether required or optional.',
        'Learning path completion progress is measured strictly by the required courses you finish.',
        'Every course and learning path on BEYORI is completely free and self-paced.',
      ],
      quickLinks: [
        { label: 'View all learning paths', to: '/app/paths' },
        { label: 'Open My Progress', to: '/app/progress' },
      ],
      followUpPrompts: [
        'How do I earn a completion certificate?',
        'Show beginner-friendly recommendations',
      ],
    };
  }

  // 3. DISCOVER queries — match against catalogue categories, skills, titles & paths
  const wantsBeginnerOnly = /\b(beginner|beginner-friendly|starting out|just starting|new to)\b/.test(
    q
  );
  const matchedTopic = TOPIC_CONFIGS.find((config) => config.pattern.test(q));

  if (matchedTopic) {
    const topicCourses = COURSES.filter((c) =>
      matchedTopic.categories.includes(c.categorySlug)
    ).sort((a, b) => (LEVEL_RANK[a.level] ?? 9) - (LEVEL_RANK[b.level] ?? 9));

    const selectedCourses = dedupeCourses(
      (wantsBeginnerOnly
        ? topicCourses.filter((c) => c.level === 'Beginner')
        : topicCourses
      ).slice(0, 3)
    );

    // Fallback to all topic courses if no strict beginner course exists in the matched category
    const finalCourses = selectedCourses.length > 0 ? selectedCourses : dedupeCourses(topicCourses.slice(0, 3));

    const matchedPaths = dedupePaths(
      ALL_LEARNING_PATHS.filter((p) =>
        p.categorySlugs.some((slug) => matchedTopic.categories.includes(slug))
      )
        .sort((a, b) => {
          const primaryA = matchedTopic.categories.includes(a.categorySlugs[0]) ? 0 : 1;
          const primaryB = matchedTopic.categories.includes(b.categorySlugs[0]) ? 0 : 1;
          if (primaryA !== primaryB) return primaryA - primaryB;
          const overlapA = a.categorySlugs.filter((s) =>
            matchedTopic.categories.includes(s)
          ).length;
          const overlapB = b.categorySlugs.filter((s) =>
            matchedTopic.categories.includes(s)
          ).length;
          if (overlapA !== overlapB) return overlapB - overlapA;
          return (LEVEL_RANK[a.difficultyGroup] ?? 9) - (LEVEL_RANK[b.difficultyGroup] ?? 9);
        })
        .slice(0, 2)
    );

    const hasBeginnerFilterOption =
      !wantsBeginnerOnly && topicCourses.some((c) => c.level === 'Beginner');

    return {
      text: wantsBeginnerOnly ? matchedTopic.beginnerIntro : matchedTopic.intro,
      coursesHeading: wantsBeginnerOnly
        ? `Beginner-friendly ${matchedTopic.topicLabel} courses`
        : 'Recommended courses',
      recommendedCourses: finalCourses,
      pathsHeading: 'Suggested learning paths',
      recommendedPaths: matchedPaths,
      quickLinks: [
        {
          label: matchedTopic.browseLabel,
          to: `/app/discover?category=${matchedTopic.primaryCategorySlug}`,
        },
        { label: 'View all learning paths', to: '/app/paths' },
      ],
      followUpPrompts: hasBeginnerFilterOption
        ? [matchedTopic.followUpPrompt]
        : ['How do learning paths and individual course enrolments work on BEYORI?'],
    };
  }

  // 4. General beginner-friendly recommendations (no specific topic mentioned)
  if (wantsBeginnerOnly) {
    const beginnerCourses = dedupeCourses(
      COURSES.filter((c) => c.level === 'Beginner')
        .sort((a, b) => b.popularityScore - a.popularityScore)
        .slice(0, 3)
    );
    const beginnerPaths = dedupePaths(
      ALL_LEARNING_PATHS.filter((p) => p.difficultyGroup === 'Beginner').slice(0, 2)
    );

    return {
      text: 'Starting with beginner-level courses is a great way to build confidence and momentum. Here are approachable courses and learning paths across BEYORI.',
      coursesHeading: 'Recommended beginner courses',
      recommendedCourses: beginnerCourses,
      pathsHeading: 'Suggested beginner learning paths',
      recommendedPaths: beginnerPaths,
      quickLinks: [
        { label: 'Explore all courses', to: '/app/discover' },
        { label: 'View all learning paths', to: '/app/paths' },
      ],
      followUpPrompts: ['How do learning paths and individual course enrolments work on BEYORI?'],
    };
  }

  // 5. Keyword match across course titles, summaries, skills & instructors
  const words = q
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !KEYWORD_STOP_WORDS.has(w));
  const keywordCourses =
    words.length > 0
      ? dedupeCourses(
          COURSES.filter((c) => {
            const blob = `${c.title} ${c.summary} ${c.skills.join(' ')} ${c.instructor}`.toLowerCase();
            return words.some((w) => blob.includes(w));
          }).slice(0, 3)
        )
      : [];

  if (keywordCourses.length > 0) {
    const relatedCategorySlugs = new Set(keywordCourses.map((c) => c.categorySlug));
    const relatedPaths = dedupePaths(
      ALL_LEARNING_PATHS.filter((p) =>
        p.categorySlugs.some((slug) => relatedCategorySlugs.has(slug))
      ).slice(0, 1)
    );

    return {
      text: 'Here are the courses in the BEYORI catalogue that best match what you asked about:',
      coursesHeading: 'Recommended courses',
      recommendedCourses: keywordCourses,
      pathsHeading: relatedPaths.length > 0 ? 'Suggested learning paths' : undefined,
      recommendedPaths: relatedPaths.length > 0 ? relatedPaths : undefined,
      quickLinks: [
        { label: 'Explore all courses', to: '/app/discover' },
        { label: 'View all learning paths', to: '/app/paths' },
      ],
      followUpPrompts: ['Show beginner-friendly recommendations'],
    };
  }

  // 6. Fallback: personalised recommendations grounded in onboarding preferences
  const personalized = getPersonalizedRecommendations(ctx.onboarding);
  return {
    text: 'I can help you discover courses, explore guided learning paths, explain how BEYORI works, or review your current progress. Based on your profile, here are good places to start:',
    coursesHeading: 'Recommended courses',
    recommendedCourses: dedupeCourses(personalized.courses.slice(0, 2).map((r) => r.course)),
    pathsHeading: 'Suggested learning paths',
    recommendedPaths: dedupePaths(personalized.paths.slice(0, 1).map((r) => r.path)),
    quickLinks: [
      { label: 'Explore all courses', to: '/app/discover' },
      { label: 'View all learning paths', to: '/app/paths' },
    ],
    followUpPrompts: [
      'Show beginner-friendly recommendations',
      'Summarise my current courses, learning paths, and certificates.',
    ],
  };
}
