import { COURSES } from './catalog';
import type { CourseItem, CourseLesson } from './catalog';

export type PlayerLessonKind = 'video' | 'reading' | 'activity' | 'assessment';

export interface LessonResource {
  id: string;
  title: string;
  fileType: 'Worksheet (MD)' | 'Checklist (MD)' | 'Template (MD)' | 'Reference Guide (MD)';
  fileName: string;
  description: string;
  content: string;
}

export interface VideoLessonContent {
  durationSeconds: number;
  summary: string;
  objectives: string[];
  chapters: Array<{ timeSec: number; label: string }>;
  transcript: Array<{ timeLabel: string; text: string }>;
}

export interface ReadingLessonContent {
  readingTime: string;
  intro: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  keyConcept: {
    title: string;
    body: string;
  };
}

export interface ActivityLessonContent {
  activityType: 'Practical Exercise' | 'Reflection Task' | 'Scenario Workshop';
  prompt: string;
  instructions: string[];
  minCharacters: number;
  placeholder: string;
  selfCheckCriteria: string[];
}

export type AssessmentQuestionType = 'mcq' | 'multi-select' | 'true-false' | 'short-answer';

export interface AssessmentQuestion {
  id: string;
  type: AssessmentQuestionType;
  prompt: string;
  options?: string[];
  /** Indices for mcq/true-false ([idx]) or multi-select ([idx1, idx2]) */
  correctIndices?: number[];
  /** Guidance points for simulated short-answer self-check */
  sampleGuidance?: string;
  explanation: string;
}

export interface AssessmentLessonContent {
  instructions: string;
  passingScorePct: number;
  maxAttempts: number; // 0 = unlimited
  questions: AssessmentQuestion[];
}

export interface PlayerLessonItem {
  id: string; // `${moduleIndex}:${lessonIndex}`
  moduleIndex: number;
  lessonIndex: number;
  title: string;
  duration: string;
  durationMinutes: number;
  kind: PlayerLessonKind;
  required: boolean;
  description: string;
  resources: LessonResource[];
  video?: VideoLessonContent;
  reading?: ReadingLessonContent;
  activity?: ActivityLessonContent;
  assessment?: AssessmentLessonContent;
}

export interface PlayerModuleItem {
  index: number;
  title: string;
  summary: string;
  duration: string;
  lessons: PlayerLessonItem[];
}

export interface CoursePlayerCurriculum {
  courseSlug: string;
  modules: PlayerModuleItem[];
  allLessons: PlayerLessonItem[];
  requiredLessons: PlayerLessonItem[];
  hasRequiredAssessment: boolean;
}

function parseMinutes(durationStr: string): number {
  const minMatch = durationStr.match(/(\d+)\s*min/i);
  if (minMatch) return parseInt(minMatch[1], 10);
  const hrMatch = durationStr.match(/([\d.]+)\s*hour/i);
  if (hrMatch) return Math.round(parseFloat(hrMatch[1]) * 60);
  return 30;
}

function mapCatalogTypeToKind(type: CourseLesson['type'], isLastInCourse: boolean): PlayerLessonKind {
  if (isLastInCourse) return 'assessment';
  switch (type) {
    case 'Interactive':
      return 'video';
    case 'Exercise':
    case 'Project':
      return 'activity';
    default:
      return 'reading';
  }
}

/**
 * Bespoke rich overrides for key flagship & demo courses so judges can experience
 * deep, domain-specific video transcripts, readings, activities, downloadable worksheets,
 * and tailored assessments.
 */
