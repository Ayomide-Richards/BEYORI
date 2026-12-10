import React, { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { BeyoriLogo, BeyoriMark } from '../design-system';
import { getCourseBySlug, getPathBySlug } from '../data/catalog';
import type { PendingEnrolmentIntent } from '../types/account';
import './AuthPages.css';

export function parseIntentFromUrl(params: URLSearchParams): PendingEnrolmentIntent | null {
  const rawIntent = params.get('intent');
  const rawReturnTo = params.get('returnTo');
  const safeReturnTo =
    rawReturnTo && rawReturnTo.startsWith('/') && !rawReturnTo.startsWith('//')
      ? rawReturnTo
      : null;

  if (!rawIntent) return null;

  if (rawIntent.startsWith('enrol-course:') || rawIntent.startsWith('course:')) {
    const slug = rawIntent.split(':')[1] ?? '';
    if (getCourseBySlug(slug)) {
      return {
        type: 'course',
        slug,
        returnTo: safeReturnTo ?? `/courses/${slug}`,
      };
    }
  }

  if (rawIntent.startsWith('enrol-path:') || rawIntent.startsWith('path:')) {
    const slug = rawIntent.split(':')[1] ?? '';
    if (getPathBySlug(slug)) {
      return {
        type: 'path',
        slug,
        returnTo: safeReturnTo ?? `/paths/${slug}`,
      };
    }
  }

  return null;
}

export function getIntentSummary(intent: PendingEnrolmentIntent | null): {
  kindLabel: string;
  title: string;
} | null {
  if (!intent) return null;
  if (intent.type === 'course') {
    const course = getCourseBySlug(intent.slug);
    return course ? { kindLabel: 'Continuing course enrolment', title: course.title } : null;
  }
  const path = getPathBySlug(intent.slug);
  return path ? { kindLabel: 'Continuing learning path enrolment', title: path.title } : null;
}

export interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  id?: string;
}

export const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = 'Enter password',
  autoComplete,
  error,
  hint,
  required = true,
  id,
}) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;
  const [visible, setVisible] = useState(false);

  return (
    <div className="by-field">
      <label htmlFor={inputId} className="by-field__label">
        <span>{label}</span>
        {required && (
          <span className="by-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className={`by-input-wrap ${error ? 'by-input-wrap--error' : ''}`.trim()}>
        <span className="by-input__adornment by-input__adornment--left" aria-hidden="true">
          <Lock size={16} strokeWidth={1.75} />
        </span>

        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="by-input by-input--has-left by-input--has-right"
        />

        <button
          type="button"
          className="auth-pw-toggle"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          {visible ? (
            <EyeOff size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {error && (
        <p id={errorId} className="by-field__error" role="alert">
          <AlertCircle size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      {hint && !error && (
        <p id={hintId} className="by-field__hint">
          {hint}
        </p>
      )}
    </div>
  );
};

export interface AuthLayoutProps {
  panelHeadline: string;
  panelBody: string;
  showPanelLogo?: boolean;
  activeIntent?: PendingEnrolmentIntent | null;
  onClearIntent?: () => void;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  panelHeadline,
  panelBody,
  showPanelLogo = true,
  activeIntent = null,
  onClearIntent,
  children,
}) => {
  const intentSummary = getIntentSummary(activeIntent);

  return (
    <section className="auth-page">
      <div className="by-container">
        <div className="auth-grid">
          <aside className="auth-brand-panel by-surface-dark" data-surface="dark">
            <div
              className="by-stack"
              style={{ ['--by-stack-gap' as string]: '20px', position: 'relative', zIndex: 2 }}
            >
              {showPanelLogo && (
                <BeyoriLogo variant="primary-light" size="sm" showTagline />
              )}
              <p className="by-type-h1" style={{ margin: '8px 0 0' }}>
                {panelHeadline}
              </p>
              <p
                className="by-type-body"
                style={{ margin: 0, color: 'var(--by-text-inverse-muted)' }}
              >
                {panelBody}
              </p>

              {intentSummary && (
                <div className="auth-intent-card" role="status">
                  <div
                    className="by-cluster"
                    style={{ justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <span className="by-type-caption" style={{ fontWeight: 600 }}>
                      {intentSummary.kindLabel}
                    </span>
                    {onClearIntent && (
                      <button
                        type="button"
                        onClick={onClearIntent}
                        className="by-type-caption"
                        style={{
                          background: 'transparent',
                          border: 0,
                          padding: '2px 4px',
                          cursor: 'pointer',
                          fontWeight: 600,
                          textDecoration: 'underline',
                          color: 'var(--by-brand-deep-forest)',
                        }}
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                  <strong className="by-type-h4" style={{ color: 'var(--by-brand-deep-forest)' }}>
                    {intentSummary.title}
                  </strong>
                  <span className="by-type-caption" style={{ color: 'var(--by-brand-deep-forest)' }}>
                    You will return straight to this page to finish enrolling.
                  </span>
                </div>
              )}
            </div>

            <ul className="auth-brand-points">
              <li className="auth-brand-point">
                <CheckCircle2 size={17} strokeWidth={1.75} aria-hidden="true" />
                <span>Free access to courses and guided learning paths.</span>
              </li>
              <li className="auth-brand-point">
                <CheckCircle2 size={17} strokeWidth={1.75} aria-hidden="true" />
                <span>Personalised skill recommendations tailored to your goals.</span>
              </li>
              <li className="auth-brand-point">
                <CheckCircle2 size={17} strokeWidth={1.75} aria-hidden="true" />
                <span>Enrol in paths and individual courses independently.</span>
              </li>
            </ul>

            <div className="auth-brand-panel__motif" aria-hidden="true">
              <BeyoriMark variant="monochrome-light" framed={false} size={240} decorative />
            </div>
          </aside>

          <div className="auth-form-card">{children}</div>
        </div>
      </div>
    </section>
  );
};
