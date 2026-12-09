import {
  ALL_LEARNING_PATHS,
  COURSES,
  getCategoryBySlug,
} from '../data/catalog';
import type { CourseItem, DifficultyLevel, LearningPathItem } from '../data/catalog';
import type { ExperienceLevel, LearningGoal, OnboardingPreferences } from '../types/account';

export interface RecommendedCourse {
  course: CourseItem;
  reason: string;
}

export interface RecommendedPath {
  path: LearningPathItem;
  reason: string;
}

const EXPERIENCE_LEVEL_MAP: Record<ExperienceLevel, DifficultyLevel[]> = {
  beginner: ['Beginner'],
  'some-experience': ['Beginner', 'Intermediate'],
  experienced: ['Intermediate', 'Advanced'],
};

const GOAL_CATEGORY_AFFINITY: Record<LearningGoal, string[]> = {
  'prepare-career': ['technology', 'design', 'personal-development', 'communication'],
  'advance-career': ['business', 'data-analytics', 'technology', 'communication'],
  'develop-skills': ['technology', 'design', 'data-analytics'],
  'academic-journey': ['data-analytics', 'communication', 'personal-development', 'finance'],
  'personal-interests': ['design', 'finance', 'personal-development'],
  'build-confidence': ['communication', 'personal-development', 'business'],
};

export function getPersonalizedRecommendations(
  prefs: OnboardingPreferences
): {
  courses: RecommendedCourse[];
  paths: RecommendedPath[];
} {
  const interests = prefs.interests ?? [];
  const goals = prefs.goals ?? [];
  const experience = prefs.experienceLevel;
  const preferredLevels = experience ? EXPERIENCE_LEVEL_MAP[experience] : [];

  const goalBoostCategories = new Set<string>();
  for (const goal of goals) {
    for (const cat of GOAL_CATEGORY_AFFINITY[goal] ?? []) {
      goalBoostCategories.add(cat);
    }
  }

  // Score courses deterministically
  const scoredCourses = COURSES.map((course) => {
    let score = course.popularityScore * 0.1;
    const reasons: string[] = [];

    if (interests.includes(course.categorySlug)) {
      score += 50;
      reasons.push(`matches your interest in ${course.categoryLabel}`);
    }

    if (preferredLevels.includes(course.level)) {
      score += 24;
      if (experience === 'beginner') {
        reasons.push('designed as an accessible Beginner starting point');
      } else if (experience === 'experienced') {
        reasons.push(`offers ${course.level} depth for experienced learners`);
      } else {
        reasons.push(`fits your ${course.level.toLowerCase()} skill stage`);
      }
    }

    if (goalBoostCategories.has(course.categorySlug)) {
      score += 14;
      if (reasons.length === 0) {
        reasons.push('supports the learning goals you selected');
      }
    }

    if (prefs.role === 'student' && course.durationHours <= 6) {
      score += 5;
    }
    if (prefs.role === 'working-professional' && course.level !== 'Beginner') {
      score += 5;
    }

    const reason =
      reasons.length > 0
        ? `Recommended because it ${reasons.slice(0, 2).join(' and ')}.`
        : `Popular foundational ${course.categoryLabel.toLowerCase()} course to kick off your learning.`;

    return { course, score, reason };
  });

  scoredCourses.sort(
    (a, b) => b.score - a.score || b.course.popularityScore - a.course.popularityScore
  );

  // Pick up to 3 courses while encouraging category diversity if multiple interests were chosen
  const chosenCourses: RecommendedCourse[] = [];
  const usedCategories = new Set<string>();

  for (const item of scoredCourses) {
    if (chosenCourses.length >= 3) break;
    if (
      interests.length >= 2 &&
      usedCategories.has(item.course.categorySlug) &&
      chosenCourses.length < interests.length
    ) {
      continue;
    }
    chosenCourses.push({ course: item.course, reason: item.reason });
    usedCategories.add(item.course.categorySlug);
  }

  if (chosenCourses.length < 3) {
    for (const item of scoredCourses) {
      if (chosenCourses.length >= 3) break;
      if (!chosenCourses.some((c) => c.course.slug === item.course.slug)) {
        chosenCourses.push({ course: item.course, reason: item.reason });
      }
    }
  }

  // Score learning paths deterministically
  const scoredPaths = ALL_LEARNING_PATHS.map((path) => {
    let score = 0;
    const matchedCats = path.categorySlugs.filter((slug) => interests.includes(slug));
    score += matchedCats.length * 38;

    const reasons: string[] = [];
    if (matchedCats.length > 0) {
      const names = matchedCats
        .map((s) => getCategoryBySlug(s)?.name)
        .filter(Boolean)
        .slice(0, 2)
        .join(' & ');
      reasons.push(`aligns with your interest in ${names}`);
    }

    if (preferredLevels.includes(path.difficultyGroup)) {
      score += 22;
      reasons.push(`matches your ${path.difficultyGroup.toLowerCase()} pace`);
    }

    if (
      goals.includes('prepare-career') &&
      (path.slug === 'early-career-readiness' || path.slug === 'modern-web-engineering')
    ) {
      score += 18;
      if (reasons.length === 0) reasons.push('directly supports career preparation');
    }

    if (
      goals.includes('advance-career') &&
      (path.slug === 'systems-architecture-scale' || path.slug === 'applied-data-business')
    ) {
      score += 18;
      if (reasons.length === 0) reasons.push('helps deepen impact in your current career');
    }

    if (
      goals.includes('academic-journey') &&
      (path.slug === 'applied-data-business' || path.slug === 'early-career-readiness')
    ) {
      score += 15;
    }

    const reason =
      reasons.length > 0
        ? `Selected because it ${reasons.slice(0, 2).join(' and ')}.`
        : 'Well-structured starting sequence combining practical foundation courses.';

    return { path, score, reason };
  });

  scoredPaths.sort((a, b) => b.score - a.score);

  return {
    courses: chosenCourses,
    paths: scoredPaths.slice(0, 2).map(({ path, reason }) => ({ path, reason })),
  };
}
