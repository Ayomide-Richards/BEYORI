export type LearnerRole =
  | 'student'
  | 'young-person'
  | 'working-professional'
  | 'other';

export type LearningGoal =
  | 'prepare-career'
  | 'advance-career'
  | 'develop-skills'
  | 'academic-journey'
  | 'personal-interests'
  | 'build-confidence';

export type ExperienceLevel = 'beginner' | 'some-experience' | 'experienced';

export type AvatarTone = 'forest' | 'sage' | 'tangerine' | 'info';

export interface UserAccount {
  id: string;
  email: string;
  /** Random hex salt combined with password prior to SHA-256 hashing (no raw passwords stored) */
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  isDemoAccount?: boolean;
}

export interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  bio?: string;
  avatarTone?: AvatarTone;
  updatedAt: string;
}

export interface OnboardingPreferences {
  role?: LearnerRole;
  interests: string[];
  goals: LearningGoal[];
  experienceLevel?: ExperienceLevel;
  currentStep: number;
  completed: boolean;
  skipped: boolean;
  completedAt?: string;
}

export interface NotificationPreferences {
  enrolments: boolean;
  milestones: boolean;
  reminders: boolean;
  platformUpdates: boolean;
}

export interface ActivitySubmissionRecord {
  response: string;
  submittedAt: string;
}

export interface AssessmentAttemptRecord {
  attemptNumber: number;
  scorePct: number;
  passed: boolean;
  submittedAt: string;
  answers: Record<string, number[] | string>;
}

export interface LessonNote {
  id: string;
  courseSlug: string;
  lessonId: string;
  content: string;
  updatedAt: string;
}

export interface LessonBookmark {
  courseSlug: string;
  lessonId: string;
  lessonTitle: string;
  courseTitle: string;
  createdAt: string;
}

export interface CourseEnrolment {
  courseSlug: string;
  enrolledAt: string;
  lastAccessedAt?: string;
  lastLessonId?: string;
  status: 'not_started' | 'in_progress' | 'completed';
  completedLessonIds: string[];
  activitySubmissions?: Record<string, ActivitySubmissionRecord>;
  assessmentAttempts?: Record<string, AssessmentAttemptRecord[]>;
  trackedMinutes: number;
  completedAt?: string;
}

export interface LearningPathEnrolment {
  pathSlug: string;
  enrolledAt: string;
}

export interface CertificateRecord {
  id: string;
  referenceCode: string;
  courseSlug: string;
  courseTitle: string;
  learnerName: string;
  issuedAt: string;
}

export type AchievementId =
  | 'first-course-enrolled'
  | 'first-lesson-completed'
  | 'first-course-completed'
  | 'first-path-completed'
  | 'five-courses-completed'
  | 'learning-consistency';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  criteriaLabel: string;
}

export interface AchievementUnlock {
  id: AchievementId;
  unlockedAt: string;
}

export interface NotificationItem {
  id: string;
  type: 'enrolment' | 'milestone' | 'reminder' | 'update';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  destination?: string;
}

export interface LearningActivityEvent {
  id: string;
  type:
    | 'course_enrolled'
    | 'lesson_completed'
    | 'course_completed'
    | 'path_enrolled'
    | 'certificate_earned'
    | 'achievement_unlocked';
  title: string;
  detail: string;
  timestamp: string;
  minutes?: number;
  destination?: string;
}

export interface PendingEnrolmentIntent {
  type: 'course' | 'path';
  slug: string;
  returnTo: string;
}

export interface AuthSession {
  userId: string;
  rememberMe: boolean;
  signedInAt: string;
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  enrolments: true,
  milestones: true,
  reminders: true,
  platformUpdates: true,
};

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: 'first-course-enrolled',
    title: 'First Course Enrolled',
    description: 'Joined your first free BEYORI course to start building practical skills.',
    criteriaLabel: 'Enrol in 1 course',
  },
  {
    id: 'first-lesson-completed',
    title: 'First Lesson Completed',
    description: 'Completed your first lesson and began tracking measurable learning progress.',
    criteriaLabel: 'Complete 1 lesson',
  },
  {
    id: 'first-course-completed',
    title: 'First Course Completed',
    description: 'Finished every module in a course from start to finish.',
    criteriaLabel: 'Complete 1 course',
  },
  {
    id: 'first-path-completed',
    title: 'First Learning Path Completed',
    description: 'Completed all required courses within a joined guided learning path.',
    criteriaLabel: 'Complete all required courses in 1 joined path',
  },
  {
    id: 'five-courses-completed',
    title: 'Five Courses Completed',
    description: 'Built broad capability by finishing five distinct courses across BEYORI.',
    criteriaLabel: 'Complete 5 courses',
  },
  {
    id: 'learning-consistency',
    title: 'Learning Consistency Milestone',
    description: 'Recorded active learning across at least three separate days.',
    criteriaLabel: 'Learn on 3 distinct days',
  },
];

export const LEARNER_ROLE_OPTIONS: Array<{
  value: LearnerRole;
  label: string;
  description: string;
}> = [
  {
    value: 'student',
    label: 'Student',
    description: 'Currently studying at university, college, or technical school.',
  },
  {
    value: 'young-person',
    label: 'Young person',
    description: 'Exploring pathways, building early capabilities, or preparing for next steps.',
  },
  {
    value: 'working-professional',
    label: 'Working professional',
    description: 'Growing practical skills alongside work or transitioning into a new role.',
  },
  {
    value: 'other',
    label: 'Other',
    description: 'Independent learner exploring new skills on your own terms.',
  },
];

export const LEARNING_GOAL_OPTIONS: Array<{
  value: LearningGoal;
  label: string;
}> = [
  { value: 'prepare-career', label: 'Prepare for a career' },
  { value: 'advance-career', label: 'Advance in my current career' },
  { value: 'develop-skills', label: 'Develop new skills' },
  { value: 'academic-journey', label: 'Support my academic journey' },
  { value: 'personal-interests', label: 'Explore personal interests' },
  { value: 'build-confidence', label: 'Build confidence and grow' },
];

export const EXPERIENCE_LEVEL_OPTIONS: Array<{
  value: ExperienceLevel;
  label: string;
  subtitle: string;
}> = [
  {
    value: 'beginner',
    label: 'Beginner',
    subtitle: "I'm just getting started.",
  },
  {
    value: 'some-experience',
    label: 'Some experience',
    subtitle: 'I know the basics.',
  },
  {
    value: 'experienced',
    label: 'Experienced',
    subtitle: "I'm looking to deepen my skills.",
  },
];
