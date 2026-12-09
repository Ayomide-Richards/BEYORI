import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Layers } from 'lucide-react';
import { Badge } from '../design-system';
import type { BadgeVariant } from '../design-system';
import type { CourseItem, LearningPathItem } from '../data/catalog';
import { useLearning } from '../context/LearningContext';
import { Link } from '../router/Router';

const CATEGORY_BADGE_MAP: Record<string, BadgeVariant> = {
  technology: 'sage',
  design: 'tangerine',
  'data-analytics': 'info',
  business: 'neutral',
  finance: 'sage',
  communication: 'tangerine',
  'personal-development': 'neutral',
};

export interface CompanionCourseCardProps {
  course: CourseItem;
}

/**
 * Compact BEYORI course recommendation card tailored for the AI Learning Companion.
 * Preserves the exact design language of CourseCard while keeping chat responses scannable.
 */
export const CompanionCourseCard: React.FC<CompanionCourseCardProps> = ({ course }) => {
  const { getCourseStatus } = useLearning();
  const status = getCourseStatus(course.slug);
  const badgeVariant = CATEGORY_BADGE_MAP[course.categorySlug] ?? 'neutral';

  return (
    <Link to={`/courses/${course.slug}`} className="companion-rec-card">
      <div className="companion-rec-card__head">
        <div className="companion-rec-card__badges">
          <Badge variant={badgeVariant} size="sm">
            {course.categoryLabel}
          </Badge>
          {status === 'completed' && (
            <Badge
              variant="success"
              size="sm"
              icon={<CheckCircle2 size={12} strokeWidth={2} />}
            >
              Completed
            </Badge>
          )}
          {status === 'enrolled' && (
            <Badge variant="lime" size="sm">
              Enrolled
            </Badge>
          )}
        </div>
        <span className="companion-rec-card__level">{course.level}</span>
      </div>

      <div className="companion-rec-card__content">
        <h4 className="companion-rec-card__title">{course.title}</h4>
        <p className="companion-rec-card__desc">{course.summary}</p>
      </div>

      <div className="companion-rec-card__meta">
        <span className="companion-rec-card__meta-item">
          <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>{course.duration}</span>
        </span>
        <span className="companion-rec-card__meta-item">
          <BookOpen size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>{course.format}</span>
        </span>
      </div>

      <div className="companion-rec-card__footer">
        <span className="companion-rec-card__cta">
          <span>View course</span>
          <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
};

export interface CompanionPathCardProps {
  path: LearningPathItem;
}

/**
 * Compact BEYORI learning-path card for the AI Learning Companion.
 * Uses light BEYORI card surfaces with a subtle Deep Forest accent border rather than solid dark blocks.
 */
export const CompanionPathCard: React.FC<CompanionPathCardProps> = ({ path }) => {
  const { isPathEnrolled } = useLearning();
  const joined = isPathEnrolled(path.slug);
  const requiredCount = path.courses.filter((c) => c.required).length;

  return (
    <Link to={`/paths/${path.slug}`} className="companion-path-card">
      <div className="companion-rec-card__head">
        <div className="companion-rec-card__badges">
          <Badge variant="forest" size="sm">
            {path.level}
          </Badge>
          {joined && (
            <Badge
              variant="success"
              size="sm"
              icon={<CheckCircle2 size={12} strokeWidth={2} />}
            >
              Joined
            </Badge>
          )}
        </div>
        <span className="companion-rec-card__level">{path.accentLabel}</span>
      </div>

      <div className="companion-rec-card__content">
        <h4 className="companion-rec-card__title">{path.title}</h4>
        <p className="companion-rec-card__desc">{path.description}</p>
      </div>

      <div className="companion-rec-card__meta">
        <span className="companion-rec-card__meta-item">
          <Layers size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>
            {path.courses.length} courses ({requiredCount} required)
          </span>
        </span>
        <span className="companion-rec-card__meta-item">
          <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>{path.estimatedDuration}</span>
        </span>
      </div>

      <div className="companion-rec-card__footer">
        <span className="companion-rec-card__cta">
          <span>View learning path</span>
          <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
};
