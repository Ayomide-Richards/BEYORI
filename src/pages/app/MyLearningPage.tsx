import React, { useMemo } from 'react';
import { ArrowRight, Bookmark, BookOpen, CheckCircle2, Clock, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  IconButton,
  OptimizedImage,
  ProgressBar,
  Tabs,
  useToast,
} from '../../design-system';
import { getCourseBySlug } from '../../data/catalog';
import { useLearning } from '../../context/LearningContext';
import { formatRelativeDate, getCourseProgressMetrics } from '../../utils/learningMetrics';
import { Link, useRouter } from '../../router/Router';

export const MyLearningPage: React.FC = () => {
  const { navigate } = useRouter();
  const { pushToast } = useToast();
  const { courseEnrolments, lessonBookmarks, toggleLessonBookmark } = useLearning();

  // Deduplicate strictly by courseSlug — never duplicate across multiple paths
  const items = useMemo(() => {
    const seen = new Set<string>();
    return courseEnrolments
      .filter((e) => {
        if (seen.has(e.courseSlug)) return false;
        seen.add(e.courseSlug);
        return true;
      })
      .map((enrolment) => {
        const course = getCourseBySlug(enrolment.courseSlug);
        if (!course) return null;
        return {
          course,
          enrolment,
          metrics: getCourseProgressMetrics(course, enrolment),
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  }, [courseEnrolments]);

  const inProgress = items.filter((i) => i.metrics.status === 'in_progress');
  const notStarted = items.filter((i) => i.metrics.status === 'not_started');
  const completed = items.filter((i) => i.metrics.status === 'completed');

  const renderCourseList = (
    list: typeof items,
    emptyTitle: string,
    emptyDescription: string
  ) => {
    if (list.length === 0) {
      return (
        <EmptyState
          icon={<BookOpen size={24} strokeWidth={1.75} />}
          title={emptyTitle}
          description={emptyDescription}
          primaryAction={
            <Button variant="primary" size="sm" onClick={() => navigate('/app/discover')}>
              Discover Courses
            </Button>
          }
        />
      );
    }

    return (
      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
        {list.map(({ course, metrics }) => (
          <article key={course.slug} className="continue-card">
            <OptimizedImage
              src={course.image}
              alt={course.imageAlt}
              aspectRatio="16 / 10"
            />
            <div className="continue-card__body">
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '8px' }}>
                <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                  <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '6px' }}>
                    <Badge variant="sage">{course.categoryLabel}</Badge>
                    <Badge variant="neutral">{course.level}</Badge>
                    {metrics.status === 'completed' ? (
                      <Badge
                        variant="success"
                        icon={<CheckCircle2 size={13} strokeWidth={2} />}
                      >
                        Completed
                      </Badge>
                    ) : metrics.status === 'in_progress' ? (
                      <Badge variant="lime">In Progress</Badge>
                    ) : (
                      <Badge variant="neutral">Not Started</Badge>
                    )}
                  </div>
                  <span className="by-cluster by-type-caption by-text-muted">
                    <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
                    <span>{course.duration}</span>
                  </span>
                </div>

                <h3 className="by-type-h3">
                  <Link to={`/courses/${course.slug}`} style={{ textDecoration: 'none' }}>
                    {course.title}
                  </Link>
                </h3>
                <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                  Instructor: {course.instructor} · {metrics.completedLessons} of{' '}
                  {metrics.totalLessons} lessons completed
                </p>
              </div>

              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                <ProgressBar
                  value={metrics.percentage}
                  tone={metrics.status === 'completed' ? 'success' : 'forest'}
                  size="sm"
                />

                <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/courses/${course.slug}`)}
                  >
                    Course Details
                  </Button>
                  <Button
                    variant={metrics.status === 'completed' ? 'secondary' : 'primary'}
                    size="sm"
                    rightIcon={<ArrowRight size={15} strokeWidth={1.75} />}
                    onClick={() => navigate(`/learn/${course.slug}`)}
                  >
                    {metrics.status === 'completed'
                      ? 'Review Course'
                      : metrics.status === 'in_progress'
                        ? 'Continue Learning'
                        : 'Start Course'}
                  </Button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    );
  };

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '24px' }}>
      <div className="by-cluster" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
          <h2 className="by-type-h1">My learning</h2>
          <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
            Manage every course you have independently enrolled in, organised by status.
          </p>
        </div>
        <Button
          variant="primary"
          rightIcon={<ArrowRight size={16} strokeWidth={1.75} />}
          onClick={() => navigate('/app/discover')}
        >
          Discover More Courses
        </Button>
      </div>

      <Tabs
        ariaLabel="Filter enrolled courses by status"
        items={[
          {
            id: 'all',
            label: 'All',
            count: items.length,
            content: renderCourseList(
              items,
              'No enrolled courses yet',
              'Explore the catalogue and enrol in any free course to see it appear here.'
            ),
          },
          {
            id: 'in-progress',
            label: 'In Progress',
            count: inProgress.length,
            content: renderCourseList(
              inProgress,
              'No courses currently in progress',
              'Once you start completing lessons in an enrolled course, it will appear here.'
            ),
          },
          {
            id: 'not-started',
            label: 'Not Started',
            count: notStarted.length,
            content: renderCourseList(
              notStarted,
              'No unstarted courses',
              'Newly enrolled courses with 0 completed lessons are listed here.'
            ),
          },
          {
            id: 'completed',
            label: 'Completed',
            count: completed.length,
            content: renderCourseList(
              completed,
              'No completed courses yet',
              'Finished courses and links to eligible certificates will appear here once completed.'
            ),
          },
          {
            id: 'bookmarks',
            label: 'Bookmarked Lessons',
            count: lessonBookmarks.length,
            content:
              lessonBookmarks.length > 0 ? (
                <ul className="page-module-list">
                  {lessonBookmarks.map((bm) => (
                    <li
                      key={`${bm.courseSlug}-${bm.lessonId}`}
                      className="page-module-row"
                    >
                      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '4px' }}>
                        <strong className="by-type-small">{bm.lessonTitle}</strong>
                        <span className="by-type-caption by-text-muted">
                          {bm.courseTitle} · Saved {formatRelativeDate(bm.createdAt)}
                        </span>
                      </div>
                      <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                        <Button
                          variant="primary"
                          size="sm"
                          rightIcon={<ArrowRight size={14} strokeWidth={1.75} />}
                          onClick={() =>
                            navigate(
                              `/learn/${bm.courseSlug}?lesson=${encodeURIComponent(bm.lessonId)}`
                            )
                          }
                        >
                          Open Lesson
                        </Button>
                        <IconButton
                          variant="ghost"
                          size="sm"
                          aria-label={`Remove bookmark for ${bm.lessonTitle}`}
                          icon={<Trash2 size={15} strokeWidth={1.75} />}
                          onClick={() => {
                            toggleLessonBookmark(
                              bm.courseSlug,
                              bm.lessonId,
                              bm.lessonTitle,
                              bm.courseTitle
                            );
                            pushToast({ title: 'Bookmark removed', tone: 'neutral' });
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={<Bookmark size={24} strokeWidth={1.75} />}
                  title="No bookmarked lessons yet"
                  description="Bookmark helpful lessons while studying inside the course player to revisit them quickly here."
                />
              ),
          },
        ]}
      />
    </div>
  );
};
