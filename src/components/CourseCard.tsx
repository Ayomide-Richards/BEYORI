import React from 'react';
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { Badge, OptimizedImage } from '../design-system';
import type { BadgeVariant } from '../design-system';
import type { CourseItem } from '../data/catalog';
import { useLearning } from '../context/LearningContext';
import { Link } from '../router/Router';
import './CourseCard.css';

const CATEGORY_BADGE_MAP: Record<string, BadgeVariant> = {
  technology: 'sage',
  design: 'tangerine',
  'data-analytics': 'info',
  business: 'neutral',
  finance: 'sage',
  communication: 'tangerine',
  'personal-development': 'neutral',
};

export interface CourseCardProps {
  course: CourseItem;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const { getCourseStatus } = useLearning();
  const status = getCourseStatus(course.slug);
  const badgeVariant = CATEGORY_BADGE_MAP[course.categorySlug] ?? 'neutral';

  const actionLabel =
    status === 'completed'
      ? 'Completed'
      : status === 'enrolled'
        ? 'Continue'
        : 'View course';

  return (
    <Link to={`/courses/${course.slug}`} className="course-card">
      <div className="course-card__media">
        <OptimizedImage
          src={course.image}
          alt={course.imageAlt}
          aspectRatio="16 / 10"
        />
      </div>

      <div className="course-card__body">
        <div className="course-card__meta-top">
          <Badge variant={badgeVariant} size="sm">
            {course.categoryLabel}
          </Badge>
          <span className="course-card__level">{course.level}</span>
        </div>

        <h3 className="by-type-h4 course-card__title">{course.title}</h3>
        <p className="course-card__summary">{course.summary}</p>

        <div className="course-card__footer">
          <div className="course-card__facts">
            <span className="course-card__instructor">{course.instructor}</span>
            <span className="course-card__duration">
              <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
              <span>{course.duration}</span>
            </span>
          </div>

          <span
            className={[
              'course-card__action',
              status === 'completed' ? 'course-card__action--completed' : '',
              status === 'enrolled' ? 'course-card__action--enrolled' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {status === 'completed' && (
              <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
            )}
            <span>{actionLabel}</span>
            <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
};
