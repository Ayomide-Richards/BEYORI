import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Wrench } from 'lucide-react';
import { Badge, Button, Card, CardBody } from '../../design-system';
import type { PlayerLessonItem } from '../../data/courseContent';
import type { ActivitySubmissionRecord } from '../../types/account';
import { formatRelativeDate } from '../../utils/learningMetrics';

export interface ActivityLessonViewProps {
  courseSlug: string;
  lesson: PlayerLessonItem;
  existingSubmission?: ActivitySubmissionRecord;
  isCompleted: boolean;
  onSubmitActivity: (response: string) => void;
}

function getDraftStorageKey(courseSlug: string, lessonId: string): string {
  return `beyori_activity_draft_${courseSlug}_${lessonId}`;
}

export const ActivityLessonView: React.FC<ActivityLessonViewProps> = ({
  courseSlug,
  lesson,
  existingSubmission,
  isCompleted,
  onSubmitActivity,
}) => {
  const activity = lesson.activity!;
  const draftKey = getDraftStorageKey(courseSlug, lesson.id);

  const readDraft = (): string => {
    try {
      return window.sessionStorage.getItem(draftKey) ?? '';
    } catch {
      return '';
    }
  };

  const [response, setResponse] = useState(() => existingSubmission?.response ?? readDraft());
  const [error, setError] = useState<string | undefined>();
  const [draftSaved, setDraftSaved] = useState(false);

  useEffect(() => {
    const savedDraft = readDraft();
    setResponse(existingSubmission?.response ?? savedDraft);
    setError(undefined);
    setDraftSaved(Boolean(!existingSubmission?.response && savedDraft));
  }, [draftKey, existingSubmission?.response]);

  const charCount = response.trim().length;
  const meetsMin = charCount >= activity.minCharacters;

  const handleSaveDraft = () => {
    try {
      window.sessionStorage.setItem(draftKey, response);
    } catch {
      // Ignore storage quota errors
    }
    setDraftSaved(true);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!meetsMin) {
      setError(
        `Please write at least ${activity.minCharacters} characters so your response covers the practical steps (${charCount}/${activity.minCharacters}).`
      );
      return;
    }
    setError(undefined);
    try {
      window.sessionStorage.removeItem(draftKey);
    } catch {
      // Ignore storage errors
    }
    setDraftSaved(false);
    onSubmitActivity(response.trim());
  };

  return (
    <Card padding="lg">
      <CardBody>
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
          <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
            <Badge variant="tangerine" icon={<Wrench size={13} strokeWidth={1.75} />}>
              {activity.activityType}
            </Badge>
            {isCompleted && (
              <Badge variant="success" icon={<CheckCircle2 size={13} strokeWidth={2} />}>
                Activity Submitted &amp; Completed
              </Badge>
            )}
          </div>

          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
            <h2 className="by-type-h3">{activity.prompt}</h2>
            <ol
              style={{
                margin: 0,
                paddingLeft: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              {activity.instructions.map((step) => (
                <li key={step} className="by-type-small by-text-muted">
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <form
            onSubmit={handleSubmit}
            className="by-stack"
            style={{ ['--by-stack-gap' as string]: '14px' }}
          >
            <div className="by-field">
              <label htmlFor={`activity-${lesson.id}`} className="by-field__label">
                Your practical response
              </label>
              <textarea
                id={`activity-${lesson.id}`}
                rows={6}
                className="player-textarea"
                value={response}
                onChange={(e) => {
                  setResponse(e.target.value);
                  setDraftSaved(false);
                  if (error) setError(undefined);
                }}
                placeholder={activity.placeholder}
              />
              <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                <span className="by-type-caption by-text-muted">
                  {charCount} / {activity.minCharacters} minimum characters
                </span>
                {draftSaved && (
                  <span className="by-type-caption" style={{ color: 'var(--by-color-success)' }}>
                    Draft saved for this session
                  </span>
                )}
              </div>
              {error && (
                <p className="by-field__error" role="alert">
                  <AlertCircle size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>{error}</span>
                </p>
              )}
            </div>

            <div className="by-cluster">
              <Button type="submit" variant="primary" size="md">
                {existingSubmission ? 'Update & Save Submission' : 'Submit Activity to Complete'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleSaveDraft}
              >
                Save Draft
              </Button>
            </div>
          </form>

          {existingSubmission && (
            <div className="page-rule-callout">
              <Info
                size={18}
                strokeWidth={1.75}
                style={{ color: 'var(--by-color-info)', flexShrink: 0, marginTop: 2 }}
                aria-hidden="true"
              />
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '8px' }}>
                <span>
                  <strong>Submission saved ({formatRelativeDate(existingSubmission.submittedAt)}):</strong>{' '}
                  Automated self-check guidance (prototype — not reviewed by a live instructor):
                </span>
                <ul style={{ margin: 0, paddingLeft: '18px' }}>
                  {activity.selfCheckCriteria.map((criterion) => (
                    <li key={criterion} className="by-type-caption">
                      {criterion}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
};
