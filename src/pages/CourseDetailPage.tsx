import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Globe,
  Layers,
  PlayCircle,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  OptimizedImage,
  useToast,
} from '../design-system';
import {
  getCourseBySlug,
  getPathsContainingCourse,
  getRelatedCourses,
} from '../data/catalog';
import type { CourseLesson } from '../data/catalog';
import { useLearning } from '../context/LearningContext';
import { CourseCard } from '../components/CourseCard';
import { Link, useRouter } from '../router/Router';
import './Pages.css';

const LessonTypeIcon: React.FC<{ type: CourseLesson['type'] }> = ({ type }) => {
  switch (type) {
    case 'Interactive':
      return <PlayCircle size={15} strokeWidth={1.75} aria-hidden="true" />;
    case 'Exercise':
      return <Wrench size={15} strokeWidth={1.75} aria-hidden="true" />;
    case 'Project':
      return <Sparkles size={15} strokeWidth={1.75} aria-hidden="true" />;
    default:
      return <FileText size={15} strokeWidth={1.75} aria-hidden="true" />;
  }
};

export const CourseDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { navigate } = useRouter();
  const { pushToast } = useToast();
  const {
    isAuthenticated,
    getCourseStatus,
    enrolCourse,
    setPendingIntent,
  } = useLearning();

  const course = getCourseBySlug(slug);
  const [expandedModules, setExpandedModules] = useState<number[]>([0]);

  useEffect(() => {
    setExpandedModules([0]);
  }, [slug]);

  if (!course) {
    return (
      <section className="by-section">
        <div className="by-container">
          <EmptyState
            title="Course not found"
            description="The requested course link does not match an available course in the catalogue."
            primaryAction={
              <Button variant="primary" onClick={() => navigate('/courses')}>
                Browse All Courses
              </Button>
            }
          />
        </div>
      </section>
    );
  }

  const status = getCourseStatus(course.slug);
  const relatedPaths = getPathsContainingCourse(course.slug);
  const relatedCourses = getRelatedCourses(course, 3);
  const totalLessons = course.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
  const allExpanded = expandedModules.length === course.modules.length;

  const toggleModule = (index: number) => {
    setExpandedModules((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleToggleAllModules = () => {
    if (allExpanded) {
      setExpandedModules([]);
    } else {
      setExpandedModules(course.modules.map((_, i) => i));
    }
  };

  const handleEnrolClick = () => {
    if (!isAuthenticated) {
      const returnTo = `/courses/${course.slug}`;
      setPendingIntent({ type: 'course', slug: course.slug, returnTo });
      navigate(
        `/sign-in?returnTo=${encodeURIComponent(returnTo)}&intent=${encodeURIComponent(
          `enrol-course:${course.slug}`
        )}`
      );
      return;
    }

    enrolCourse(course.slug);
    pushToast({
      title: 'Enrolled in course',
      message: `Added "${course.title}" to your learning area.`,
      tone: 'success',
    });
  };

  const handleContinueClick = () => {
    navigate(`/learn/${course.slug}`);
  };

  return (
    <>
      <section className="page-hero">
        <div className="by-container by-stack" style={{ ['--by-stack-gap' as string]: '24px' }}>
          <div>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft size={15} strokeWidth={1.75} />}
              onClick={() => navigate('/courses')}
              style={{ marginLeft: '-12px' }}
            >
              Back to Course Catalogue
            </Button>
          </div>

          <div className="page-detail-grid page-detail-grid--hero">
            {/* Main Course Intro */}
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '18px' }}>
              <div className="by-cluster">
                <Badge variant="sage">{course.categoryLabel}</Badge>
                <Badge variant="neutral">{course.level}</Badge>
                {status === 'completed' && (
                  <Badge
                    variant="success"
                    icon={<CheckCircle2 size={13} strokeWidth={2} />}
                  >
                    Completed
                  </Badge>
                )}
                {status === 'enrolled' && (
                  <Badge variant="forest">Enrolled</Badge>
                )}
              </div>

              <h1 className="by-type-h1">{course.title}</h1>
              <p className="by-type-body-lg by-text-muted" style={{ margin: 0 }}>
                {course.description}
              </p>

              <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '14px' }}>
                <span className="by-type-small">
                  Instructor: <strong>{course.instructorProfile.name}</strong>
                </span>
                <span className="by-type-small by-text-muted" aria-hidden="true">·</span>
                <span className="by-type-small by-text-muted">{course.duration}</span>
                <span className="by-type-small by-text-muted" aria-hidden="true">·</span>
                <span className="by-type-small by-text-muted">
                  {course.modules.length} modules, {totalLessons} lessons
                </span>
              </div>
            </div>

            {/* Compact Balanced Enrolment Card (Image + CTA only) */}
            <aside className="detail-enrol-card">
              <OptimizedImage
                src={course.image}
                alt={course.imageAlt}
                aspectRatio="16 / 10"
                priority
              />

              <div className="detail-enrol-card__body" style={{ padding: 'var(--by-space-5)' }}>
                {status === 'completed' ? (
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                    <div className="page-status-banner page-status-banner--success">
                      <CheckCircle2
                        size={18}
                        strokeWidth={2}
                        style={{ flexShrink: 0, marginTop: 2 }}
                        aria-hidden="true"
                      />
                      <div>
                        <strong>Course completed</strong>
                        <p
                          className="by-type-caption"
                          style={{ margin: '2px 0 0', color: 'inherit' }}
                        >
                          All modules completed. Revisit lessons whenever you like.
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="lg"
                      fullWidth
                      onClick={handleContinueClick}
                    >
                      Review Course Material
                    </Button>
                  </div>
                ) : status === 'enrolled' ? (
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '8px' }}>
                    <Button
                      variant="accent"
                      size="lg"
                      fullWidth
                      rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                      onClick={handleContinueClick}
                    >
                      Continue Learning
                    </Button>
                  </div>
                ) : (
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '8px' }}>
                    <Button
                      variant="primary"
                      size="lg"
                      fullWidth
                      rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                      onClick={handleEnrolClick}
                    >
                      Enrol for Free
                    </Button>
                    <p
                      className="by-type-caption by-text-muted"
                      style={{ margin: 0, textAlign: 'center' }}
                    >
                      {isAuthenticated
                        ? 'Enrols you directly in this individual course at no cost.'
                        : 'Free access · Sign in to enrol and track your progress.'}
                    </p>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="by-section">
        <div className="by-container by-stack" style={{ ['--by-stack-gap' as string]: '48px' }}>
          <div className="page-detail-grid">
            {/* Main Column: Objectives, Skills, Curriculum, Prerequisites, Instructor */}
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '40px' }}>
              {/* Learning Objectives */}
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
                <h2 className="by-type-h2">Learning objectives</h2>
                <ul className="page-module-list">
                  {course.outcomes.map((outcome) => (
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

              {/* Skills Learners Will Develop */}
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                <h2 className="by-type-h2">Skills you will develop</h2>
                <div className="by-cluster">
                  {course.skills.map((skill) => (
                    <Badge key={skill} variant="neutral" size="md">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Curriculum: Modules & Lessons */}
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
                <div
                  className="by-cluster"
                  style={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <h2 className="by-type-h2">Course curriculum</h2>
                    <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                      {course.modules.length} modules · {totalLessons} lessons · {course.duration} total
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleToggleAllModules}>
                    {allExpanded ? 'Collapse all' : 'Expand all'}
                  </Button>
                </div>

                <div className="curriculum-list">
                  {course.modules.map((mod, idx) => {
                    const isOpen = expandedModules.includes(idx);
                    return (
                      <div key={mod.title} className="curriculum-module">
                        <button
                          type="button"
                          className="curriculum-module__trigger"
                          aria-expanded={isOpen}
                          onClick={() => toggleModule(idx)}
                        >
                          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
                            <div className="by-cluster">
                              <Badge variant="forest">Module 0{idx + 1}</Badge>
                              <span className="by-type-caption by-text-muted">
                                {mod.lessons.length}{' '}
                                {mod.lessons.length === 1 ? 'lesson' : 'lessons'} · {mod.duration}
                              </span>
                            </div>
                            <strong className="by-type-h4">{mod.title}</strong>
                            <span className="by-type-small by-text-muted">{mod.summary}</span>
                          </div>
                          <ChevronDown
                            size={18}
                            strokeWidth={1.75}
                            aria-hidden="true"
                            style={{
                              flexShrink: 0,
                              marginTop: 4,
                              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                              transition: 'transform 160ms ease',
                            }}
                          />
                        </button>

                        {isOpen && (
                          <ol className="curriculum-module__lessons">
                            {mod.lessons.map((lesson) => (
                              <li key={lesson.title} className="curriculum-lesson">
                                <span
                                  className="by-cluster"
                                  style={{ ['--by-cluster-gap' as string]: '10px', flexWrap: 'nowrap' }}
                                >
                                  <span style={{ color: 'var(--by-text-muted)', display: 'inline-flex' }}>
                                    <LessonTypeIcon type={lesson.type} />
                                  </span>
                                  <span>{lesson.title}</span>
                                </span>
                                <span
                                  className="by-cluster by-type-caption by-text-muted"
                                  style={{ ['--by-cluster-gap' as string]: '8px', flexShrink: 0 }}
                                >
                                  <span>{lesson.type}</span>
                                  <span>·</span>
                                  <span>{lesson.duration}</span>
                                </span>
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Prerequisites */}
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                <h2 className="by-type-h2">Prerequisites</h2>
                <Card variant="subtle" padding="md">
                  <CardBody>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                      }}
                    >
                      {course.prerequisites.map((item) => (
                        <li key={item} className="by-type-small">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </CardBody>
                </Card>
              </div>

              {/* Instructor Information */}
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                <h2 className="by-type-h2">Instructor</h2>
                <div className="instructor-card">
                  <div className="instructor-avatar" aria-hidden="true">
                    {course.instructorProfile.initials}
                  </div>
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
                    <strong className="by-type-h4">{course.instructorProfile.name}</strong>
                    <span className="by-type-small by-text-muted">
                      {course.instructorProfile.role}
                    </span>
                    <p className="by-type-small" style={{ margin: '4px 0 0' }}>
                      {course.instructorProfile.bio}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sticky Sidebar: Relocated Course Facts + Independent Enrolment / Learning Paths */}
            <aside
              className="page-detail-sidebar by-stack"
              style={{ ['--by-stack-gap' as string]: '20px' }}
            >
              <Card padding="md">
                <CardBody>
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
                    <h3 className="by-type-h4">Course details</h3>
                    <ul className="detail-facts-list" aria-label="Course details">
                      <li className="detail-facts-row">
                        <span className="detail-facts-row__label">
                          <Clock size={15} strokeWidth={1.75} aria-hidden="true" />
                          <span>Estimated duration</span>
                        </span>
                        <span className="detail-facts-row__value">{course.duration}</span>
                      </li>
                      <li className="detail-facts-row">
                        <span className="detail-facts-row__label">
                          <BookOpen size={15} strokeWidth={1.75} aria-hidden="true" />
                          <span>Learning format</span>
                        </span>
                        <span className="detail-facts-row__value">{course.format}</span>
                      </li>
                      <li className="detail-facts-row">
                        <span className="detail-facts-row__label">
                          <Globe size={15} strokeWidth={1.75} aria-hidden="true" />
                          <span>Language</span>
                        </span>
                        <span className="detail-facts-row__value">{course.language}</span>
                      </li>
                      <li className="detail-facts-row">
                        <span className="detail-facts-row__label">
                          <Award size={15} strokeWidth={1.75} aria-hidden="true" />
                          <span>Certificate</span>
                        </span>
                        <span className="detail-facts-row__value">
                          {course.certificateAvailable ? 'Offered on completion' : 'Not offered'}
                        </span>
                      </li>
                    </ul>
                  </div>
                </CardBody>
              </Card>

              <Card variant="subtle" padding="md">
                <CardBody>
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                    <h3 className="by-type-h4">Independent enrolment</h3>
                    <p className="by-type-small by-text-muted-on-mist" style={{ margin: 0 }}>
                      Every BEYORI course can be taken on its own—whether or not you follow a
                      guided learning path.
                    </p>
                    {relatedPaths.length > 0 && (
                      <div
                        className="by-stack"
                        style={{ ['--by-stack-gap' as string]: '10px', paddingTop: '6px' }}
                      >
                        <span className="by-type-caption" style={{ fontWeight: 600 }}>
                          Part of these guided learning paths:
                        </span>
                        {relatedPaths.map((p) => {
                          const entry = p.courses.find((c) => c.courseSlug === course.slug);
                          return (
                            <Link
                              key={p.slug}
                              to={`/paths/${p.slug}`}
                              className="by-cluster by-type-small"
                              style={{
                                ['--by-cluster-gap' as string]: '8px',
                                fontWeight: 500,
                                justifyContent: 'space-between',
                              }}
                            >
                              <span
                                className="by-cluster"
                                style={{ ['--by-cluster-gap' as string]: '8px' }}
                              >
                                <Layers size={15} strokeWidth={1.75} aria-hidden="true" />
                                <span>{p.title}</span>
                              </span>
                              {entry && (
                                <Badge variant={entry.required ? 'forest' : 'neutral'} size="sm">
                                  {entry.required ? 'Required' : 'Optional'}
                                </Badge>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </CardBody>
              </Card>
            </aside>
          </div>

          <hr className="by-divider" />

          {/* Related Course Recommendations */}
          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '24px' }}>
            <div
              className="by-cluster"
              style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}
            >
              <div>
                <h2 className="by-type-h2">Related courses</h2>
                <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                  Continue building adjacent skills from the BEYORI catalogue.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('/courses')}>
                Browse All Courses
              </Button>
            </div>

            <div className="by-grid">
              {relatedCourses.map((rec) => (
                <div
                  key={rec.slug}
                  className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4"
                >
                  <CourseCard course={rec} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