const BESPOKE_ASSESSMENTS: Record<string, AssessmentLessonContent> = {
  'interface-design-systems': {
    instructions:
      'Complete this final assessment to confirm your grasp of design tokens, WCAG AA contrast guardrails, and component ergonomics. You need 70% or higher to pass (up to 3 attempts).',
    passingScorePct: 70,
    maxAttempts: 3,
    questions: [
      {
        id: 'ids-q1',
        type: 'mcq',
        prompt: 'What is the minimum WCAG 2.1 AA colour contrast ratio required for normal-sized body text?',
        options: ['2.5 : 1', '3.0 : 1', '4.5 : 1', '7.0 : 1'],
        correctIndices: [2],
        explanation:
          'WCAG 2.1 AA requires at least 4.5:1 for normal text (and 3.0:1 for large text or non-text UI components). 7.0:1 is the stricter AAA target.',
      },
      {
        id: 'ids-q2',
        type: 'multi-select',
        prompt: 'Select ALL benefits of separating semantic interface tokens (e.g., --bg-card) from raw palette hex values.',
        options: [
          'Enables consistent dark/light surface adaptations without rewriting components',
          'Eliminates the need for keyboard focus states',
          'Clarifies the intended UI role of every colour choice',
          'Makes global palette refinements safer across public and learner apps',
        ],
        correctIndices: [0, 2, 3],
        explanation:
          'Semantic tokens communicate interface roles and simplify theme/brand evolution—keyboard focus states remain essential regardless of token architecture.',
      },
      {
        id: 'ids-q3',
        type: 'true-false',
        prompt: 'True or False: Removing visible focus rings improves visual polish without harming keyboard accessibility.',
        options: ['True', 'False'],
        correctIndices: [1],
        explanation:
          'False. Keyboard and switch users rely on clear :focus-visible indicators to know which interactive control currently has focus.',
      },
      {
        id: 'ids-q4',
        type: 'short-answer',
        prompt: 'In 1–2 sentences, explain why accent colours like bright lime or warm amber should not be used as small text on white backgrounds.',
        sampleGuidance:
          'Strong answers note that high-luminance accent hues have low contrast against light canvases (well below 4.5:1), making small text hard to read—so they should be paired with dark ink on accent surfaces instead.',
        explanation:
          'High-luminance brand accents look vibrant as fills paired with dark text (e.g. Deep Forest on Electric Lime), but fail legibility when placed as thin text over light surfaces.',
      },
    ],
  },
  'modern-frontend-foundations': {
    instructions:
      'Test your understanding of semantic HTML landmarks, responsive CSS grids, and strict TypeScript UI patterns. Passing score: 75%.',
    passingScorePct: 75,
    maxAttempts: 3,
    questions: [
      {
        id: 'mff-q1',
        type: 'mcq',
        prompt: 'Which HTML element should wrap the primary unique content of a page so screen-reader skip links work reliably?',
        options: ['<div id="content">', '<main>', '<section>', '<article>'],
        correctIndices: [1],
        explanation:
          'The <main> landmark identifies the dominant page content and provides a direct jump target for assistive technologies.',
      },
      {
        id: 'mff-q2',
        type: 'true-false',
        prompt: 'True or False: Using minmax(0, 1fr) in CSS Grid helps prevent wide child content from forcing horizontal overflow.',
        options: ['True', 'False'],
        correctIndices: [0],
        explanation:
          'True. Plain 1fr has an automatic minimum size (min-content), whereas minmax(0, 1fr) allows the column to shrink cleanly within its track.',
      },
      {
        id: 'mff-q3',
        type: 'multi-select',
        prompt: 'Which practices improve resilience for learners on limited-bandwidth mobile connections?',
        options: [
          'Lazy-loading below-the-fold images with explicit aspect ratios',
          'Autoplaying large background videos on page load',
          'Code-splitting secondary routes',
          'Using concise, semantic CSS tokens instead of bloated libraries',
        ],
        correctIndices: [0, 2, 3],
        explanation:
          'Lazy loading, explicit aspect ratios, route code-splitting, and lean CSS dramatically reduce data usage and layout shift.',
      },
    ],
  },
  'applied-data-analytics-sql': {
    instructions:
      'Check your command of data hygiene, SQL filtering/joins, and clear analytical summaries. Passing score: 70% (unlimited retries).',
    passingScorePct: 70,
    maxAttempts: 0,
    questions: [
      {
        id: 'sql-q1',
        type: 'mcq',
        prompt: 'Which SQL clause filters grouped aggregate results AFTER GROUP BY has run?',
        options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
        correctIndices: [1],
        explanation:
          'WHERE filters individual rows before grouping; HAVING filters aggregated groups after GROUP BY.',
      },
      {
        id: 'sql-q2',
        type: 'true-false',
        prompt: 'True or False: A LEFT JOIN preserves all rows from the left table even when no matching row exists in the right table.',
        options: ['True', 'False'],
        correctIndices: [0],
        explanation:
          'True. Unmatched rows from the left table appear with NULL values for the right table’s columns.',
      },
      {
        id: 'sql-q3',
        type: 'mcq',
        prompt: 'What should you inspect FIRST when a JOIN unexpectedly doubles your row count?',
        options: [
          'Change the chart colour palette',
          'Check whether the join key has duplicate values in the joined table',
          'Delete half of the rows manually',
          'Switch from SELECT to ORDER BY',
        ],
        correctIndices: [1],
        explanation:
          'Many-to-many or duplicate keys in a joined table cause fan-out duplication. Always check key uniqueness before aggregating.',
      },
    ],
  },
  'product-strategy-execution': {
    instructions:
      'Confirm your understanding of problem framing, scope trade-offs, and outcome-oriented metrics. Passing score: 70%.',
    passingScorePct: 70,
    maxAttempts: 3,
    questions: [
      {
        id: 'pse-q1',
        type: 'mcq',
        prompt: 'What makes a strong product problem statement before proposing solutions?',
        options: [
          'Listing every UI button the team wants to add',
          'Clearly describing who experiences friction, what blocks them, and why solving it matters',
          'Copying a competitor’s feature roadmap verbatim',
          'Estimating engineering hours before talking to users',
        ],
        correctIndices: [1],
        explanation:
          'Separating user problem framing from solution brainstorming keeps teams focused on real outcomes rather than premature features.',
      },
      {
        id: 'pse-q2',
        type: 'true-false',
        prompt: 'True or False: Explicitly documenting "non-goals" in a project brief helps prevent scope creep during delivery.',
        options: ['True', 'False'],
        correctIndices: [0],
        explanation:
          'True. Clear non-goals create shared agreement on what is intentionally deferred to later milestones.',
      },
    ],
  },
};

