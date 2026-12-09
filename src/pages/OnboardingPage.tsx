import React, { useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Badge, BeyoriLogo, Button, ProgressBar, useToast } from '../design-system';
import { CATEGORIES, getCourseBySlug, getPathBySlug } from '../data/catalog';
import {
  EXPERIENCE_LEVEL_OPTIONS,
  LEARNER_ROLE_OPTIONS,
  LEARNING_GOAL_OPTIONS,
} from '../types/account';
import type {
  ExperienceLevel,
  LearnerRole,
  LearningGoal,
  OnboardingPreferences,
} from '../types/account';
import { useLearning } from '../context/LearningContext';
import { getPersonalizedRecommendations } from '../utils/recommendations';
import { CourseCard } from '../components/CourseCard';
import { Link, useRouter } from '../router/Router';
import './AuthPages.css';

const TOTAL_STEPS = 5;

export const OnboardingPage: React.FC = () => {
  const { location, navigate } = useRouter();
  const { pushToast } = useToast();
  const {
    isAuthenticated,
    learnerName,
    onboarding,
    hasCompletedOnboarding,
    pendingIntent,
    setPendingIntent,
    enrolCourse,
    enrolPathOnly,
    updateOnboarding,
    completeOnboarding,
  } = useLearning();

  const isEditing = location.params.get('edit') === '1';
  const editSnapshotRef = useRef<OnboardingPreferences | null>(null);

  useEffect(() => {
    if (isEditing && !editSnapshotRef.current) {
      editSnapshotRef.current = {
        ...onboarding,
        interests: [...onboarding.interests],
        goals: [...onboarding.goals],
      };
      if (onboarding.currentStep !== 1) {
        updateOnboarding({ currentStep: 1 });
      }
    }
  }, [isEditing]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/sign-in?returnTo=/onboarding', { replace: true });
      return;
    }
    if (hasCompletedOnboarding && !isEditing) {
      navigate(pendingIntent ? pendingIntent.returnTo : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, hasCompletedOnboarding, isEditing, pendingIntent, navigate]);

  const step = Math.min(TOTAL_STEPS, Math.max(1, onboarding.currentStep || 1));

  const setStep = (nextStep: number) => {
    const clamped = Math.min(TOTAL_STEPS, Math.max(1, nextStep));
    updateOnboarding({ currentStep: clamped });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const recommendations = useMemo(
    () => getPersonalizedRecommendations(onboarding),
    [onboarding]
  );

  if (!isAuthenticated) return null;

  const toggleInterest = (slug: string) => {
    const exists = onboarding.interests.includes(slug);
    const next = exists
      ? onboarding.interests.filter((item) => item !== slug)
      : [...onboarding.interests, slug];
    updateOnboarding({ interests: next });
  };

  const toggleGoal = (goal: LearningGoal) => {
    const exists = onboarding.goals.includes(goal);
    const next = exists
      ? onboarding.goals.filter((item) => item !== goal)
      : [...onboarding.goals, goal];
    updateOnboarding({ goals: next });
  };

  const selectRole = (role: LearnerRole) => {
    updateOnboarding({ role });
  };

  const selectExperience = (level: ExperienceLevel) => {
    updateOnboarding({ experienceLevel: level });
  };

  const handleCancelEdit = () => {
    if (editSnapshotRef.current) {
      updateOnboarding(editSnapshotRef.current);
    }
    navigate('/app/settings?tab=preferences');
  };

  const handleFinish = (skippedAll = false) => {
    const activeIntent = pendingIntent;
    completeOnboarding({ skipped: skippedAll });

    if (activeIntent) {
      if (activeIntent.type === 'course') {
        enrolCourse(activeIntent.slug);
        const courseTitle = getCourseBySlug(activeIntent.slug)?.title;
        pushToast({
          title: 'Enrolled in course',
          message: `Added "${courseTitle ?? 'your course'}" to My Learning.`,
          tone: 'success',
        });
      } else {
        enrolPathOnly(activeIntent.slug);
        const pathTitle = getPathBySlug(activeIntent.slug)?.title;
        pushToast({
          title: 'Learning path joined',
          message: `Joined "${pathTitle ?? 'your path'}". Individual courses inside remain independently selectable.`,
          tone: 'success',
        });
      }
      setPendingIntent(null);
      navigate(activeIntent.returnTo);
      return;
    }

    pushToast({
      title: isEditing
        ? 'Learning preferences updated'
        : skippedAll
          ? 'Onboarding skipped — defaults ready'
          : 'Your BEYORI preferences are saved',
      message: isEditing
        ? 'Your personalised recommendations now reflect your updated preferences.'
        : skippedAll
          ? 'You can personalise your interests and goals anytime from Profile & Settings.'
          : 'Your recommendations are ready whenever you explore.',
      tone: 'success',
    });

    navigate(isEditing ? '/app/settings?tab=preferences' : '/dashboard');
  };

  return (
    <div className="onboarding-shell">
      <a href="#onboarding-main" className="by-skip-link">
        Skip to onboarding step
      </a>

      <header className="onboarding-header">
        <div className="by-container onboarding-header__inner">
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex' }}>
            <BeyoriLogo variant="primary-dark" size="sm" />
          </Link>

          <div style={{ flex: '0 1 260px', width: '100%' }}>
            <ProgressBar
              label={`Step ${step} of ${TOTAL_STEPS}`}
              value={(step / TOTAL_STEPS) * 100}
              showValue={false}
              tone="forest"
              size="sm"
            />
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => (isEditing ? handleCancelEdit() : handleFinish(true))}
          >
            {isEditing ? 'Cancel' : 'Skip onboarding'}
          </Button>
        </div>
      </header>

      <main id="onboarding-main" className="onboarding-main">
        <div className="by-container">
          <div
            className={`onboarding-stage ${step === 5 ? 'onboarding-stage--wide' : ''}`.trim()}
          >
            {/* STEP 1 — About You */}
            {step === 1 && (
              <>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                  <Badge variant="lime" style={{ width: 'fit-content' }}>
                    Step 1 of 5 · About you
                  </Badge>
                  <h1 className="by-type-h1">
                    Welcome, {learnerName}. Which best describes you?
                  </h1>
                  <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                    Choose one option so we can tailor course pacing and recommendations.
                  </p>
                </div>

                <div
                  className="onboarding-option-grid onboarding-option-grid--2col"
                  role="radiogroup"
                  aria-label="Which best describes you?"
                >
                  {LEARNER_ROLE_OPTIONS.map((opt) => {
                    const selected = onboarding.role === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`onboarding-option ${
                          selected ? 'onboarding-option--selected' : ''
                        }`.trim()}
                        onClick={() => selectRole(opt.value)}
                      >
                        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '4px' }}>
                          <strong className="by-type-h4" style={{ color: 'inherit' }}>
                            {opt.label}
                          </strong>
                          <span className="by-type-small by-text-muted">{opt.description}</span>
                        </div>
                        <span className="onboarding-option__check" aria-hidden="true">
                          {selected && <Check size={14} strokeWidth={2.5} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="onboarding-actions">
                  <Button variant="ghost" onClick={() => setStep(2)}>
                    Skip this step
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                    onClick={() => setStep(2)}
                  >
                    Continue
                  </Button>
                </div>
              </>
            )}

            {/* STEP 2 — Interests */}
            {step === 2 && (
              <>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                  <Badge variant="lime" style={{ width: 'fit-content' }}>
                    Step 2 of 5 · Interests
                  </Badge>
                  <h1 className="by-type-h1">What would you like to explore?</h1>
                  <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                    Select as many subjects as you like. You can explore every subject on BEYORI
                    regardless of what you pick here.
                  </p>
                </div>

                <div
                  className="onboarding-option-grid onboarding-option-grid--2col"
                  role="group"
                  aria-label="Subjects to explore"
                >
                  {CATEGORIES.map((cat) => {
                    const selected = onboarding.interests.includes(cat.slug);
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        aria-pressed={selected}
                        className={`onboarding-option ${
                          selected ? 'onboarding-option--selected' : ''
                        }`.trim()}
                        onClick={() => toggleInterest(cat.slug)}
                      >
                        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '4px' }}>
                          <strong className="by-type-h4" style={{ color: 'inherit' }}>
                            {cat.name}
                          </strong>
                          <span className="by-type-small by-text-muted">
                            {cat.shortDescription}
                          </span>
                        </div>
                        <span className="onboarding-option__check" aria-hidden="true">
                          {selected && <Check size={14} strokeWidth={2.5} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="onboarding-actions">
                  <Button
                    variant="secondary"
                    leftIcon={<ArrowLeft size={16} strokeWidth={1.75} />}
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <div className="by-cluster">
                    <Button variant="ghost" onClick={() => setStep(3)}>
                      Skip this step
                    </Button>
                    <Button
                      variant="primary"
                      size="lg"
                      rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                      onClick={() => setStep(3)}
                    >
                      Continue
                      {onboarding.interests.length > 0
                        ? ` (${onboarding.interests.length} selected)`
                        : ''}
                    </Button>
                  </div>
                </div>
              </>
            )}

            {/* STEP 3 — Learning Goals */}
            {step === 3 && (
              <>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                  <Badge variant="lime" style={{ width: 'fit-content' }}>
                    Step 3 of 5 · Learning goals
                  </Badge>
                  <h1 className="by-type-h1">What would you like to achieve?</h1>
                  <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                    Select one or more goals that reflect what matters most right now.
                  </p>
                </div>

                <div
                  className="onboarding-option-grid onboarding-option-grid--2col"
                  role="group"
                  aria-label="Learning goals"
                >
                  {LEARNING_GOAL_OPTIONS.map((goal) => {
                    const selected = onboarding.goals.includes(goal.value);
                    return (
                      <button
                        key={goal.value}
                        type="button"
                        aria-pressed={selected}
                        className={`onboarding-option ${
                          selected ? 'onboarding-option--selected' : ''
                        }`.trim()}
                        onClick={() => toggleGoal(goal.value)}
                      >
                        <strong className="by-type-h4" style={{ color: 'inherit' }}>
                          {goal.label}
                        </strong>
                        <span className="onboarding-option__check" aria-hidden="true">
                          {selected && <Check size={14} strokeWidth={2.5} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="onboarding-actions">
                  <Button
                    variant="secondary"
                    leftIcon={<ArrowLeft size={16} strokeWidth={1.75} />}
                    onClick={() => setStep(2)}
                  >
                    Back
                  </Button>
                  <div className="by-cluster">
                    <Button variant="ghost" onClick={() => setStep(4)}>
                      Skip this step
                    </Button>
                    <Button
                      variant="primary"
                      size="lg"
                      rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                      onClick={() => setStep(4)}
                    >
                      Continue
                      {onboarding.goals.length > 0 ? ` (${onboarding.goals.length} selected)` : ''}
                    </Button>
                  </div>
                </div>
              </>
            )}

            {/* STEP 4 — Experience Level (Explicitly Optional) */}
            {step === 4 && (
              <>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                  <div className="by-cluster">
                    <Badge variant="lime">Step 4 of 5 · Experience level</Badge>
                    <Badge variant="neutral">Optional</Badge>
                  </div>
                  <h1 className="by-type-h1">
                    How would you describe your current experience?
                  </h1>
                  <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                    This helps us suggest starting courses at the right level—or skip if your
                    experience varies across subjects.
                  </p>
                </div>

                <div
                  className="onboarding-option-grid onboarding-option-grid--3col"
                  role="radiogroup"
                  aria-label="Current experience level"
                >
                  {EXPERIENCE_LEVEL_OPTIONS.map((opt) => {
                    const selected = onboarding.experienceLevel === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`onboarding-option ${
                          selected ? 'onboarding-option--selected' : ''
                        }`.trim()}
                        onClick={() => selectExperience(opt.value)}
                      >
                        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '4px' }}>
                          <strong className="by-type-h4" style={{ color: 'inherit' }}>
                            {opt.label}
                          </strong>
                          <span className="by-type-small by-text-muted">{opt.subtitle}</span>
                        </div>
                        <span className="onboarding-option__check" aria-hidden="true">
                          {selected && <Check size={14} strokeWidth={2.5} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="onboarding-actions">
                  <Button
                    variant="secondary"
                    leftIcon={<ArrowLeft size={16} strokeWidth={1.75} />}
                    onClick={() => setStep(3)}
                  >
                    Back
                  </Button>
                  <div className="by-cluster">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        updateOnboarding({ experienceLevel: undefined });
                        setStep(5);
                      }}
                    >
                      Skip this step
                    </Button>
                    <Button
                      variant="primary"
                      size="lg"
                      rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                      onClick={() => setStep(5)}
                    >
                      See My Recommendations
                    </Button>
                  </div>
                </div>
              </>
            )}

            {/* STEP 5 — Personalised Recommendations */}
            {step === 5 && (
              <>
                <div
                  className="by-cluster"
                  style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}
                >
                  <div
                    className="by-stack"
                    style={{ ['--by-stack-gap' as string]: '10px', maxWidth: '64ch' }}
                  >
                    <Badge variant="lime" style={{ width: 'fit-content' }}>
                      Step 5 of 5 · Tailored for you
                    </Badge>
                    <h1 className="by-type-h1">Your starting recommendations</h1>
                    <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                      Based on your interests, goals, and experience level, here are free courses
                      and guided paths to help you begin. You can open any item now or continue to
                      BEYORI.
                    </p>
                  </div>

                  <Button
                    variant="accent"
                    size="lg"
                    rightIcon={<ArrowRight size={18} strokeWidth={1.75} />}
                    onClick={() => handleFinish(false)}
                  >
                    Continue to BEYORI
                  </Button>
                </div>

                {/* Recommended Courses */}
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
                  <h2 className="by-type-h2">Recommended courses</h2>
                  <div className="by-grid">
                    {recommendations.courses.map(({ course, reason }) => (
                      <div
                        key={course.slug}
                        className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4 by-stack"
                        style={{ ['--by-stack-gap' as string]: '8px' }}
                      >
                        <span className="onboarding-rec-reason">
                          <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
                          <span>{reason}</span>
                        </span>
                        <div
                          onClick={(event) => {
                            if (
                              !event.metaKey &&
                              !event.ctrlKey &&
                              !event.shiftKey &&
                              !event.altKey &&
                              event.button === 0
                            ) {
                              completeOnboarding({ skipped: false });
                            }
                          }}
                          style={{ height: '100%' }}
                        >
                          <CourseCard course={course} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Learning Paths */}
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
                  <h2 className="by-type-h2">Recommended learning paths</h2>
                  <div className="by-grid">
                    {recommendations.paths.map(({ path, reason }) => (
                      <div
                        key={path.slug}
                        className="by-col-span-4 by-md-col-span-4 by-lg-col-span-6 by-stack"
                        style={{ ['--by-stack-gap' as string]: '8px' }}
                      >
                        <span className="onboarding-rec-reason">
                          <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
                          <span>{reason}</span>
                        </span>
                        <Link
                          to={`/paths/${path.slug}`}
                          className="path-catalog-card"
                          onClick={(event) => {
                            if (
                              !event.metaKey &&
                              !event.ctrlKey &&
                              !event.shiftKey &&
                              !event.altKey &&
                              event.button === 0
                            ) {
                              completeOnboarding({ skipped: false });
                            }
                          }}
                        >
                          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                            <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                              <Badge variant="forest">{path.level}</Badge>
                              <span className="by-type-caption by-text-muted">{path.accentLabel}</span>
                            </div>
                            <h3 className="by-type-h3">{path.title}</h3>
                            <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                              {path.description}
                            </p>
                          </div>
                          <div className="path-catalog-card__footer">
                            <span
                              className="by-cluster by-type-caption by-text-muted"
                              style={{ ['--by-cluster-gap' as string]: '12px' }}
                            >
                              <span className="by-cluster" style={{ ['--by-cluster-gap' as string]: '4px' }}>
                                <Layers size={14} strokeWidth={1.75} aria-hidden="true" />
                                {path.courses.length} courses
                              </span>
                              <span className="by-cluster" style={{ ['--by-cluster-gap' as string]: '4px' }}>
                                <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                                {path.estimatedDuration}
                              </span>
                            </span>
                            <span
                              className="by-cluster by-type-small"
                              style={{
                                ['--by-cluster-gap' as string]: '4px',
                                fontFamily: 'var(--by-font-display)',
                                fontWeight: 600,
                              }}
                            >
                              <span>Inspect Path</span>
                              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                            </span>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="onboarding-actions">
                  <Button
                    variant="secondary"
                    leftIcon={<ArrowLeft size={16} strokeWidth={1.75} />}
                    onClick={() => setStep(4)}
                  >
                    Edit Answers
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight size={18} strokeWidth={1.75} />}
                    onClick={() => handleFinish(false)}
                  >
                    Continue to BEYORI
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
