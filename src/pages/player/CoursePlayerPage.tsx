import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Download,
  FileText,
  Layers,
  ListChecks,
  PanelRightClose,
  PanelRightOpen,
  Pencil,
  PlayCircle,
  Send,
  Sparkles,
  StickyNote,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  Badge,
  BeyoriMark,
  Button,
  Card,
  CardBody,
  EmptyState,
  IconButton,
  Input,
  Modal,
  ProgressBar,
  useToast,
} from '../../design-system';
import {
  getCourseBySlug,
  getPathsContainingCourse,
  getRelatedCourses,
} from '../../data/catalog';
import { getCourseCurriculum } from '../../data/courseContent';
import type { LessonResource, PlayerLessonItem } from '../../data/courseContent';
import { useLearning } from '../../context/LearningContext';
import {
  formatDisplayDate,
  formatRelativeDate,
  getCourseProgressMetrics,
  getPathProgressMetrics,
} from '../../utils/learningMetrics';
import { Link, useRouter } from '../../router/Router';
import { VideoLessonView } from './VideoLessonView';
import { ReadingLessonView } from './ReadingLessonView';
import { ActivityLessonView } from './ActivityLessonView';
import { AssessmentLessonView } from './AssessmentLessonView';
import type { AssessmentFooterState } from './AssessmentLessonView';
import './CoursePlayer.css';

const CONTEXTUAL_PROMPTS = [
  'Can you explain this concept more simply?',
  'Give me an example of this.',
  'What should I focus on in this lesson?',
  'Help me revise what I have learned.',
];

