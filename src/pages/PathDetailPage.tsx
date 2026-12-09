import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Info,
  Layers,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  ProgressBar,
  useToast,
} from '../design-system';
import {
  getCourseBySlug,
  getPathBySlug,
  getRelatedPaths,
} from '../data/catalog';
import { useLearning } from '../context/LearningContext';
import { Link, useRouter } from '../router/Router';
import './Pages.css';

export const PathDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { navigate } = useRouter();
  const { pushToast } = useToast();
  const {
    isAuthenticated,
    isPathEnrolled,
    enrolPathOnly,
    getCourseStatus,
    enrolCourse,
    setPendingIntent,
  } = useLearning();

  const path = getPathBySlug(slug);

  if (!path) {
    return (
      <section className="by-section">
        <div className="by-container">
          <EmptyState
            title="Learning path not found"
            description="This learning path could not be located. Explore available guided paths instead."
            primaryAction={
              <Button variant="primary" onClick={() => navigate('/paths')}>
                View All Learning Paths
              </Button>
            }
          />
        </div>
      </section>
    );
  }

  const orderedEntries = path.courses
    .map((entry) => {
      const course = getCourseBySlug(entry.courseSlug);
      return course ? { ...entry, course } : null;
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const requiredCount = orderedEntries.filter((e) => e.required).length;
  const optionalCount = orderedEntries.length - requiredCount;
  const pathEnrolled = isPathEnrolled(path.slug);
  const relatedPaths = getRelatedPaths(path);

  const independentlyEnrolledCount = orderedEntries.filter(
    (entry) => getCourseStatus(entry.course.slug) !== 'not_enrolled'
  ).length;
  const completedCount = orderedEntries.filter(
    (entry) => getCourseStatus(entry.course.slug) === 'completed'
  ).length;

  const handleEnrolPath = () => {
    if (!isAuthenticated) {
      const returnTo = `/paths/${path.slug}`;
      setPendingIntent({ type: 'path', slug: path.slug, returnTo });
      navigate(
        `/sign-in?returnTo=${encodeURIComponent(returnTo)}&intent=${encodeURIComponent(
          `enrol-path:${path.slug}`
        )}`
      );
      return;
    }

    enrolPathOnly(path.slug);
    pushToast({
      title: 'Enrolled in learning path',
      message:
        'Path added to your learning area. Courses inside were not auto-enrolled—choose any course below independently.',
      tone: 'success',
    });
  };

  const handleIndependentCourseEnrol = (courseSlug: string, courseTitle: string) => {
    if (!isAuthenticated) {
      const returnTo = `/courses/${courseSlug}`;
      setPendingIntent({ type: 'course', slug: courseSlug, returnTo });
      navigate(
        `/sign-in?returnTo=${encodeURIComponent(returnTo)}&intent=${encodeURIComponent(
          `enrol-course:${courseSlug}`
        )}`
      );
      return;
    }

    enrolCourse(courseSlug);
    pushToast({
      title: 'Enrolled in individual course',
      message: `You independently enrolled in "${courseTitle}".`,
      tone: 'success',
    });
  };

  return (
    <>
      <section className="page-hero page-hero--dark by-surface-dark" data-surface="dark">
        <div className="by-container">
          <div className="page-hero__split">
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
              <div className="by-cluster">
                <Badge variant="lime">{path.level}</Badge>
                {pathEnrolled && (
                  <Badge
                    variant="success"
                    icon={<CheckCircle2 size={13} strokeWidth={2} />}
                  >
                    Enrolled in Path
                  </Badge>
                )}
                <span className="by-type-small" style={{ color: 'var(--by-text-inverse-muted)' }}>
                  {orderedEntries.length} courses ({requiredCount} required
                  {optionalCount > 0 ? `, ${optionalCount} optional` : ''}) ·{' '}
                  {path.estimatedDuration} total
                </span>
              </div>

              <h1 className="by-type-h1" style={{ maxWidth: '20ch' }}>
                {path.title}
              </h1>
              <p
                className="by-type-body-lg"
                style={{ margin: 0, maxWidth: '54ch', color: 'var(--by-text-inverse-muted)' }}
              >
                {path.description}
              </p>

              <div className="by-cluster" style={{ paddingTop: '6px' }}>
                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<ArrowLeft size={16} strokeWidth={1.75} />}
                  onClick={() => navigate('/paths')}
                >
                  All Learning Paths
                </Button>
                {pathEnrolled ? (
                  <Button
                    variant="accent"
                    size="lg"
                    rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                    onClick={() => {
                      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                      document
                        .getElementById('path-course-sequence')
                        ?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
                    }}
                  >
                    Choose Courses Below
                  </Button>
                ) : (
                  <Button
                    variant="accent"
                    size="lg"
                    onClick={handleEnrolPath}
                  >
                    Enrol in This Path
                  </Button>
                )}
              </div>
            </div>

            <div className="page-hero__media">
              <img
                src="/images/path-detail-illustration.png"
                alt="Interactive software windows and structured learning tools illustration"
                className="page-hero__illustration page-hero__illustration--compact"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="by-section">
        <div className="by-container by-stack" style={{ ['--by-stack-gap' as string]: '48px' }}>
          <div className="page-detail-grid">
            {/* Main Column: Enrolment Rule, Outcomes, Ordered Sequence */}
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '36px' }}>
              <div className="page-rule-callout">
                <Info
                  size={18}
                  strokeWidth={1.75}
                  style={{ color: 'var(--by-color-info)', flexShrink: 0, marginTop: 2 }}
                  aria-hidden="true"
                />
                <span>
                  <strong>Important enrolment rule:</strong> Enrolling in a learning path does{' '}
                  <strong>not</strong> automatically enrol you in every course within it. Enrol in
                  this path to follow the guided roadmap, then independently choose which
                  individual courses below you want to enrol in.
                </span>
              </div>

              {/* Intended Learning Outcomes */}
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                <h2 className="by-type-h2">Intended learning outcomes</h2>
                <ul className="page-module-list">
                  {path.outcomes.map((outcome) => (
                    <li key={outcome} className="page-module-row">
                      <span
                        className="by-cluster"
                        style={{ ['--by-cluster-gap' as string]: '12px', flexWrap: 'nowrap' }}
                      >
                        <CheckCircle2
                          size={18}
                          strokeWidth={1.75}
                          style={{ color: 'var(--by-color-success)', flexShrink: 0 }}
                          aria-hidden="true"
                        />
                        <span className="by-type-small">{outcome}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Ordered Course Sequence */}
              <div
                id="path-course-sequence"
                className="by-stack"
                style={{ ['--by-stack-gap' as string]: '16px' }}
              >
                <div>
                  <h2 className="by-type-h2">Ordered course sequence</h2>
                  <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                    {requiredCount} required courses establish the core foundation;{' '}
                    {optionalCount > 0
                      ? `${optionalCount} optional ${
                          optionalCount === 1 ? 'course lets' : 'courses let'
                        } you broaden adjacent skills.`
                      : 'each step builds directly on the previous one.'}
                  </p>
                </div>

                <ol className="page-module-list">
                  {orderedEntries.map((entry, idx) => {
                    const { course } = entry;
                    const courseStatus = getCourseStatus(course.slug);

                    return (
                      <li key={course.slug} className="path-sequence-card">
                        <div className="path-sequence-card__top">
                          <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                            <Badge variant="forest">Step 0{idx + 1}</Badge>
                            <Badge variant={entry.required ? 'lime' : 'neutral'}>
                              {entry.required ? 'Required' : 'Optional'}
                            </Badge>
                            <Badge variant="sage">{course.categoryLabel}</Badge>
                            {courseStatus === 'completed' && (
                              <Badge
                                variant="success"
                                icon={<CheckCircle2 size={13} strokeWidth={2} />}
                              >
                                Completed
                              </Badge>
                            )}
                            {courseStatus === 'enrolled' && (
                              <Badge variant="info">Enrolled</Badge>
                            )}
                          </div>

                          <span className="by-type-caption by-text-muted">
                            {course.level} · {course.duration}
                          </span>
                        </div>

                        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '8px' }}>
                          <h3 className="by-type-h3">
                            <Link
                              to={`/courses/${course.slug}`}
                              style={{ textDecoration: 'none' }}
                            >
                              {course.title}
                            </Link>
                          </h3>
                          <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                            {course.summary}
                          </p>
                          <p className="by-type-caption by-text-muted" style={{ margin: 0 }}>
                            <strong>Why it fits here:</strong> {entry.rationale} · Instructor:{' '}
                            {course.instructor}
                          </p>
                        </div>

                        <div className="path-sequence-card__actions">
                          <Link
                            to={`/courses/${course.slug}`}
                            className="by-cluster by-type-small"
                            style={{
                              ['--by-cluster-gap' as string]: '6px',
                              fontWeight: 600,
                              textDecoration: 'none',
                            }}
                          >
                            <span>View Course Details</span>
                            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                          </Link>

                          {courseStatus === 'completed' ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => navigate(`/learn/${course.slug}`)}
                            >
                              Review Course
                            </Button>
                          ) : courseStatus === 'enrolled' ? (
                            <Button
                              variant="accent"
                              size="sm"
                              onClick={() => navigate(`/learn/${course.slug}`)}
                            >
                              Continue Learning
                            </Button>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                handleIndependentCourseEnrol(course.slug, course.title)
                              }
                            >
                              Enrol in Course Independently
                            </Button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* Right Sidebar: Skills Covered, Path Summary & Independent Progress */}
            <aside className="page-detail-sidebar by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
              {isAuthenticated && (
                <Card padding="md">
                  <CardBody>
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                      <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                        <h3 className="by-type-h4">Your path status</h3>
                        <Badge variant={pathEnrolled ? 'success' : 'neutral'}>
                          {pathEnrolled ? 'Enrolled in path' : 'Not enrolled in path'}
                        </Badge>
                      </div>

                      <ProgressBar
                        label="Independent course enrolments"
                        value={(independentlyEnrolledCount / orderedEntries.length) * 100}
                        valueLabel={`${independentlyEnrolledCount} of ${orderedEntries.length} courses`}
                        tone="forest"
                        size="sm"
                      />

                      <ProgressBar
                        label="Completed courses"
                        value={(completedCount / orderedEntries.length) * 100}
                        valueLabel={`${completedCount} of ${orderedEntries.length} done`}
                        tone="success"
                        size="sm"
                      />

                      <p className="by-type-caption by-text-muted" style={{ margin: 0 }}>
                        Path status and individual course enrolments are tracked independently.
                      </p>
                    </div>
                  </CardBody>
                </Card>
              )}

              <Card variant="subtle" padding="md">
                <CardBody>
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
                    <h3 className="by-type-h4">Skills covered</h3>
                    <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                      {path.skills.map((skill) => (
                        <Badge key={skill} variant="sage" size="md">
                          {skill}
                        </Badge>
                      ))}
                    </div>

                    <hr className="by-divider" />

                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                      <span
                        className="by-cluster by-type-small"
                        style={{ ['--by-cluster-gap' as string]: '8px' }}
                      >
                        <Layers size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>
                          {orderedEntries.length} courses ({requiredCount} required
                          {optionalCount > 0 ? `, ${optionalCount} optional` : ''})
                        </span>
                      </span>
                      <span
                        className="by-cluster by-type-small"
                        style={{ ['--by-cluster-gap' as string]: '8px' }}
                      >
                        <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>{path.estimatedDuration} estimated overall duration</span>
                      </span>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </aside>
          </div>

          <hr className="by-divider" />

          {/* Related Learning Paths */}
          {relatedPaths.length > 0 && (
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
              <div
                className="by-cluster"
                style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}
              >
                <div>
                  <h2 className="by-type-h2">Related learning paths</h2>
                  <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                    Explore adjacent guided sequences across complementary skill areas.
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => navigate('/paths')}>
                  View All Paths
                </Button>
              </div>

              <div className="by-grid">
                {relatedPaths.map((rel) => (
                  <div
                    key={rel.slug}
                    className="by-col-span-4 by-md-col-span-4 by-lg-col-span-6"
                  >
                    <Link to={`/paths/${rel.slug}`} className="path-catalog-card">
                      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                        <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                          <Badge variant="forest">{rel.level}</Badge>
                          <span className="by-type-caption by-text-muted">{rel.accentLabel}</span>
                        </div>
                        <h3 className="by-type-h3">{rel.title}</h3>
                        <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                          {rel.description}
                        </p>
                      </div>
                      <div className="path-catalog-card__footer">
                        <span className="by-type-caption by-text-muted">
                          {rel.courses.length} courses · {rel.estimatedDuration}
                        </span>
                        <span
                          className="by-cluster by-type-small"
                          style={{
                            ['--by-cluster-gap' as string]: '4px',
                            fontFamily: 'var(--by-font-display)',
                            fontWeight: 600,
                          }}
                        >
                          <span>View Path</span>
                          <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