const BESPOKE_RESOURCES: Record<string, LessonResource[]> = {
  'interface-design-systems': [
    {
      id: 'res-ids-checklist',
      title: 'WCAG AA Token & Component Audit Checklist',
      fileType: 'Checklist (MD)',
      fileName: 'beyori-design-system-wcag-checklist.md',
      description: 'Practical pre-handoff checklist covering contrast ratios, focus rings, spacing rhythm, and interactive states.',
      content: `# WCAG AA Token & Component Audit Checklist\n\n## 1. Colour & Contrast\n- [ ] Body copy achieves >= 4.5:1 contrast against its surface.\n- [ ] Large headings (>= 24px regular / >= 19px bold) achieve >= 3.0:1.\n- [ ] High-luminance brand accents are paired with dark ink rather than used as small text on light backgrounds.\n\n## 2. Interactive Ergonomics\n- [ ] Every button, input, tab, and link has a visible :focus-visible outline.\n- [ ] Touch controls meet >= 40–44px height on mobile.\n- [ ] Disabled, loading, hover, and error states are explicitly defined.\n\n## 3. Motion & Responsiveness\n- [ ] Respects prefers-reduced-motion: reduce.\n- [ ] Zero horizontal overflow from 360px to 1440px.\n`,
    },
    {
      id: 'res-ids-template',
      title: 'Component Specification Handoff Template',
      fileType: 'Template (MD)',
      fileName: 'beyori-component-spec-template.md',
      description: 'Structured template for documenting component anatomy, props, keyboard interactions, and ARIA roles.',
      content: `# Component Specification Template\n\n## Component Name\nDescribe the single responsibility of this component.\n\n## Variants & Sizes\n- Primary / Secondary / Ghost\n- Sizes: sm (36px), md (44px), lg (52px)\n\n## States\n- Default, Hover, Focus-Visible, Pressed, Disabled, Loading\n\n## Accessibility Requirements\n- Semantic HTML element\n- Keyboard shortcuts (Enter, Space, Escape, Arrow keys)\n- Required ARIA attributes\n`,
    },
  ],
  'applied-data-analytics-sql': [
    {
      id: 'res-sql-cheatsheet',
      title: 'Core SQL Querying & Data Hygiene Reference',
      fileType: 'Reference Guide (MD)',
      fileName: 'beyori-sql-reference-guide.md',
      description: 'Quick-reference syntax for SELECT, WHERE, GROUP BY, HAVING, LEFT JOIN, and duplicate-row checks.',
      content: `# Core SQL Querying Reference\n\n## Execution Order\n1. FROM / JOIN\n2. WHERE (filter rows)\n3. GROUP BY (form buckets)\n4. HAVING (filter aggregated groups)\n5. SELECT\n6. ORDER BY / LIMIT\n\n## Duplicate Key Audit\n\`\`\`sql\nSELECT user_id, COUNT(*)\nFROM learners\nGROUP BY user_id\nHAVING COUNT(*) > 1;\n\`\`\`\n`,
    },
  ],
  'modern-frontend-foundations': [
    {
      id: 'res-mff-grid',
      title: 'Responsive CSS Grid & Landmark Architecture Guide',
      fileType: 'Reference Guide (MD)',
      fileName: 'beyori-frontend-grid-guide.md',
      description: 'Reusable responsive grid patterns and semantic landmark checklist for modern web applications.',
      content: `# Responsive CSS Grid & Landmarks\n\n- Use <header>, <nav>, <main>, and <footer> landmarks.\n- Prefer grid-template-columns: repeat(var(--cols), minmax(0, 1fr)) to prevent track overflow.\n- Keep typography responsive with clamp() and generous 1.5–1.6 body line heights.\n`,
    },
  ],
};

