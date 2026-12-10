import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Circle,
  ClipboardCheck,
  RotateCcw,
  Square,
} from 'lucide-react';
import { Badge, Button, Card, CardBody } from '../../design-system';
import type { PlayerLessonItem } from '../../data/courseContent';
import type { AssessmentAttemptRecord } from '../../types/account';

export interface AssessmentFooterState {
  reviewMode: boolean;
  allAnswered: boolean;
  hasPassed: boolean;
}

export interface AssessmentLessonViewProps {
  lesson: PlayerLessonItem;
  attempts: AssessmentAttemptRecord[];
  formId?: string;
  hideInlineSubmit?: boolean;
  onFooterStateChange?: (state: AssessmentFooterState) => void;
  onSubmitAttempt: (
    attempt: Omit<AssessmentAttemptRecord, 'attemptNumber' | 'submittedAt'>
  ) => void;
  onResetAttempts?: () => void;
}

export const AssessmentLessonView: React.FC<AssessmentLessonViewProps> = ({
  lesson,
  attempts,
  formId = 'assessment-form',
  hideInlineSubmit = false,
  onFooterStateChange,
  onSubmitAttempt,
  onResetAttempts,
}) => {
  const assessment = lesson.assessment!;
  const latestAttempt = attempts[attempts.length - 1];
  const hasPassed = attempts.some((a) => a.passed);
  const attemptsLeft =
    assessment.maxAttempts > 0
      ? Math.max(0, assessment.maxAttempts - attempts.length)
      : Infinity;

  const [answers, setAnswers] = useState<Record<string, number[] | string>>(
    () => latestAttempt?.answers ?? {}
  );
  const [reviewMode, setReviewMode] = useState<boolean>(() => Boolean(latestAttempt));
  const [validationError, setValidationError] = useState<string | undefined>();

  useEffect(() => {
    const latest = attempts[attempts.length - 1];
    setAnswers(latest?.answers ?? {});
    setReviewMode(Boolean(latest));
    setValidationError(undefined);
  }, [lesson.id]);

  const allAnswered = assessment.questions.every((q) => {
    const ans = answers[q.id];
    if (q.type === 'short-answer') {
      return typeof ans === 'string' && ans.trim().length >= 12;
    }
    return Array.isArray(ans) && ans.length > 0;
  });

  useEffect(() => {
    onFooterStateChange?.({ reviewMode, allAnswered, hasPassed });
  }, [reviewMode, allAnswered, hasPassed, onFooterStateChange]);

  const selectSingle = (qId: string, idx: number) => {
    if (reviewMode) return;
    setAnswers((prev) => ({ ...prev, [qId]: [idx] }));
  };

  const toggleMulti = (qId: string, idx: number) => {
    if (reviewMode) return;
    setAnswers((prev) => {
      const current = Array.isArray(prev[qId]) ? (prev[qId] as number[]) : [];
      const next = current.includes(idx)
        ? current.filter((i) => i !== idx)
        : [...current, idx].sort((a, b) => a - b);
      return { ...prev, [qId]: next };
    });
  };

  const setShortAnswer = (qId: string, val: string) => {
    if (reviewMode) return;
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const isQuestionCorrect = (
    q: (typeof assessment.questions)[number],
    ans: number[] | string | undefined
  ): boolean => {
    if (q.type === 'short-answer') {
      return typeof ans === 'string' && ans.trim().length >= 12;
    }
    const chosen = Array.isArray(ans) ? [...ans].sort((a, b) => a - b) : [];
    const expected = [...(q.correctIndices ?? [])].sort((a, b) => a - b);
    return (
      chosen.length === expected.length &&
      chosen.every((val, i) => val === expected[i])
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    for (const q of assessment.questions) {
      const ans = answers[q.id];
      if (q.type === 'short-answer') {
        if (typeof ans !== 'string' || ans.trim().length < 12) {
          setValidationError('Please write a brief response (at least 12 characters) for the written question.');
          return;
        }
      } else if (!Array.isArray(ans) || ans.length === 0) {
        setValidationError('Please answer every question before submitting your assessment.');
        return;
      }
    }

    setValidationError(undefined);

    const correctCount = assessment.questions.filter((q) =>
      isQuestionCorrect(q, answers[q.id])
    ).length;
    const scorePct = Math.round((correctCount / assessment.questions.length) * 100);
    const passed = scorePct >= assessment.passingScorePct;

    onSubmitAttempt({
      scorePct,
      passed,
      answers,
    });
    setReviewMode(true);
  };

  const handleRetry = () => {
    setAnswers({});
    setReviewMode(false);
    setValidationError(undefined);
  };

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
      <Card padding="md">
        <CardBody>
          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
            <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
              <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                <Badge variant="forest" icon={<ClipboardCheck size={13} strokeWidth={1.75} />}>
                  Course Assessment
                </Badge>
                <Badge variant="neutral">Passing score: {assessment.passingScorePct}%</Badge>
                <Badge variant="neutral">
                  {assessment.maxAttempts > 0
                    ? `Attempts: ${attempts.length}/${assessment.maxAttempts}`
                    : `Attempts: ${attempts.length} (Unlimited)`}
                </Badge>
              </div>
              {hasPassed && (
                <Badge variant="success" icon={<CheckCircle2 size={13} strokeWidth={2} />}>
                  Passed
                </Badge>
              )}
            </div>
            <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
              {assessment.instructions}
            </p>
          </div>
        </CardBody>
      </Card>

      {/* Score Banner after Submission */}
      {reviewMode && latestAttempt && (
        <div className="quiz-status-banner" role="status">
          {latestAttempt.passed ? (
            <CheckCircle2
              size={20}
              strokeWidth={2}
              style={{ flexShrink: 0, marginTop: 2, color: 'var(--by-brand-deep-forest)' }}
            />
          ) : (
            <AlertCircle
              size={20}
              strokeWidth={2}
              style={{ flexShrink: 0, marginTop: 2, color: 'var(--by-color-error)' }}
            />
          )}
          <div
            className="by-cluster"
            style={{ justifyContent: 'space-between', flex: 1, alignItems: 'center' }}
          >
            <div>
              <strong className="by-type-small" style={{ color: 'var(--by-text-primary)' }}>
                {latestAttempt.passed
                  ? `Assessment passed — ${latestAttempt.scorePct}%`
                  : `Score: ${latestAttempt.scorePct}% (Need ${assessment.passingScorePct}% to pass)`}
              </strong>
              <p className="by-type-caption by-text-muted" style={{ margin: '2px 0 0' }}>
                {latestAttempt.passed
                  ? 'This assessment requirement is satisfied. Review explanations below.'
                  : attemptsLeft > 0
                    ? 'Review the explanations below and retry when ready.'
                    : 'Maximum configured attempts reached. Review the explanations and reset your attempts when ready to try again.'}
              </p>
            </div>

            {!latestAttempt.passed && attemptsLeft > 0 && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<RotateCcw size={14} strokeWidth={1.75} />}
                onClick={handleRetry}
              >
                Retry Assessment
              </Button>
            )}

            {!latestAttempt.passed && attemptsLeft === 0 && onResetAttempts && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<RotateCcw size={14} strokeWidth={1.75} />}
                onClick={() => {
                  onResetAttempts();
                  handleRetry();
                }}
              >
                Reset Attempts &amp; Retake
              </Button>
            )}
          </div>
        </div>
      )}

      {validationError && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={17} strokeWidth={1.75} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{validationError}</span>
        </div>
      )}

      <form
        id={formId}
        onSubmit={handleSubmit}
        className="by-stack"
        style={{ ['--by-stack-gap' as string]: '16px' }}
      >
        {assessment.questions.map((q, qIdx) => {
          const ans = answers[q.id];
          const chosenArr = Array.isArray(ans) ? ans : [];
          const correct = reviewMode ? isQuestionCorrect(q, ans) : null;

          return (
            <div key={q.id} className="quiz-question-card">
              <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                <span className="by-type-caption by-text-muted">
                  Question {qIdx + 1} of {assessment.questions.length} ·{' '}
                  {q.type === 'multi-select'
                    ? 'Select all that apply'
                    : q.type === 'true-false'
                      ? 'True or False'
                      : q.type === 'short-answer'
                        ? 'Short written response (simulated self-check)'
                        : 'Multiple choice'}
                </span>
                {reviewMode && (
                  <Badge variant={correct ? 'success' : 'error'}>
                    {q.type === 'short-answer'
                      ? 'Submitted (Self-check)'
                      : correct
                        ? 'Correct'
                        : 'Incorrect'}
                  </Badge>
                )}
              </div>

              <h2 className="by-type-h4">{q.prompt}</h2>

              {q.type === 'short-answer' ? (
                <textarea
                  id={`quiz-short-${q.id}`}
                  aria-label={`Written response for question ${qIdx + 1}: ${q.prompt}`}
                  rows={3}
                  disabled={reviewMode}
                  className="player-textarea"
                  value={typeof ans === 'string' ? ans : ''}
                  onChange={(e) => setShortAnswer(q.id, e.target.value)}
                  placeholder="Write your short answer here…"
                />
              ) : (
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '8px' }}>
                  {(q.options ?? []).map((opt, oIdx) => {
                    const isSelected = chosenArr.includes(oIdx);
                    const isRightOption = (q.correctIndices ?? []).includes(oIdx);
                    let stateClass = '';
                    if (reviewMode) {
                      if (isRightOption) stateClass = 'quiz-option--correct';
                      else if (isSelected && !isRightOption) stateClass = 'quiz-option--incorrect';
                    } else if (isSelected) {
                      stateClass = 'quiz-option--selected';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={reviewMode}
                        className={`quiz-option ${stateClass}`.trim()}
                        aria-pressed={isSelected}
                        onClick={() =>
                          q.type === 'multi-select'
                            ? toggleMulti(q.id, oIdx)
                            : selectSingle(q.id, oIdx)
                        }
                      >
                        <span className="quiz-option__marker" aria-hidden="true">
                          {q.type === 'multi-select' ? (
                            isSelected ? (
                              <CheckSquare size={17} strokeWidth={2} />
                            ) : (
                              <Square size={17} strokeWidth={1.75} />
                            )
                          ) : isSelected ? (
                            <CheckCircle2 size={17} strokeWidth={2} />
                          ) : (
                            <Circle size={17} strokeWidth={1.75} />
                          )}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {reviewMode && (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--by-radius-md)',
                    backgroundColor: 'var(--by-bg-app)',
                    border: '1px solid var(--by-border)',
                  }}
                >
                  <p className="by-type-caption" style={{ margin: 0 }}>
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                  {q.sampleGuidance && (
                    <p
                      className="by-type-caption by-text-muted"
                      style={{ margin: '6px 0 0' }}
                    >
                      <strong>Self-check guide (not instructor-graded):</strong> {q.sampleGuidance}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {!reviewMode && !hideInlineSubmit && (
          <div className="by-cluster" style={{ justifyContent: 'flex-end' }}>
            <Button type="submit" variant="primary" size="lg">
              Submit Assessment
            </Button>
          </div>
        )}
      </form>
    </div>
  );
};
