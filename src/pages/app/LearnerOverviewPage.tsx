import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  Info,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  OptimizedImage,
  ProgressBar,
  useToast,
} from '../../design-system';
import { getCourseBySlug, getPathBySlug } from '../../data/catalog';
import { useLearning } from '../../context/LearningContext';
import { getPersonalizedRecommendations } from '../../utils/recommendations';
import {
  formatMinutesAsDuration,
  formatRelativeDate,
  getCourseProgressMetrics,
  getPathProgressMetrics,
} from '../../utils/learningMetrics';
import { CourseCard } from '../../components/CourseCard';
import { Link, useRouter } from '../../router/Router';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export const LearnerOverviewPage: React.FC = () => {
  const { navigate } = useRouter();
  const { pushToast } = useToast();
  const {
    isDemoAccount,
    profile,
    learnerName,
    onboarding,
    courseEnrolments,
    pathEnrolments,
    activities,
    resetDemoAccount,
  } = useLearning();
  const [resettingDemo, setResettingDemo] = useState(false);

  const firstName = profile?.firstName || learnerName || 'Learner';
  const recommendations = useMemo(
    () => getPersonalizedRecommendations(onboarding),
    [onboarding]
  );

  const enrichedCourses = useMemo(() => {
    return courseEnrolments
      .map((enrolment) => {
        const course = getCourseBySlug(enrolment.courseSlug);
        if (!course) return null;
        return {
          course,
          enrolment,
          metrics: getCourseProgressMetrics(course, enrolment),
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [courseEnrolments]);

  const inProgressCourses = enrichedCourses
    .filter((c) => c.metrics.status === 'in_progress' || c.metrics.status === 'not_started')
    .sort((a, b) => {
      // Prioritise actively started courses first, then most recently accessed
      if (a.metrics.status !== b.metrics.status) {
        return a.metrics.status === 'in_progress' ? -1 : 1;
      }
      return (
        new Date(b.enrolment.lastAccessedAt ?? b.enrolment.enrolledAt).getTime() -
        new Date(a.enrolment.lastAccessedAt ?? a.enrolment.enrolledAt).getTime()
      );
    });

  const activeInProgressCount = enrichedCourses.filter(
    (c) => c.metrics.status === 'in_progress'
  ).length;
  const completedCount = enrichedCourses.filter(
    (c) => c.metrics.status === 'completed'
  ).length;
  const totalTrackedMinutes = courseEnrolments.reduce(
    (sum, e) => sum + (e.trackedMinutes || 0),
    0
  );

  const joinedPaths = useMemo(() => {
    return pathEnrolments
      .map((pe) => {
        const path = getPathBySlug(pe.pathSlug);
        if (!path) return null;
        return {
          path,
          enrolment: pe,
          metrics: getPathProgressMetrics(path, courseEnrolments),
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [pathEnrolments, courseEnrolments]);

  const hasAnyLearning = courseEnrolments.length > 0 || pathEnrolments.length > 0;

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '32px' }}>
      {/* Welcome Banner */}
      <section className="overview-welcome by-surface-dark" data-surface="dark">
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px', flex: '1 1 auto' }}>
          <div className="by-cluster" style={{ alignItems: 'center' }}>
            <Badge variant="lime">
              {getTimeGreeting()}, {firstName}
            </Badge>
            {isDemoAccount && <Badge variant="neutral">Demo Account</Badge>}
            {isDemoAccount && (
              <Button
                variant="ghost"
                size="sm"
                loading={resettingDemo}
                loadingText="Resetting…"
                leftIcon={<RotateCcw size={14} strokeWidth={1.75} />}
                onClick={async () => {
                  setResettingDemo(true);
                  await resetDemoAccount();
                  setResettingDemo(false);
                  pushToast({
                    title: 'Demo learner reset',
                    message: 'Restored sample courses, certificate, and progress for Alex Rivera.',
                    tone: 'success',
                  });
                }}
              >
                Reset Demo
              </Button>
            )}
          </div>
          <h2 className="by-type-h1">Welcome back, {firstName}.</h2>
          <p
            className="by-type-body"
            style={{ margin: 0, maxWidth: '52ch', color: 'var(--by-text-inverse-muted)' }}
          >
            Every step forward brings you closer to what you want to become.
          </p>
        </div>

        <div className="overview-welcome__media" aria-hidden="true">
          <img
            src="/images/dashboard-welcome-art.png"
            alt=""
            className="overview-welcome__art"
            loading="eager"
            decoding="async"
          />
        </div>
      </section>

      {/* Learning Summary (Strictly derived from actual learner records) */}
      <section aria-label="Learning summary">
        <div className="kpi-grid">
          <div className="kpi-card">
            <span className="by-type-caption by-text-muted">Courses in progress</span>
            <span className="kpi-card__value">{activeInProgressCount}</span>
            <span className="by-type-caption by-text-muted">
              {courseEnrolments.length} total enrolled
            </span>
          </div>

          <div className="kpi-card">
            <span className="by-type-caption by-text-muted">Courses completed</span>
            <span className="kpi-card__value">{completedCount}</span>
            <span className="by-type-caption by-text-muted">Verified in your records</span>
          </div>

          <div className="kpi-card">
            <span className="by-type-caption by-text-muted">Learning paths joined</span>
            <span className="kpi-card__value">{joinedPaths.length}</span>
            <span className="by-type-caption by-text-muted">Guided skill sequences</span>
          </div>

          <div className="kpi-card">
            <span className="by-type-caption by-text-muted">Tracked learning time</span>
            <span className="kpi-card__value">
              {totalTrackedMinutes > 0 ? formatMinutesAsDuration(totalTrackedMinutes) : '—'}
            </span>
            <span className="by-type-caption by-text-muted">
              {totalTrackedMinutes > 0 ? 'From completed lessons' : 'Starts when you complete lessons'}
            </span>
          </div>
        </div>
      </section>

      {/* Intentional New-Learner Empty State OR Active Learning Panels */}
      {!hasAnyLearning ? (
        <EmptyState
          icon={<Compass size={26} strokeWidth={1.75} />}
          title="Your learning workspace is ready"
          description="You have not enrolled in any courses or learning paths yet. Start with a free course below or join a guided learning path to structure your next skill milestone."
          primaryAction={
            <Button
              variant="primary"
              rightIcon={<ArrowRight size={16} strokeWidth={1.75} />}
              onClick={() => navigate('/app/discover')}
            >
              Explore Free Courses
            </Button>
          }
          secondaryAction={
            <Button variant="secondary" onClick={() => navigate('/app/paths')}>
              Browse Learning Paths
            </Button>
          }
        />
      ) : (
        <>
          {/* Continue Learning */}
          <section className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
            <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
              <div>
                <h2 className="by-type-h2">Continue learning</h2>
                <p className="by-type-small by-text-muted" style={{ margin: '2px 0 0' }}>
                  Pick up where you left off across your enrolled courses.
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/app/learning')}>
                View My Learning
              </Button>
            </div>

            {inProgressCourses.length > 0 ? (
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
                {inProgressCourses.slice(0, 2).map(({ course, enrolment, metrics }) => (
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
                            <Badge variant={metrics.status === 'in_progress' ? 'lime' : 'neutral'}>
                              {metrics.status === 'in_progress' ? 'In Progress' : 'Not Started'}
                            </Badge>
                          </div>
                          {enrolment.lastAccessedAt && (
                            <span className="by-type-caption by-text-muted">
                              Last activity {formatRelativeDate(enrolment.lastAccessedAt)}
                            </span>
                          )}
                        </div>

                        <h3 className="by-type-h3">{course.title}</h3>
                        <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                          Instructor: {course.instructor} · {metrics.completedRequiredLessons} of{' '}
                          {metrics.requiredLessons} required lessons completed
                        </p>
                      </div>

                      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                        <ProgressBar
                          value={metrics.percentage}
                          tone={metrics.percentage > 0 ? 'forest' : 'info'}
                          size="sm"
                        />
                        <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                          <span className="by-type-caption by-text-muted">
                            {metrics.remainingLessons} required{' '}
                            {metrics.remainingLessons === 1 ? 'lesson' : 'lessons'} remaining
                          </span>
                          <Button
                            variant="primary"
                            size="sm"
                            rightIcon={<ArrowRight size={15} strokeWidth={1.75} />}
                            onClick={() => navigate(`/learn/${course.slug}`)}
                          >
                            Continue Learning
                          </Button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <Card variant="subtle" padding="md">
                <CardBody>
                  <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                    <div>
                      <strong className="by-type-h4">All enrolled courses completed</strong>
                      <p className="by-type-small by-text-muted-on-mist" style={{ margin: '2px 0 0' }}>
                        Discover another free course to keep your momentum going.
                      </p>
                    </div>
                    <Button variant="primary" size="sm" onClick={() => navigate('/app/discover')}>
                      Discover Next Course
                    </Button>
                  </div>
                </CardBody>
              </Card>
            )}
          </section>

          {/* Your Learning Paths */}
          <section
            className="by-stack"
            style={{ ['--by-stack-gap' as string]: '16px' }}
          >
              <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                <h2 className="by-type-h2">Your learning paths</h2>
                <Button variant="ghost" size="sm" onClick={() => navigate('/app/paths')}>
                  Manage Paths
                </Button>
              </div>

              {joinedPaths.length > 0 ? (
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                  {joinedPaths.map(({ path, metrics }) => (
                    <Card key={path.slug} padding="md">
                      <CardBody>
                        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                          <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                            <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                              <Badge variant="forest">{path.level}</Badge>
                              <span className="by-type-caption by-text-muted">
                                {metrics.completedRequired} of {metrics.requiredCourses} required
                                courses completed
                              </span>
                            </div>
                            <Button
                              variant="secondary"
                              size="sm"
                              rightIcon={<ArrowUpRight size={14} strokeWidth={1.75} />}
                              onClick={() => navigate(`/paths/${path.slug}`)}
                            >
                              View Path
                            </Button>
                          </div>

                          <h3 className="by-type-h3">{path.title}</h3>

                          <ProgressBar
                            label="Required path progress"
                            value={metrics.percentage}
                            tone={metrics.isCompleted ? 'success' : 'forest'}
                            size="sm"
                          />

                          <div
                            className="by-cluster"
                            style={{ justifyContent: 'space-between', alignItems: 'center' }}
                          >
                            {metrics.nextRecommendedCourse ? (
                              <span className="by-type-caption by-text-muted">
                                Next available:{' '}
                                <Link
                                  to={`/courses/${metrics.nextRecommendedCourse.slug}`}
                                  style={{ fontWeight: 600, color: 'var(--by-text-primary)' }}
                                >
                                  {metrics.nextRecommendedCourse.title}
                                </Link>
                              </span>
                            ) : (
                              <Badge variant="success">All path courses completed</Badge>
                            )}
                            <span className="by-type-caption by-text-muted">
                              {metrics.completedTotal}/{metrics.totalCourses} total finished
                            </span>
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  ))}

                  <div className="page-rule-callout">
                    <Info
                      size={16}
                      strokeWidth={1.75}
                      style={{ color: 'var(--by-color-info)', flexShrink: 0, marginTop: 2 }}
                      aria-hidden="true"
                    />
                    <span className="by-type-caption">
                      Joining a learning path does not automatically enrol you in every course
                      inside it—enrol in individual courses whenever you are ready.
                    </span>
                  </div>
                </div>
              ) : (
                <EmptyState
                  compact
                  icon={<Layers size={22} strokeWidth={1.75} />}
                  title="No learning paths joined yet"
                  description="Join a guided path to follow an organised sequence of related courses."
                  primaryAction={
                    <Button variant="secondary" size="sm" onClick={() => navigate('/app/paths')}>
                      Explore Learning Paths
                    </Button>
                  }
                />
              )}
          </section>

          {/* Recent Activity */}
          <section
            className="by-stack"
            style={{ ['--by-stack-gap' as string]: '16px' }}
          >
              <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                <h2 className="by-type-h2">Recent activity</h2>
                <Button variant="ghost" size="sm" onClick={() => navigate('/app/progress')}>
                  My Progress
                </Button>
              </div>

              {activities.length > 0 ? (
                <Card padding="sm">
                  <CardBody>
                    <ul className="detail-facts-list">
                      {activities.slice(0, 6).map((act) => (
                        <li
                          key={act.id}
                          className="detail-facts-row"
                          style={{ alignItems: 'flex-start' }}
                        >
                          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '2px' }}>
                            {act.destination ? (
                              <Link
                                to={act.destination}
                                className="by-type-small"
                                style={{ fontWeight: 500, textDecoration: 'none' }}
                              >
                                {act.title}
                              </Link>
                            ) : (
                              <span className="by-type-small" style={{ fontWeight: 500 }}>
                                {act.title}
                              </span>
                            )}
                            <span className="by-type-caption by-text-muted">{act.detail}</span>
                          </div>
                          <span
                            className="by-type-caption by-text-muted"
                            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                          >
                            {formatRelativeDate(act.timestamp)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardBody>
                </Card>
              ) : (
                <EmptyState
                  compact
                  icon={<BookOpen size={20} strokeWidth={1.75} />}
                  title="No activity recorded yet"
                  description="Your enrolments, completed lessons, and earned certificates will appear here."
                />
              )}
          </section>
        </>
      )}

      {/* Recommended For You (Based on Onboarding Preferences) */}
      <section className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
        <div className="by-cluster" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h2 className="by-type-h2">Recommended for you</h2>
            <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
              Matched to your interests, learning goals, and experience level.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/app/settings?tab=preferences')}
          >
            Update Interests
          </Button>
        </div>

        <div className="by-grid">
          {recommendations.courses.map(({ course, reason }) => (
            <div
              key={course.slug}
              className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4 by-stack"
              style={{ ['--by-stack-gap' as string]: '10px' }}
            >
              <div style={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column' }}>
                <CourseCard course={course} />
              </div>
              <span className="onboarding-rec-reason">
                <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
                <span>{reason}</span>
              </span>
            </div>
          ))}
        </div>

        {recommendations.paths.length > 0 && (
          <div className="by-grid" style={{ marginTop: 8 }}>
            {recommendations.paths.map(({ path, reason }) => (
              <div
                key={path.slug}
                className="by-col-span-4 by-md-col-span-4 by-lg-col-span-6 by-stack"
                style={{ ['--by-stack-gap' as string]: '10px' }}
              >
                <div style={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column' }}>
                  <Link to={`/paths/${path.slug}`} className="path-catalog-card">
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                      <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                        <Badge variant="forest">{path.level}</Badge>
                        <span className="by-type-caption by-text-muted">{path.accentLabel}</span>
                      </div>
                      <h3 className="by-type-h4">{path.title}</h3>
                      <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                        {path.description}
                      </p>
                    </div>
                    <div className="path-catalog-card__footer">
                      <span className="by-cluster by-type-caption by-text-muted">
                        <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span>
                          {path.courses.length} courses · {path.estimatedDuration}
                        </span>
                      </span>
                      <span className="by-cluster by-type-small" style={{ fontWeight: 600 }}>
                        <span>View Path</span>
                        <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </div>
                <span className="onboarding-rec-reason">
                  <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
                  <span>{reason}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