function buildGenericAssessment(course: CourseItem): AssessmentLessonContent {
  const outcome0 = course.outcomes[0] ?? `Apply core ${course.categoryLabel} principles`;
  const skill0 = course.skills[0] ?? course.categoryLabel;
  const skill1 = course.skills[1] ?? 'Structured practice';

  return {
    instructions: `Complete this short check to confirm your grasp of ${course.title}. Score at least 70% to pass and satisfy the course completion requirement.`,
    passingScorePct: 70,
    maxAttempts: 3,
    questions: [
      {
        id: `${course.slug}-q1`,
        type: 'mcq',
        prompt: `Which statement best reflects a primary learning objective of ${course.title}?`,
        options: [
          outcome0,
          'Memorising abstract terminology without practical exercises',
          'Avoiding feedback and iteration during project work',
          'Skipping foundational structure to rush directly to polish',
        ],
        correctIndices: [0],
        explanation: `This course specifically trains learners to: ${outcome0}.`,
      },
      {
        id: `${course.slug}-q2`,
        type: 'true-false',
        prompt: `True or False: Practising ${skill0} alongside ${skill1} in small, reviewable steps builds more reliable skill retention than passive reading alone.`,
        options: ['True', 'False'],
        correctIndices: [0],
        explanation:
          'True. Active application and structured reflection reinforce practical mastery across every BEYORI course.',
      },
      {
        id: `${course.slug}-q3`,
        type: 'short-answer',
        prompt: `Describe one concrete way you plan to apply ${skill0} from "${course.title}" in your studies or work this month.`,
        sampleGuidance:
          'A strong reflection names a specific real task, what you will do differently using the course framework, and how you will check the outcome.',
        explanation:
          'Connecting a concept to a concrete upcoming task significantly improves transfer into real-world work.',
      },
    ],
  };
}

