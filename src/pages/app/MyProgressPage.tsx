import React, { useMemo } from 'react';
import { ArrowUpRight, BarChart3, BookOpen, CheckCircle2, Layers } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  ProgressBar,
} from '../../design-system';
import { getCourseBySlug, getPathBySlug } from '../../data/catalog';
import { useLearning } from '../../context/LearningContext';
import {
  formatMinutesAsDuration,
  getCourseProgressMetrics,
  getPathProgressMetrics,
} from '../../utils/learningMetrics';
import { Link, useRouter } from '../../router/Router';

export const MyProgressPage: React.FC = () => {
  const { navigate } = useRouter();
  const { courseEnrolments, pathEnrolments, activities } = useLearning();

  const courseRows = useMemo(() => {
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

  const pathRows = useMemo(() => {
    return pathEnrolments
      .map((pe) => {
        const path = getPathBySlug(pe.pathSlug);
        if (!path) return null;
        return {
          path,
          metrics: getPathProgressMetrics(path, courseEnrolments),
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [pathEnrolments, courseEnrolments]);

  const completedCount = courseRows.filter((r) => r.metrics.status === 'completed').length;
  const inProgressCount = courseRows.filter((r) => r.metrics.status === 'in_progress').length;
  const totalTrackedMinutes = courseEnrolments.reduce(
    (sum, e) => sum + (e.trackedMinutes || 0),
    0
  );

  // Build 7-day learning activity buckets strictly from recorded local-time study minutes
  const weeklyActivity = useMemo(() => {
    const toLocalDayKey = (date: Date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    const today = new Date();
    const days: Array<{ isoDay: string; label: string; minutes: number; events: number; isToday: boolean }> = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const isoDay = toLocalDayKey(d);
      const label = d.toLocaleDateString('en-GB', { weekday: 'short' });
      days.push({ isoDay, label, minutes: 0, events: 0, isToday: i === 0 });
    }

    for (const act of activities) {
      if (typeof act.minutes !== 'number' || act.minutes <= 0) continue;
      const actDate = new Date(act.timestamp);
      if (Number.isNaN(actDate.getTime())) continue;
      const dayKey = toLocalDayKey(actDate);
      const bucket = days.find((d) => d.isoDay === dayKey);
      if (bucket) {
        bucket.events += 1;
        bucket.minutes += act.minutes;
      }
    }

    const totalMinutes = days.reduce((s, d) => s + d.minutes, 0);
    const maxMinutes = Math.max(...days.map((d) => d.minutes), 1);

    return { days, totalMinutes, maxMinutes };
  }, [activities]);

  const hasData = courseRows.length > 0 || pathRows.length > 0;

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '32px' }}>
      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
        <h2 className="by-type-h1">My progress</h2>
        <p className="by-type-body by-text-muted" style={{ margin: 0, maxWidth: '64ch' }}>
          A clear, honest record of your enrolled courses, required learning-path milestones, and
          tracked study activity.
        </p>
      </div>

      {/* Progress Summary */}
      <section aria-label="Progress summary" className="kpi-grid">
        <div className="kpi-card">
          <span className="by-type-caption by-text-muted">Courses enrolled</span>
          <span className="kpi-card__value">{courseRows.length}</span>
          <span className="by-type-caption by-text-muted">{inProgressCount} currently in progress</span>
        </div>

        <div className="kpi-card">
          <span className="by-type-caption by-text-muted">Courses completed</span>
          <span className="kpi-card__value">{completedCount}</span>
          <span className="by-type-caption by-text-muted">All modules finished</span>
        </div>

        <div className="kpi-card">
          <span className="by-type-caption by-text-muted">Learning paths joined</span>
          <span className="kpi-card__value">{pathRows.length}</span>
          <span className="by-type-caption by-text-muted">Measured by required courses</span>
        </div>

        <div className="kpi-card">
          <span className="by-type-caption by-text-muted">Total tracked time</span>
          <span className="kpi-card__value">
            {totalTrackedMinutes > 0 ? formatMinutesAsDuration(totalTrackedMinutes) : '—'}
          </span>
          <span className="by-type-caption by-text-muted">
            {totalTrackedMinutes > 0 ? 'Logged from completed work' : 'No completed lessons yet'}
          </span>
        </div>
      </section>

      {!hasData ? (
        <EmptyState
          icon={<BarChart3 size={24} strokeWidth={1.75} />}
          title="No progress recorded yet"
          description="Once you enrol in a free course or join a learning path, your module completion, remaining activities, and weekly study rhythm will appear here."
          primaryAction={
            <Button variant="primary" onClick={() => navigate('/app/discover')}>
              Discover Courses
            </Button>
          }
          secondaryAction={
            <Button variant="secondary" onClick={() => navigate('/app/paths')}>
              Explore Learning Paths
            </Button>
          }
        />
      ) : (
        <>
          {/* Course Progress Breakdown */}
          <section className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
            <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
              <h2 className="by-type-h2">Course progress</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/app/learning')}>
                Manage in My Learning
              </Button>
            </div>

            {courseRows.length > 0 ? (
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                {courseRows.map(({ course, metrics }) => (
                  <Card key={course.slug} padding="md">
                    <CardBody>
                      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                        <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                          <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                            <Link
                              to={`/courses/${course.slug}`}
                              className="by-type-h4"
                              style={{ textDecoration: 'none' }}
                            >
                              {course.title}
                            </Link>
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

                          <Button
                            variant="ghost"
                            size="sm"
                            rightIcon={<ArrowUpRight size={14} strokeWidth={1.75} />}
                            onClick={() => navigate(`/learn/${course.slug}`)}
                          >
                            {metrics.status === 'completed' ? 'Review' : 'Continue'}
                          </Button>
                        </div>

                        <ProgressBar
                          value={metrics.percentage}
                          tone={metrics.status === 'completed' ? 'success' : 'forest'}
                        />

                        <div
                          className="by-cluster by-type-caption by-text-muted"
                          style={{ ['--by-cluster-gap' as string]: '16px' }}
                        >
                          <span>
                            Modules: <strong>{metrics.completedModules}</strong> /{' '}
                            {metrics.totalModules}
                          </span>
                          <span>
                            Required lessons: <strong>{metrics.completedRequiredLessons}</strong> /{' '}
                            {metrics.requiredLessons}
                          </span>
                          <span>
                            Remaining required: <strong>{metrics.remainingLessons}</strong>
                          </span>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                compact
                icon={<BookOpen size={20} strokeWidth={1.75} />}
                title="No courses enrolled yet"
                description="Enrol in an individual course to track module and lesson completion."
              />
            )}
          </section>

          {/* Learning Path Progress (Strictly Required-Course Calculation) */}
          <section className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
            <div>
              <h2 className="by-type-h2">Learning path progress</h2>
              <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                Calculated strictly from required courses completed—not simply courses opened or
                enrolled.
              </p>
            </div>

            {pathRows.length > 0 ? (
              <div className="by-grid">
                {pathRows.map(({ path, metrics }) => (
                  <div
                    key={path.slug}
                    className="by-col-span-4 by-md-col-span-8 by-lg-col-span-6"
                  >
                    <Card padding="md" style={{ height: '100%' }}>
                      <CardBody>
                        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                          <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                            <Badge variant="forest">{path.level}</Badge>
                            <Link
                              to={`/paths/${path.slug}`}
                              className="by-cluster by-type-caption"
                              style={{ fontWeight: 600 }}
                            >
                              <span>View Path</span>
                              <ArrowUpRight size={14} strokeWidth={1.75} />
                            </Link>
                          </div>

                          <h3 className="by-type-h4">{path.title}</h3>

                          <ProgressBar
                            label={`Required courses (${metrics.completedRequired}/${metrics.requiredCourses})`}
                            value={metrics.percentage}
                            tone={metrics.isCompleted ? 'success' : 'forest'}
                          />

                          <span className="by-type-caption by-text-muted">
                            {metrics.optionalCourses > 0
                              ? `${metrics.optionalCourses} optional course${
                                  metrics.optionalCourses === 1 ? '' : 's'
                                } also available in this path`
                              : 'All courses in this path are required'}
                          </span>
                        </div>
                      </CardBody>
                    </Card>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                compact
                icon={<Layers size={20} strokeWidth={1.75} />}
                title="No joined learning paths"
                description="Join a learning path to monitor required-course milestones across connected skills."
                primaryAction={
                  <Button variant="secondary" size="sm" onClick={() => navigate('/app/paths')}>
                    Browse Learning Paths
                  </Button>
                }
              />
            )}
          </section>

          {/* 7-Day Learning Activity Chart (Only rendered when real activity exists) */}
          <section className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
            <div>
              <h2 className="by-type-h2">Weekly learning activity</h2>
              <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                Recorded activity over the past 7 days based on your actual enrolments and
                completed lessons.
              </p>
            </div>

            {weeklyActivity.totalMinutes > 0 ? (
              <Card padding="md">
                <CardBody>
                  <div
                    className="activity-chart"
                    role="img"
                    aria-label="7-day learning activity bar chart"
                  >
                    {weeklyActivity.days.map((day) => {
                      const heightPct =
                        day.minutes > 0
                          ? Math.max(12, Math.round((day.minutes / weeklyActivity.maxMinutes) * 100))
                          : 0;
                      return (
                        <div key={day.isoDay} className="activity-bar-col">
                          <span className="activity-bar-value by-text-muted">
                            {day.minutes > 0 ? `${day.minutes}m` : '\u00A0'}
                          </span>
                          <div className="activity-bar-track">
                            {heightPct > 0 && (
                              <div
                                className={`activity-bar-fill ${
                                  day.isToday ? 'activity-bar-fill--today' : ''
                                }`.trim()}
                                style={{ height: `${heightPct}%` }}
                              />
                            )}
                          </div>
                          <span className="by-type-caption" style={{ fontWeight: day.isToday ? 600 : 400 }}>
                            {day.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardBody>
              </Card>
            ) : (
              <EmptyState
                compact
                icon={<BarChart3 size={20} strokeWidth={1.75} />}
                title="Not enough recent activity to chart yet"
                description="As you complete lessons and courses over the coming days, your weekly study rhythm will appear here."
              />
            )}
          </section>
        </>
      )}
    </div>
  );
};
