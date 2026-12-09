import { getCourseBySlug } from '../data/catalog';
import { getCourseCurriculum } from '../data/courseContent';
import type { CourseItem, LearningPathItem } from '../data/catalog';
import type {
  AchievementId,
  CourseEnrolment,
  LearningActivityEvent,
  LearningPathEnrolment,
} from '../types/account';

export function getCourseLessonIds(course: CourseItem): string[] {
  const ids: string[] = [];
  course.modules.forEach((mod, mIdx) => {
    mod.lessons.forEach((_, lIdx) => {
      ids.push(`${mIdx}:${lIdx}`);
    });
  });
  return ids;
}

/**
 * Calculates course progress strictly from REQUIRED learning activities & assessments:
 * Course progress = completed required items / total required items * 100.
 * Optional items never unfairly prevent course completion.
 */
export function getCourseProgressMetrics(
  course: CourseItem,
  enrolment?: CourseEnrolment
): {
  totalModules: number;
  completedModules: number;
  totalLessons: number;
  requiredLessons: number;
  completedRequiredLessons: number;
  completedLessons: number;
  remainingLessons: number;
  percentage: number;
  status: 'not_enrolled' | 'not_started' | 'in_progress' | 'completed';
} {
  const curriculum = getCourseCurriculum(course.slug);
  const totalModules = course.modules.length;
  const totalLessons = curriculum
    ? curriculum.allLessons.length
    : course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const requiredList = curriculum
    ? curriculum.requiredLessons
    : getCourseLessonIds(course).map((id) => ({ id }));
  const requiredCount = requiredList.length;

  if (!enrolment) {
    return {
      totalModules,
      completedModules: 0,
      totalLessons,
      requiredLessons: requiredCount,
      completedRequiredLessons: 0,
      completedLessons: 0,
      remainingLessons: requiredCount,
      percentage: 0,
      status: 'not_enrolled',
    };
  }

  if (enrolment.status === 'completed') {
    const completedSet = new Set(enrolment.completedLessonIds ?? []);
    const actualCompletedLessons =
      completedSet.size > 0
        ? Math.min(totalLessons, Math.max(requiredCount, completedSet.size))
        : requiredCount;
    return {
      totalModules,
      completedModules: totalModules,
      totalLessons,
      requiredLessons: requiredCount,
      completedRequiredLessons: requiredCount,
      completedLessons: actualCompletedLessons,
      remainingLessons: 0,
      percentage: 100,
      status: 'completed',
    };
  }

  const completedSet = new Set(enrolment.completedLessonIds ?? []);
  const completedLessons = Math.min(totalLessons, completedSet.size);
  const completedRequiredLessons = requiredList.filter((item) =>
    completedSet.has(item.id)
  ).length;

  let completedModules = 0;
  if (curriculum) {
    curriculum.modules.forEach((mod) => {
      const reqInMod = mod.lessons.filter((l) => l.required);
      const target = reqInMod.length > 0 ? reqInMod : mod.lessons;
      if (target.length > 0 && target.every((l) => completedSet.has(l.id))) {
        completedModules++;
      }
    });
  }

  const percentage =
    requiredCount > 0
      ? Math.round((completedRequiredLessons / requiredCount) * 100)
      : 0;
  const status =
    completedRequiredLessons >= requiredCount && requiredCount > 0
      ? 'completed'
      : completedLessons > 0
        ? 'in_progress'
        : 'not_started';

  return {
    totalModules,
    completedModules,
    totalLessons,
    requiredLessons: requiredCount,
    completedRequiredLessons,
    completedLessons,
    remainingLessons: Math.max(0, requiredCount - completedRequiredLessons),
    percentage,
    status,
  };
}

/**
 * Learning path progress is calculated strictly from REQUIRED courses completed
 * (never from merely opening or enrolling in courses).
 */