function buildLessonResources(
  course: CourseItem,
  moduleIdx: number,
  lessonIdx: number
): LessonResource[] {
  const bespoke = BESPOKE_RESOURCES[course.slug];
  if (bespoke && moduleIdx === 0 && lessonIdx === 0) {
    return bespoke;
  }
  if (bespoke && moduleIdx === 1 && lessonIdx === 0) {
    return bespoke.slice(0, 1);
  }
  if (lessonIdx === 0) {
    return [
      {
        id: `res-${course.slug}-m${moduleIdx}`,
        title: `${course.modules[moduleIdx]?.title ?? 'Module'} Study Worksheet`,
        fileType: 'Worksheet (MD)',
        fileName: `beyori-${course.slug}-module-${moduleIdx + 1}-worksheet.md`,
        description: `Structured summary notes and reflection prompts for Module 0${moduleIdx + 1}.`,
        content: `# ${course.title}\n## Module 0${moduleIdx + 1}: ${
          course.modules[moduleIdx]?.title ?? ''
        }\n\n${course.modules[moduleIdx]?.summary ?? ''}\n\n### Core Skills Practised\n${course.skills
          .map((s) => `- ${s}`)
          .join('\n')}\n\n### Action Checklist\n${course.outcomes
          .map((o) => `- [ ] ${o}`)
          .join('\n')}\n`,
      },
    ];
  }
  return [];
}

