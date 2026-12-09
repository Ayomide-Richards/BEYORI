import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Mail, Sparkles, User } from 'lucide-react';
import { Button, Input, useToast } from '../design-system';
import { useLearning } from '../context/LearningContext';
import { validateEmailFormat, validatePasswordStrength } from '../utils/authCrypto';
import { Link, useRouter } from '../router/Router';
import { AuthLayout, PasswordField, parseIntentFromUrl } from './AuthLayout';

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
  form?: string;
}

export const SignUpPage: React.FC = () => {
  const { location, navigate } = useRouter();
  const { pushToast } = useToast();
  const {
    isAuthenticated,
    hasCompletedOnboarding,
    pendingIntent,
    setPendingIntent,
    register,
    enterDemoAccount,
  } = useLearning();

  const urlIntent = parseIntentFromUrl(location.params);
  const effectiveIntent = urlIntent ?? pendingIntent;

  useEffect(() => {
    if (urlIntent && !isAuthenticated) {
      setPendingIntent(urlIntent);
    }
  }, [location.search, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      if (!hasCompletedOnboarding) {
        navigate('/onboarding', { replace: true });
      } else if (effectiveIntent) {
        navigate(effectiveIntent.returnTo, { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, hasCompletedOnboarding, effectiveIntent, navigate]);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleClearIntent = () => {
    setPendingIntent(null);
    if (location.search) {
      navigate('/get-started', { replace: true, preserveScroll: true });
    }
  };

  const pwStrength = validatePasswordStrength(password);
  const switchQuery = location.search || '';

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (firstName.trim().length < 2) {
      next.firstName = 'Enter your first name (at least 2 characters).';
    }
    if (lastName.trim().length < 2) {
      next.lastName = 'Enter your last name (at least 2 characters).';
    }
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!validateEmailFormat(email)) {
      next.email = 'Enter a valid email address (for example, name@domain.com).';
    }
    if (!password) {
      next.password = 'Create a password for your account.';
    } else if (!pwStrength.valid) {
      next.password = pwStrength.message;
    }
    if (!confirmPassword) {
      next.confirmPassword = 'Confirm your password.';
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptedTerms) {
      next.terms = 'Please accept the Terms & Conditions to create your account.';
    }
    return next;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const result = await register(
      { firstName, lastName, email, password },
      effectiveIntent
    );

    setSubmitting(false);

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }

    pushToast({
      title: `Welcome to BEYORI, ${firstName.trim()}!`,
      message: effectiveIntent
        ? 'Complete or skip onboarding to finish enrolling and return straight to your selection.'
        : 'Let’s personalise your learning recommendations in a few quick steps.',
      tone: 'success',
    });
    navigate('/onboarding');
  };

  return (
    <AuthLayout
      panelHeadline="Start building skills that move you forward."
      panelBody="Create a free BEYORI account to enrol in courses, follow structured learning paths, and track your progress across sessions."
      activeIntent={effectiveIntent}
      onClearIntent={handleClearIntent}
    >
      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '22px' }}>
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
          <h1 className="by-type-h2">Create your free account</h1>
          <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
            Already have an account?{' '}
            <Link
              to={`/sign-in${switchQuery}`}
              style={{ fontWeight: 600, color: 'var(--by-text-primary)' }}
            >
              Sign in
            </Link>
          </p>
        </div>

        {errors.form && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} strokeWidth={1.75} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{errors.form}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="by-stack"
          style={{ ['--by-stack-gap' as string]: '18px' }}
        >
          <div className="auth-name-grid">
            <Input
              label="First name"
              required
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                if (errors.firstName) setErrors((prev) => ({ ...prev, firstName: undefined }));
              }}
              placeholder="Amina"
              leftIcon={<User size={16} strokeWidth={1.75} />}
              error={errors.firstName}
            />

            <Input
              label="Last name"
              required
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                if (errors.lastName) setErrors((prev) => ({ ...prev, lastName: undefined }));
              }}
              placeholder="Okafor"
              error={errors.lastName}
            />
          </div>

          <Input
            label="Email address"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email || errors.form) {
                setErrors((prev) => ({ ...prev, email: undefined, form: undefined }));
              }
            }}
            placeholder="you@example.com"
            leftIcon={<Mail size={16} strokeWidth={1.75} />}
            error={errors.email}
          />

          <div>
            <PasswordField
              label="Password"
              value={password}
              onChange={(val) => {
                setPassword(val);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              error={errors.password}
            />
            <ul className="auth-pw-rules" aria-label="Password requirements">
              <li className={`auth-pw-rule ${pwStrength.hasMinLength ? 'auth-pw-rule--met' : ''}`}>
                <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                <span>8+ characters</span>
              </li>
              <li className={`auth-pw-rule ${pwStrength.hasLetter ? 'auth-pw-rule--met' : ''}`}>
                <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                <span>At least 1 letter</span>
              </li>
              <li className={`auth-pw-rule ${pwStrength.hasNumber ? 'auth-pw-rule--met' : ''}`}>
                <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                <span>At least 1 number</span>
              </li>
            </ul>
          </div>

          <PasswordField
            label="Confirm password"
            value={confirmPassword}
            onChange={(val) => {
              setConfirmPassword(val);
              if (errors.confirmPassword) {
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }
            }}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            error={errors.confirmPassword}
          />

          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
            <label className="auth-checkbox-label">
              <input
                type="checkbox"
                className="auth-checkbox"
                checked={acceptedTerms}
                aria-invalid={errors.terms ? true : undefined}
                aria-describedby={errors.terms ? 'signup-terms-error' : undefined}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (errors.terms) setErrors((prev) => ({ ...prev, terms: undefined }));
                }}
              />
              <span>
                I agree to BEYORI&apos;s Terms of Use and understand this competition prototype
                stores simulated account data locally in my browser.
              </span>
            </label>
            {errors.terms && (
              <p id="signup-terms-error" className="by-field__error" role="alert">
                <AlertCircle size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>{errors.terms}</span>
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
            loadingText="Creating account…"
            rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
          >
            Create Account
          </Button>
        </form>

        <div
          className="by-cluster"
          style={{
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 16px',
            backgroundColor: 'var(--by-bg-app)',
            border: '1px solid var(--by-border)',
            borderRadius: 'var(--by-radius-md)',
          }}
        >
          <span className="by-type-caption by-text-muted">
            Want to preview with pre-populated sample progress first?
          </span>
          <Button
            variant="accent"
            size="sm"
            loading={demoLoading}
            loadingText="Opening demo…"
            leftIcon={<Sparkles size={14} strokeWidth={1.75} />}
            onClick={async () => {
              if (demoLoading) return;
              setDemoLoading(true);
              const demoRes = await enterDemoAccount(effectiveIntent);
              setDemoLoading(false);
              pushToast({
                title: 'Demo Learner Account active',
                message: 'Exploring sample learner data for Alex Rivera.',
                tone: 'info',
              });
              navigate(demoRes.completedIntent ? demoRes.completedIntent.returnTo : '/dashboard');
            }}
          >
            Try Demo Account
          </Button>
        </div>

        <p className="auth-prototype-note" style={{ margin: 0 }}>
          Prototype notice: Authentication is simulated locally in your browser using salted
          SHA-256 hashing (no raw passwords are stored). Do not reuse a real-world password.
        </p>
      </div>
    </AuthLayout>
  );
};