export function getPathProgressMetrics(
  path: LearningPathItem,
  courseEnrolments: CourseEnrolment[]
): {
  totalCourses: number;
  requiredCourses: number;
  optionalCourses: number;
  completedRequired: number;
  completedTotal: number;
  enrolledInPathCourses: number;
  percentage: number;
  isCompleted: boolean;
  nextRecommendedCourse: CourseItem | null;
} {
  const requiredEntries = path.courses.filter((c) => c.required);
  const optionalEntries = path.courses.filter((c) => !c.required);

  const enrolmentMap = new Map(courseEnrolments.map((e) => [e.courseSlug, e]));

  let completedRequired = 0;
  let completedTotal = 0;
  let enrolledInPathCourses = 0;
  let nextRecommendedCourse: CourseItem | null = null;

  for (const entry of path.courses) {
    const enrolment = enrolmentMap.get(entry.courseSlug);
    if (enrolment) enrolledInPathCourses++;
    if (enrolment?.status === 'completed') {
      completedTotal++;
      if (entry.required) completedRequired++;
    } else if (!nextRecommendedCourse && entry.required) {
      nextRecommendedCourse = getCourseBySlug(entry.courseSlug) ?? null;
    }
  }

  if (!nextRecommendedCourse) {
    for (const entry of optionalEntries) {
      const enrolment = enrolmentMap.get(entry.courseSlug);
      if (enrolment?.status !== 'completed') {
        nextRecommendedCourse = getCourseBySlug(entry.courseSlug) ?? null;
        break;
      }
    }
  }

  const requiredCount = requiredEntries.length;
  const percentage =
    requiredCount > 0 ? Math.round((completedRequired / requiredCount) * 100) : 0;

  return {
    totalCourses: path.courses.length,
    requiredCourses: requiredCount,
    optionalCourses: optionalEntries.length,
    completedRequired,
    completedTotal,
    enrolledInPathCourses,
    percentage,
    isCompleted: requiredCount > 0 && completedRequired >= requiredCount,
    nextRecommendedCourse,
  };
}

export function evaluateUnlockedAchievements(
  courseEnrolments: CourseEnrolment[],
  pathEnrolments: LearningPathEnrolment[],
  activities: LearningActivityEvent[],
  allPaths: LearningPathItem[]
): AchievementId[] {
  const unlocked: AchievementId[] = [];

  if (courseEnrolments.length >= 1) {
    unlocked.push('first-course-enrolled');
  }

  const totalCompletedLessons = courseEnrolments.reduce(
    (sum, e) => sum + (e.completedLessonIds?.length ?? 0),
    0
  );
  const completedCourses = courseEnrolments.filter((e) => e.status === 'completed');

  if (totalCompletedLessons >= 1 || completedCourses.length >= 1) {
    unlocked.push('first-lesson-completed');
  }

  if (completedCourses.length >= 1) {
    unlocked.push('first-course-completed');
  }

  if (completedCourses.length >= 5) {
    unlocked.push('five-courses-completed');
  }

  const hasCompletedJoinedPath = pathEnrolments.some((pe) => {
    const pathObj = allPaths.find((p) => p.slug === pe.pathSlug);
    if (!pathObj) return false;
    return getPathProgressMetrics(pathObj, courseEnrolments).isCompleted;
  });
  if (hasCompletedJoinedPath) {
    unlocked.push('first-path-completed');
  }

  const distinctDays = new Set(
    activities
      .filter(
        (a) =>
          a.type === 'lesson_completed' ||
          a.type === 'course_completed' ||
          a.type === 'course_enrolled'
      )
      .map((a) => a.timestamp.slice(0, 10))
  );
  if (distinctDays.size >= 3) {
    unlocked.push('learning-consistency');
  }

  return unlocked;
}

export function formatMinutesAsDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0 min';
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDisplayDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function buildCertificateReference(courseSlug: string, userId: string): string {
  const slugCode = courseSlug
    .split('-')
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 4);
  const userCode = userId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase();
  return `BEY-${new Date().getFullYear()}-${slugCode}-${userCode}`;
}