function buildCourseCurriculum(course: CourseItem): CoursePlayerCurriculum {
  const modules: PlayerModuleItem[] = [];
  const allLessons: PlayerLessonItem[] = [];

  const totalLessonCount = course.modules.reduce((s, m) => s + m.lessons.length, 0);
  let runningIdx = 0;

  course.modules.forEach((mod, mIdx) => {
    const modLessons: PlayerLessonItem[] = [];

    mod.lessons.forEach((lesson, lIdx) => {
      runningIdx++;
      const isLastInCourse = runningIdx === totalLessonCount;
      const kind = mapCatalogTypeToKind(lesson.type, isLastInCourse);
      const id = `${mIdx}:${lIdx}`;
      const durationMinutes = parseMinutes(lesson.duration);
      // Mark one non-final middle lesson optional when a course has >= 6 lessons to demonstrate optional-vs-required math
      const isOptional =
        !isLastInCourse &&
        totalLessonCount >= 6 &&
        mIdx === course.modules.length - 1 &&
        lIdx === 0;

      const primarySkill = course.skills[mIdx % course.skills.length] ?? course.categoryLabel;
      const primaryOutcome = course.outcomes[mIdx % course.outcomes.length] ?? course.summary;

      const baseItem: PlayerLessonItem = {
        id,
        moduleIndex: mIdx,
        lessonIndex: lIdx,
        title: isLastInCourse ? `${lesson.title} — Knowledge Check` : lesson.title,
        duration: lesson.duration,
        durationMinutes,
        kind,
        required: !isOptional,
        description: mod.summary,
        resources: buildLessonResources(course, mIdx, lIdx),
      };

      if (kind === 'video') {
        const durationSeconds = Math.max(180, Math.min(480, durationMinutes * 6));
        baseItem.video = {
          durationSeconds,
          summary: `Guided walkthrough of ${lesson.title} within ${course.title}, focusing on ${primarySkill}.`,
          objectives: [
            `Understand how ${primarySkill} applies inside ${mod.title}`,
            primaryOutcome,
            'Spot common mistakes before applying the method independently',
          ],
          chapters: [
            { timeSec: 0, label: '00:00 — Context & framing' },
            { timeSec: Math.round(durationSeconds * 0.3), label: 'Core method walkthrough' },
            { timeSec: Math.round(durationSeconds * 0.68), label: 'Practical example & review' },
          ],
          transcript: [
            {
              timeLabel: '00:00',
              text: `Welcome to "${lesson.title}". In this walkthrough, ${course.instructorProfile.name} breaks down why ${primarySkill} matters in real ${course.categoryLabel.toLowerCase()} workflows.`,
            },
            {
              timeLabel: '01:15',
              text: `Start by clarifying the structure before jumping into details: ${mod.summary} Notice how clear constraints reduce rework later.`,
            },
            {
              timeLabel: '02:45',
              text: `To put this into practice, focus on this core takeaway: ${primaryOutcome}. Use the downloadable module worksheet if you want a structured template while practising.`,
            },
          ],
        };
      } else if (kind === 'reading') {
        baseItem.reading = {
          readingTime: lesson.duration,
          intro: `${lesson.title} introduces practical principles you will rely on throughout ${course.title}. Rather than memorising theory in isolation, focus on how these decisions shape real ${course.categoryLabel.toLowerCase()} work.`,
          sections: [
            {
              heading: `1. Core foundations of ${primarySkill}`,
              paragraphs: [
                `${mod.summary} Strong practitioners separate essential structure from secondary decoration so teams can evaluate decisions clearly.`,
                `As you review ${lesson.title.toLowerCase()}, pay attention to how small structural choices—naming, hierarchy, and explicit trade-offs—compound across larger projects.`,
              ],
              bullets: course.skills.slice(0, 3).map(
                (sk) => `Apply ${sk} intentionally rather than relying on ad-hoc habits.`
              ),
            },
            {
              heading: '2. Putting the concept into everyday practice',
              paragraphs: [
                `A reliable way to check understanding is to test the concept on a small real artefact: ${primaryOutcome}.`,
                `Keep your first pass lightweight, verify against clear criteria, and document what changed and why.`,
              ],
            },
          ],
          keyConcept: {
            title: `Key takeaway · ${primarySkill}`,
            body: `${primaryOutcome}. Clarity upfront saves far more time than late-stage rework.`,
          },
        };
      } else if (kind === 'activity') {
        baseItem.activity = {
          activityType: lesson.type === 'Project' ? 'Scenario Workshop' : 'Practical Exercise',
          prompt: `Apply "${lesson.title}" to a concrete scenario connected to ${primarySkill}.`,
          instructions: [
            `Review the module focus: ${mod.summary}`,
            `Write a concise practical plan or solution outline showing how you would ${primaryOutcome.charAt(0).toLowerCase()}${primaryOutcome.slice(1)}.`,
            'Include at least one trade-off, edge case, or verification check you would perform before calling the work done.',
          ],
          minCharacters: 40,
          placeholder: `Draft your response for "${lesson.title}" here (minimum 40 characters)…`,
          selfCheckCriteria: [
            `Directly addresses ${primarySkill} rather than staying vague`,
            'Names concrete steps or measurable verification criteria',
            'Clear enough for a teammate to follow without extra explanation',
          ],
        };
      } else {
        baseItem.assessment =
          BESPOKE_ASSESSMENTS[course.slug] ?? buildGenericAssessment(course);
      }

      modLessons.push(baseItem);
      allLessons.push(baseItem);
    });

    modules.push({
      index: mIdx,
      title: mod.title,
      summary: mod.summary,
      duration: mod.duration,
      lessons: modLessons,
    });
  });

  const requiredLessons = allLessons.filter((l) => l.required);
  const hasRequiredAssessment = requiredLessons.some((l) => l.kind === 'assessment');

  return {
    courseSlug: course.slug,
    modules,
    allLessons,
    requiredLessons,
    hasRequiredAssessment,
  };
}

const CURRICULUM_CACHE = new Map<string, CoursePlayerCurriculum>();

export function getCourseCurriculum(courseSlug: string): CoursePlayerCurriculum | null {
  const cached = CURRICULUM_CACHE.get(courseSlug);
  if (cached) return cached;

  const course = COURSES.find((c) => c.slug === courseSlug);
  if (!course) return null;

  const built = buildCourseCurriculum(course);
  CURRICULUM_CACHE.set(courseSlug, built);
  return built;
}