function downloadResourceFile(resource: LessonResource): void {
  const blob = new Blob([resource.content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = resource.fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildLessonContextualReply(
  question: string,
  courseTitle: string,
  lesson: PlayerLessonItem,
  courseOutcomes: string[],
  courseSkills: string[]
): string {
  const q = question.toLowerCase();
  const keyText =
    lesson.reading?.keyConcept.body ??
    lesson.video?.summary ??
    lesson.activity?.prompt ??
    lesson.assessment?.instructions ??
    lesson.description;

  if (q.includes('simpl') || q.includes('explain')) {
    return `In plain terms, "${lesson.title}" focuses on one practical idea inside ${courseTitle}: ${keyText} Break it down into small steps—clarity of structure first, details second.`;
  }
  if (q.includes('example')) {
    const skill = courseSkills[0] ?? courseTitle;
    return `Here is a quick practical way to picture "${lesson.title}": imagine applying ${skill} to a real team handoff. Start by writing down your constraints, test one small scenario against the objective ("${
      courseOutcomes[0] ?? lesson.description
    }"), and verify the result before moving on.`;
  }
  if (q.includes('focus')) {
    return `For "${lesson.title}" (${lesson.duration}), focus on three things: (1) ${lesson.description}, (2) how it connects to ${courseSkills
      .slice(0, 2)
      .join(' and ')}, and (3) ${
      lesson.kind === 'assessment'
        ? 'reading each question carefully before submitting.'
        : lesson.kind === 'activity'
          ? 'writing a concrete, specific response rather than generic theory.'
          : 'jotting down 1–2 takeaways in your Lesson Notes below.'
    }`;
  }
  if (q.includes('revise') || q.includes('recap') || q.includes('summary')) {
    return `Quick revision for "${lesson.title}":\n• Core idea: ${keyText}\n• Target outcome: ${
      courseOutcomes[0] ?? lesson.description
    }\n• Quick self-check: Can you explain this concept to a classmate in two sentences without looking at the page?`;
  }
  return `Regarding "${lesson.title}" in ${courseTitle}: ${keyText} Try pairing this lesson with the course’s core skills (${courseSkills
    .slice(0, 3)
    .join(', ')}) and save any key reminders in your private lesson notes.`;
}

const LessonKindIcon: React.FC<{ kind: PlayerLessonItem['kind'] }> = ({ kind }) => {
  switch (kind) {
    case 'video':
      return <PlayCircle size={15} strokeWidth={1.75} aria-hidden="true" />;
    case 'activity':
      return <Wrench size={15} strokeWidth={1.75} aria-hidden="true" />;
    case 'assessment':
      return <ClipboardCheck size={15} strokeWidth={1.75} aria-hidden="true" />;
    default:
      return <BookOpen size={15} strokeWidth={1.75} aria-hidden="true" />;
  }
};

export const CoursePlayerPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { location, navigate } = useRouter();
  const { pushToast } = useToast();
  const {
    isAuthenticated,
    hasCompletedOnboarding,
    courseEnrolments,
    pathEnrolments,
    certificates,
    lessonNotes,
    getCourseEnrolment,
    enrolCourse,
    enrolPathOnly,
    setPendingIntent,
    setLastAccessedLesson,
    completeLesson,
    submitActivity,
    submitAssessmentAttempt,
    resetAssessmentAttempts,
    saveLessonNote,
    deleteLessonNote,
    toggleLessonBookmark,
    isLessonBookmarked,
  } = useLearning();

  const course = getCourseBySlug(slug);
  const curriculum = getCourseCurriculum(slug);
  const enrolment = getCourseEnrolment(slug);

  // Redirect unauthenticated users cleanly preserving destination
  useEffect(() => {
    if (!isAuthenticated) {
      const returnTo = `/courses/${slug}`;
      setPendingIntent({ type: 'course', slug, returnTo });
      navigate(
        `/sign-in?returnTo=${encodeURIComponent(returnTo)}&intent=${encodeURIComponent(
          `enrol-course:${slug}`
        )}`
      );
      return;
    }
    if (!hasCompletedOnboarding) {
      navigate('/onboarding');
    }
  }, [isAuthenticated, hasCompletedOnboarding, slug, navigate, setPendingIntent]);

  // Determine initial active lesson (URL ?lesson= > saved lastLessonId > first incomplete > first lesson)
  const requestedLessonId = location.params.get('lesson');
  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    if (!curriculum) return '0:0';
    if (requestedLessonId && curriculum.allLessons.some((l) => l.id === requestedLessonId)) {
      return requestedLessonId;
    }
    if (
      enrolment?.lastLessonId &&
      curriculum.allLessons.some((l) => l.id === enrolment.lastLessonId)
    ) {
      return enrolment.lastLessonId;
    }
    const firstIncomplete = curriculum.allLessons.find(
      (l) => !enrolment?.completedLessonIds.includes(l.id)
    );
    return firstIncomplete?.id ?? curriculum.allLessons[0]?.id ?? '0:0';
  });

  useEffect(() => {
    if (!curriculum) return;
    if (requestedLessonId && curriculum.allLessons.some((l) => l.id === requestedLessonId)) {
      setActiveLessonId(requestedLessonId);
    }
  }, [requestedLessonId, curriculum]);

  // Save resume position on lesson view WITHOUT ever auto-completing
  useEffect(() => {
    if (isAuthenticated && enrolment && activeLessonId) {
      setLastAccessedLesson(slug, activeLessonId);
    }
  }, [isAuthenticated, Boolean(enrolment), slug, activeLessonId, setLastAccessedLesson]);

  const [mobileCurriculumOpen, setMobileCurriculumOpen] = useState(false);
  const [desktopSidebarVisible, setDesktopSidebarVisible] = useState(true);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [completionModalOpen, setCompletionModalOpen] = useState(false);
  const [assessmentFooterState, setAssessmentFooterState] = useState<AssessmentFooterState>({
    reviewMode: false,
    allAnswered: false,
    hasPassed: false,
  });

  // Notes state
  const [noteInput, setNoteInput] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // Contextual AI Tutor state
  const [tutorMessages, setTutorMessages] = useState<
    Array<{ id: string; role: 'user' | 'assistant'; text: string }>
  >([]);
  const [tutorInput, setTutorInput] = useState('');
  const tutorScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTutorMessages([]);
    setNoteInput('');
    setEditingNoteId(null);
  }, [activeLessonId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (tutorOpen) setTutorOpen(false);
        if (mobileCurriculumOpen) setMobileCurriculumOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [tutorOpen, mobileCurriculumOpen]);

  useEffect(() => {
    if (!tutorOpen) return;
    window.requestAnimationFrame(() => {
      if (tutorScrollRef.current) {
        tutorScrollRef.current.scrollTop = tutorScrollRef.current.scrollHeight;
      }
    });
  }, [tutorMessages, tutorOpen]);

  const metrics = useMemo(() => {
    if (!course) return null;
    return getCourseProgressMetrics(course, enrolment);
  }, [course, enrolment]);

  if (!isAuthenticated || !hasCompletedOnboarding) return null;

  if (!course || !curriculum || !metrics) {
    return (
      <div className="by-container" style={{ paddingBlock: 64 }}>
        <EmptyState
          title="Course not found"
          description="We could not locate this course in the BEYORI catalogue."
          primaryAction={
            <Button variant="primary" onClick={() => navigate('/app/learning')}>
              Back to My Learning
            </Button>
          }
        />
      </div>
    );
  }

  // Enrolment Gate: Authenticated learners must independently enrol before accessing full course content
  if (!enrolment) {
    return (
      <div className="by-container" style={{ paddingBlock: 64, maxWidth: 680 }}>
        <Card padding="lg">
          <CardBody>
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '18px' }}>
              <Badge variant="lime" style={{ width: 'fit-content' }}>
                Enrolment Required
              </Badge>
              <h1 className="by-type-h2">{course.title}</h1>
              <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                Enrol independently in this course to unlock full lessons, practical exercises,
                downloadable worksheets, quizzes, and progress tracking.
              </p>
              <div className="by-cluster">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                  onClick={() => {
                    enrolCourse(course.slug);
                    pushToast({
                      title: 'Enrolled in course',
                      message: `Welcome to "${course.title}".`,
                      tone: 'success',
                    });
                  }}
                >
                  Enrol for Free &amp; Start Learning
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate(`/courses/${course.slug}`)}
                >
                  View Course Details
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  const activeIdx = Math.max(
    0,
    curriculum.allLessons.findIndex((l) => l.id === activeLessonId)
  );
  const activeLesson = curriculum.allLessons[activeIdx] ?? curriculum.allLessons[0];
  const prevLesson = activeIdx > 0 ? curriculum.allLessons[activeIdx - 1] : null;
  const nextLesson =
    activeIdx < curriculum.allLessons.length - 1
      ? curriculum.allLessons[activeIdx + 1]
      : null;

  const isCurrentLessonDone = enrolment.completedLessonIds.includes(activeLesson.id);
  const bookmarked = isLessonBookmarked(course.slug, activeLesson.id);
  const currentLessonNotes = lessonNotes.filter(
    (n) => n.courseSlug === course.slug && n.lessonId === activeLesson.id
  );

  const courseCert = certificates.find((c) => c.courseSlug === course.slug);
  const joinedRelatedPaths = getPathsContainingCourse(course.slug).filter((p) =>
    pathEnrolments.some((pe) => pe.pathSlug === p.slug)
  );
  const relatedNextCourses = getRelatedCourses(course, 2);

  const selectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setMobileCurriculumOpen(false);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleNextLesson = () => {
    const canAutoComplete =
      (activeLesson.kind === 'video' || activeLesson.kind === 'reading') &&
      !isCurrentLessonDone;

    if (canAutoComplete) {
      const res = completeLesson(
        course.slug,
        activeLesson.id,
        activeLesson.durationMinutes,
        activeLesson.title
      );
      if (res.courseJustCompleted) {
        setCompletionModalOpen(true);
        return;
      }
      if (res.newlyCompleted) {
        pushToast({
          title: 'Lesson completed',
          message: nextLesson ? `Moved on to "${nextLesson.title}".` : 'Progress saved.',
          tone: 'success',
        });
      }
    }

    if (nextLesson) {
      selectLesson(nextLesson.id);
    }
  };

  const handleActivitySubmit = (responseText: string) => {
    const res = submitActivity(
      course.slug,
      activeLesson.id,
      responseText,
      activeLesson.durationMinutes,
      activeLesson.title
    );
    if (res.courseJustCompleted) {
      setCompletionModalOpen(true);
    } else {
      pushToast({
        title: 'Activity submitted & marked complete',
        message: 'Your response is saved and course progress has been updated.',
        tone: 'success',
      });
    }
  };

  const handleAssessmentSubmit = (
    attempt: Parameters<typeof submitAssessmentAttempt>[2]
  ) => {
    const res = submitAssessmentAttempt(
      course.slug,
      activeLesson.id,
      attempt,
      activeLesson.durationMinutes,
      activeLesson.title
    );
    if (res.courseJustCompleted) {
      setCompletionModalOpen(true);
    } else if (attempt.passed) {
      pushToast({
        title: `Assessment passed (${attempt.scorePct}%)`,
        message: 'Your score has been recorded and progress updated.',
        tone: 'success',
      });
    }
  };

  const handleBookmarkClick = () => {
    const added = toggleLessonBookmark(
      course.slug,
      activeLesson.id,
      activeLesson.title,
      course.title
    );
    pushToast({
      title: added ? 'Lesson bookmarked' : 'Bookmark removed',
      message: added
        ? 'Accessible anytime under Bookmarks in My Learning.'
        : undefined,
      tone: 'info',
    });
  };

  const handleSaveNote = (event: React.FormEvent) => {
    event.preventDefault();
    if (!noteInput.trim()) return;
    saveLessonNote(course.slug, activeLesson.id, noteInput, editingNoteId ?? undefined);
    setNoteInput('');
    setEditingNoteId(null);
    pushToast({
      title: editingNoteId ? 'Note updated' : 'Note saved',
      tone: 'success',
    });
  };

  const handleAskTutor = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    const reply = buildLessonContextualReply(
      trimmed,
      course.title,
      activeLesson,
      course.outcomes,
      course.skills
    );
    setTutorMessages((prev) => [
      ...prev,
      { id: `tu_${Date.now()}`, role: 'user', text: trimmed },
      { id: `ta_${Date.now() + 1}`, role: 'assistant', text: reply },
    ]);
    setTutorInput('');
  };

  return (
    <div className="player-shell">
      <a href="#player-lesson-main" className="by-skip-link">
        Skip to active lesson
      </a>

      {/* Top Player Navigation */}
      <header className="player-topbar by-surface-dark" data-surface="dark">
        <div className="player-topbar__left">
          <Link
            to="/dashboard"
            aria-label="BEYORI overview"
            className="player-topbar__brand"
          >
            <BeyoriMark variant="primary-light" framed={false} size={28} />
          </Link>

          <span
            className="player-topbar__divider player-topbar__divider--brand"
            aria-hidden="true"
          />

          <Button
            variant="ghost"
            size="sm"
            className="player-topbar__back"
            leftIcon={<ArrowLeft size={15} strokeWidth={1.75} />}
            onClick={() => navigate('/app/learning')}
          >
            My Learning
          </Button>

          <span
            className="player-topbar__divider player-topbar__divider--title"
            aria-hidden="true"
          />

          <p className="player-topbar__title">{course.title}</p>
        </div>

        <div className="player-topbar__right">
          <div className="player-topbar__progress">
            <ProgressBar
              value={metrics.percentage}
              tone={metrics.status === 'completed' ? 'lime' : 'lime'}
              size="sm"
              showValue={false}
            />
            <span
              className="by-type-caption"
              style={{
                color: 'var(--by-brand-electric-lime)',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              {metrics.percentage}%
            </span>
          </div>

          <Button
            variant={tutorOpen ? 'accent' : 'secondary'}
            size="sm"
            className="player-topbar__action-btn"
            aria-label="AI Helper"
            aria-expanded={tutorOpen}
            leftIcon={<Sparkles size={14} strokeWidth={1.75} />}
            onClick={() => setTutorOpen((prev) => !prev)}
          >
            <span className="player-topbar__btn-label">AI Helper</span>
          </Button>

          {/* Desktop Sidebar Collapse Toggle (>= 1080px only) */}
          <span className="player-topbar__desktop-toggle">
            <IconButton
              variant="secondary"
              size="sm"
              aria-label={desktopSidebarVisible ? 'Hide curriculum sidebar' : 'Show curriculum sidebar'}
              aria-expanded={desktopSidebarVisible}
              icon={
                desktopSidebarVisible ? (
                  <PanelRightClose size={17} strokeWidth={1.75} />
                ) : (
                  <PanelRightOpen size={17} strokeWidth={1.75} />
                )
              }
              onClick={() => setDesktopSidebarVisible((v) => !v)}
            />
          </span>

          {/* Mobile/Tablet Curriculum Drawer Trigger (< 1080px) */}
          <span className="player-topbar__mobile-toggle">
            <Button
              variant="secondary"
              size="sm"
              className="player-topbar__action-btn"
              aria-label="Curriculum"
              aria-expanded={mobileCurriculumOpen}
              leftIcon={<ListChecks size={15} strokeWidth={1.75} />}
              onClick={() => setMobileCurriculumOpen(true)}
            >
              <span className="player-topbar__btn-label">Curriculum</span>
            </Button>
          </span>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="player-workspace">
        <main id="player-lesson-main" className="player-main">
          <div className="player-content-inner">
            {/* Lesson Header */}
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
              <div className="by-cluster" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                  <Badge variant="forest">
                    Module 0{activeLesson.moduleIndex + 1}
                  </Badge>
                  <Badge variant="neutral">
                    {activeLesson.kind === 'video'
                      ? 'Video Lesson'
                      : activeLesson.kind === 'activity'
                        ? 'Practical Activity'
                        : activeLesson.kind === 'assessment'
                          ? 'Assessment'
                          : 'Reading'}
                  </Badge>
                  {!activeLesson.required && <Badge variant="sage">Optional</Badge>}
                  {isCurrentLessonDone && (
                    <Badge
                      variant="success"
                      icon={<CheckCircle2 size={13} strokeWidth={2} />}
                    >
                      Completed
                    </Badge>
                  )}
                </div>

                <Button
                  variant={bookmarked ? 'accent' : 'secondary'}
                  size="sm"
                  aria-pressed={bookmarked}
                  leftIcon={
                    bookmarked ? (
                      <BookmarkCheck size={15} strokeWidth={1.75} />
                    ) : (
                      <Bookmark size={15} strokeWidth={1.75} />
                    )
                  }
                  onClick={handleBookmarkClick}
                >
                  {bookmarked ? 'Bookmarked' : 'Bookmark'}
                </Button>
              </div>

              <h1 className="by-type-h1">{activeLesson.title}</h1>
              <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                {activeLesson.description} · Estimated {activeLesson.duration}
              </p>
            </div>

            {/* Active Lesson Renderer */}
            {activeLesson.kind === 'video' && (
              <VideoLessonView course={course} lesson={activeLesson} />
            )}
            {activeLesson.kind === 'reading' && (
              <ReadingLessonView lesson={activeLesson} />
            )}
            {activeLesson.kind === 'activity' && (
              <ActivityLessonView
                key={`${course.slug}-${activeLesson.id}`}
                courseSlug={course.slug}
                lesson={activeLesson}
                existingSubmission={enrolment.activitySubmissions?.[activeLesson.id]}
                isCompleted={isCurrentLessonDone}
                onSubmitActivity={handleActivitySubmit}
              />
            )}
            {activeLesson.kind === 'assessment' && (
              <AssessmentLessonView
                key={`${course.slug}-${activeLesson.id}`}
                lesson={activeLesson}
                attempts={enrolment.assessmentAttempts?.[activeLesson.id] ?? []}
                formId="player-assessment-form"
                hideInlineSubmit
                onFooterStateChange={setAssessmentFooterState}
                onSubmitAttempt={handleAssessmentSubmit}
                onResetAttempts={() => {
                  resetAssessmentAttempts(course.slug, activeLesson.id);
                  pushToast({
                    title: 'Assessment attempts reset',
                    message: 'Review the course lessons and retake the assessment when ready.',
                    tone: 'info',
                  });
                }}
              />
            )}

            {/* Supporting Resources */}
            {activeLesson.resources.length > 0 && (
              <section className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                <h2 className="by-type-h3">Resources &amp; supporting materials</h2>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                  {activeLesson.resources.map((res) => (
                    <div key={res.id} className="player-resource-item">
                      <div className="by-cluster" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                        <FileText
                          size={18}
                          strokeWidth={1.75}
                          style={{ color: 'var(--by-brand-deep-forest)', flexShrink: 0, marginTop: 2 }}
                          aria-hidden="true"
                        />
                        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '2px' }}>
                          <span className="by-type-small" style={{ fontWeight: 500 }}>
                            {res.title}
                          </span>
                          <span className="by-type-caption by-text-muted">
                            {res.fileType} · {res.description}
                          </span>
                        </div>
                      </div>
                      <div>
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Download size={14} strokeWidth={1.75} />}
                          onClick={() => {
                            downloadResourceFile(res);
                            pushToast({
                              title: 'Resource downloaded',
                              message: res.fileName,
                              tone: 'success',
                            });
                          }}
                        >
                          Download
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Private Lesson Notes (Shown on reading, video, and practical activity lessons) */}
            {activeLesson.kind !== 'assessment' && (
            <section className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
              <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                <StickyNote size={18} strokeWidth={1.75} aria-hidden="true" />
                <h2 className="by-type-h3">My lesson notes</h2>
                <Badge variant="neutral">{currentLessonNotes.length}</Badge>
              </div>

              <Card padding="md">
                <CardBody>
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
                    <form
                      onSubmit={handleSaveNote}
                      className="by-stack"
                      style={{ ['--by-stack-gap' as string]: '10px' }}
                    >
                      <textarea
                        rows={3}
                        className="player-textarea"
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        placeholder="Write a private note or takeaway for this lesson…"
                        aria-label="Lesson note content"
                      />
                      <div className="by-cluster">
                        <Button type="submit" variant="primary" size="sm">
                          {editingNoteId ? 'Update Note' : 'Save Note'}
                        </Button>
                        {editingNoteId && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingNoteId(null);
                              setNoteInput('');
                            }}
                          >
                            Cancel Edit
                          </Button>
                        )}
                      </div>
                    </form>

                    {currentLessonNotes.length > 0 && (
                      <ul className="page-module-list">
                        {currentLessonNotes.map((note) => (
                          <li key={note.id} className="page-module-row" style={{ alignItems: 'flex-start' }}>
                            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '4px', flex: 1 }}>
                              <p className="by-type-small" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                                {note.content}
                              </p>
                              <span className="by-type-caption by-text-muted">
                                Saved {formatRelativeDate(note.updatedAt)}
                              </span>
                            </div>
                            <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '4px' }}>
                              <IconButton
                                variant="ghost"
                                size="sm"
                                aria-label="Edit note"
                                icon={<Pencil size={14} strokeWidth={1.75} />}
                                onClick={() => {
                                  setEditingNoteId(note.id);
                                  setNoteInput(note.content);
                                }}
                              />
                              <IconButton
                                variant="ghost"
                                size="sm"
                                aria-label="Delete note"
                                icon={<Trash2 size={14} strokeWidth={1.75} />}
                                onClick={() => {
                                  if (editingNoteId === note.id) {
                                    setEditingNoteId(null);
                                    setNoteInput('');
                                  }
                                  deleteLessonNote(note.id);
                                  pushToast({ title: 'Note deleted', tone: 'neutral' });
                                }}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </CardBody>
              </Card>
            </section>
            )}

            {/* Prev/Next Footer Controls */}
            <footer className="player-nav-footer">
              <Button
                variant="secondary"
                disabled={!prevLesson}
                leftIcon={<ArrowLeft size={15} strokeWidth={1.75} />}
                onClick={() => prevLesson && selectLesson(prevLesson.id)}
              >
                Previous Lesson
              </Button>

              <div className="by-cluster">
                {activeLesson.kind === 'assessment' && !assessmentFooterState.reviewMode ? (
                  <Button
                    type="submit"
                    form="player-assessment-form"
                    variant="primary"
                    disabled={!assessmentFooterState.allAnswered}
                  >
                    Submit Assessment
                  </Button>
                ) : activeLesson.kind === 'assessment' &&
                  assessmentFooterState.reviewMode &&
                  assessmentFooterState.hasPassed &&
                  metrics.status === 'completed' &&
                  !nextLesson ? (
                  <Button
                    variant="primary"
                    onClick={() => setCompletionModalOpen(true)}
                  >
                    Finish Course
                  </Button>
                ) : metrics.status === 'completed' && !nextLesson ? (
                  <Button
                    variant="primary"
                    leftIcon={<Award size={16} strokeWidth={1.75} />}
                    onClick={() => setCompletionModalOpen(true)}
                  >
                    View Completion Summary
                  </Button>
                ) : !nextLesson &&
                  (activeLesson.kind === 'video' || activeLesson.kind === 'reading') &&
                  !isCurrentLessonDone ? (
                  <Button
                    variant="accent"
                    rightIcon={<CheckCircle2 size={16} strokeWidth={1.75} />}
                    onClick={handleNextLesson}
                  >
                    Finish Lesson
                  </Button>
                ) : !nextLesson ? (
                  (() => {
                    const nextIncompleteRequired = curriculum.requiredLessons.find(
                      (l) => l.id !== activeLesson.id && !enrolment.completedLessonIds.includes(l.id)
                    );
                    if (nextIncompleteRequired) {
                      return (
                        <Button
                          variant="accent"
                          rightIcon={<ArrowRight size={15} strokeWidth={1.75} />}
                          onClick={() => selectLesson(nextIncompleteRequired.id)}
                        >
                          Go to Remaining Lesson
                        </Button>
                      );
                    }
                    return (
                      <span className="by-type-caption by-text-muted">
                        {activeLesson.kind === 'assessment'
                          ? 'Pass the assessment above to complete this course.'
                          : 'Submit the activity above to complete this course.'}
                      </span>
                    );
                  })()
                ) : (
                  <Button
                    variant="primary"
                    rightIcon={<ArrowRight size={15} strokeWidth={1.75} />}
                    onClick={handleNextLesson}
                  >
                    Next Lesson
                  </Button>
                )}
              </div>
            </footer>
          </div>
        </main>

        {/* Mobile Curriculum Backdrop */}
        {mobileCurriculumOpen && (
          <div
            className="player-curriculum__backdrop"
            onClick={() => setMobileCurriculumOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Collapsible Curriculum Sidebar */}
        <aside
          aria-label="Course curriculum"
          className={[
            'player-curriculum',
            mobileCurriculumOpen ? 'player-curriculum--open' : '',
            !desktopSidebarVisible ? 'player-curriculum--desktop-hidden' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div className="player-curriculum__head">
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '2px' }}>
              <strong className="by-type-small">Course Curriculum</strong>
              <span className="by-type-caption by-text-muted">
                {metrics.completedRequiredLessons} of {metrics.requiredLessons} required items done ({metrics.percentage}%)
              </span>
            </div>
            {mobileCurriculumOpen && (
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Close curriculum drawer"
                icon={<X size={18} strokeWidth={1.75} />}
                onClick={() => setMobileCurriculumOpen(false)}
              />
            )}
          </div>

          <div className="player-curriculum__scroll">
            {curriculum.modules.map((mod) => {
              const reqLessons = mod.lessons.filter((l) => l.required);
              const doneInMod = mod.lessons.filter((l) =>
                enrolment.completedLessonIds.includes(l.id)
              ).length;
              const modComplete =
                reqLessons.length > 0 &&
                reqLessons.every((l) => enrolment.completedLessonIds.includes(l.id));

              return (
                <div key={mod.title}>
                  <div className="player-mod-header">
                    <span>
                      0{mod.index + 1}. {mod.title}
                    </span>
                    <Badge variant={modComplete ? 'success' : 'neutral'} size="sm">
                      {doneInMod}/{mod.lessons.length}
                    </Badge>
                  </div>

                  {mod.lessons.map((item) => {
                    const done = enrolment.completedLessonIds.includes(item.id);
                    const isActive = item.id === activeLesson.id;
                    const itemBookmarked = isLessonBookmarked(course.slug, item.id);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={isActive ? 'step' : undefined}
                        className={`player-lesson-btn ${
                          isActive ? 'player-lesson-btn--active' : ''
                        }`.trim()}
                        onClick={() => selectLesson(item.id)}
                      >
                        <span
                          className={`player-lesson-status-icon ${
                            done ? 'player-lesson-status-icon--done' : ''
                          }`.trim()}
                        >
                          {done ? (
                            <CheckCircle2 size={16} strokeWidth={2} aria-label="Completed" />
                          ) : (
                            <Circle size={16} strokeWidth={1.75} aria-label="Incomplete" />
                          )}
                        </span>

                        <div
                          className="by-stack"
                          style={{ ['--by-stack-gap' as string]: '4px', flex: 1, minWidth: 0 }}
                        >
                          <span
                            className="by-type-small"
                            style={{ fontWeight: isActive ? 600 : 400 }}
                          >
                            {item.title}
                          </span>
                          <span
                            className="by-cluster by-type-caption by-text-muted"
                            style={{ ['--by-cluster-gap' as string]: '6px' }}
                          >
                            <LessonKindIcon kind={item.kind} />
                            <span>{item.duration}</span>
                            {!item.required && <span>· Optional</span>}
                            {itemBookmarked && <span>· Saved</span>}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Contextual AI Learning Companion Drawer (Non-Obstructive) */}
        {tutorOpen && (
          <>
            <div
              className="player-curriculum__backdrop"
              onClick={() => setTutorOpen(false)}
              aria-hidden="true"
            />
            <aside className="player-tutor-drawer" aria-label="Contextual AI Learning Companion">
            <div className="player-curriculum__head">
              <div
                className="by-stack"
                style={{ ['--by-stack-gap' as string]: '2px', minWidth: 0, flex: 1 }}
              >
                <h2 className="by-type-small" style={{ margin: 0, fontWeight: 600 }}>
                  Lesson AI Companion
                </h2>
                <span
                  className="by-type-caption by-text-muted"
                  style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {activeLesson.title}
                </span>
              </div>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Close AI Companion drawer"
                icon={<X size={18} strokeWidth={1.75} />}
                onClick={() => setTutorOpen(false)}
              />
            </div>

            <div
              ref={tutorScrollRef}
              aria-live="polite"
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
                {CONTEXTUAL_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="player-tutor-prompt"
                    onClick={() => handleAskTutor(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {tutorMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`companion-turn companion-turn--${msg.role}`}
                  style={{ gap: 0 }}
                >
                  <div
                    className={`companion-bubble companion-bubble--${msg.role}`}
                    style={{ whiteSpace: 'pre-wrap' }}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form
              className="companion-composer"
              onSubmit={(e) => {
                e.preventDefault();
                handleAskTutor(tutorInput);
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <Input
                  size="sm"
                  value={tutorInput}
                  onChange={(e) => setTutorInput(e.target.value)}
                  placeholder="Ask about this lesson…"
                  aria-label="Ask about this lesson"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                leftIcon={<Send size={13} strokeWidth={1.75} />}
              >
                Ask
              </Button>
            </form>
          </aside>
          </>
        )}
      </div>

      {/* Restrained Course Completion Experience Modal */}
      <Modal
        open={completionModalOpen}
        onClose={() => setCompletionModalOpen(false)}
        title="Course Completed"
        description={`You satisfied every completion requirement for ${course.title}.`}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCompletionModalOpen(false)}>
              Stay in Course
            </Button>
            {courseCert && (
              <Button
                variant="accent"
                leftIcon={<Award size={16} strokeWidth={1.75} />}
                onClick={() => {
                  setCompletionModalOpen(false);
                  navigate('/app/achievements');
                }}
              >
                View Certificate
              </Button>
            )}
            <Button
              variant="primary"
              onClick={() => {
                setCompletionModalOpen(false);
                navigate('/dashboard');
              }}
            >
              Back to Overview
            </Button>
          </>
        }
      >
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
          <div className="player-complete-status" role="status">
            <CheckCircle2
              size={22}
              strokeWidth={2}
              style={{ flexShrink: 0, marginTop: 2, color: 'var(--by-brand-deep-forest)' }}
            />
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '4px' }}>
              <strong style={{ color: 'var(--by-text-primary)' }}>
                Well done! You completed {course.title}.
              </strong>
              <span className="by-type-caption" style={{ color: 'var(--by-text-primary)' }}>
                Completed on{' '}
                {formatDisplayDate(enrolment.completedAt ?? new Date().toISOString())}
                {courseCert
                  ? ` · Certificate ${courseCert.referenceCode} is ready in Achievements & Certificates.`
                  : ' · Your progress and milestones have been updated.'}
              </span>
            </div>
          </div>

          {/* Updated Joined Learning Paths Integration */}
          {joinedRelatedPaths.length > 0 && (
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
              <h3 className="by-type-h4">Updated learning path progress</h3>
              {joinedRelatedPaths.map((p) => {
                const pathMetrics = getPathProgressMetrics(p, courseEnrolments);
                const nextCourse = pathMetrics.nextRecommendedCourse;
                const nextEnrolled = nextCourse
                  ? Boolean(getCourseEnrolment(nextCourse.slug))
                  : false;

                return (
                  <Card key={p.slug} variant="subtle" padding="md">
                    <CardBody>
                      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                        <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                          <strong className="by-type-small">{p.title}</strong>
                          <Badge variant={pathMetrics.isCompleted ? 'success' : 'forest'}>
                            {pathMetrics.completedRequired}/{pathMetrics.requiredCourses} required
                            done
                          </Badge>
                        </div>

                        <ProgressBar
                          value={pathMetrics.percentage}
                          tone={pathMetrics.isCompleted ? 'success' : 'forest'}
                          size="sm"
                        />

                        {nextCourse && (
                          <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                            <span className="by-type-caption by-text-muted-on-mist">
                              Next recommended: <strong>{nextCourse.title}</strong>
                            </span>
                            {nextEnrolled ? (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => {
                                  setCompletionModalOpen(false);
                                  navigate(`/learn/${nextCourse.slug}`);
                                }}
                              >
                                Start Next Course
                              </Button>
                            ) : (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => {
                                  enrolCourse(nextCourse.slug);
                                  setCompletionModalOpen(false);
                                  navigate(`/learn/${nextCourse.slug}`);
                                }}
                              >
                                Enrol &amp; Start Next Course
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </CardBody>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Related Next Course / Path Recommendation */}
          {joinedRelatedPaths.length === 0 && relatedNextCourses.length > 0 && (
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
              <h3 className="by-type-h4">Recommended courses</h3>
              {relatedNextCourses.map((rec) => (
                <div key={rec.slug} className="page-module-row">
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '2px' }}>
                    <strong className="by-type-small">{rec.title}</strong>
                    <span className="by-type-caption by-text-muted">
                      {rec.categoryLabel} · {rec.level} · {rec.duration}
                    </span>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setCompletionModalOpen(false);
                      navigate(`/courses/${rec.slug}`);
                    }}
                  >
                    View Course
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Option to join related learning path if not already joined */}
          {joinedRelatedPaths.length === 0 &&
            getPathsContainingCourse(course.slug).length > 0 && (
              <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                <span className="by-cluster by-type-small">
                  <Layers size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    Continue in{' '}
                    <strong>{getPathsContainingCourse(course.slug)[0].title}</strong>
                  </span>
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const targetPath = getPathsContainingCourse(course.slug)[0];
                    enrolPathOnly(targetPath.slug);
                    setCompletionModalOpen(false);
                    navigate(`/paths/${targetPath.slug}`);
                  }}
                >
                  Join Path
                </Button>
              </div>
            )}
        </div>
      </Modal>
    </div>
  );
};
