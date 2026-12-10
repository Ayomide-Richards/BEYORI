import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Mail } from 'lucide-react';
import { Button, Input, useToast } from '../design-system';
import { useLearning } from '../context/LearningContext';
import { getCourseBySlug, getPathBySlug } from '../data/catalog';
import { validateEmailFormat } from '../utils/authCrypto';
import { Link, useRouter } from '../router/Router';
import { AuthLayout, PasswordField, parseIntentFromUrl } from './AuthLayout';

export const SignInPage: React.FC = () => {
  const { location, navigate } = useRouter();
  const { pushToast } = useToast();
  const {
    isAuthenticated,
    hasCompletedOnboarding,
    pendingIntent,
    setPendingIntent,
    signIn,
  } = useLearning();

  const urlIntent = parseIntentFromUrl(location.params);
  const rawReturnTo = location.params.get('returnTo');
  const safeReturnTo =
    rawReturnTo && rawReturnTo.startsWith('/') && !rawReturnTo.startsWith('//')
      ? rawReturnTo
      : null;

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
      } else if (safeReturnTo && safeReturnTo !== '/sign-in') {
        navigate(safeReturnTo, { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, hasCompletedOnboarding, effectiveIntent, safeReturnTo, navigate]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const handleClearIntent = () => {
    setPendingIntent(null);
    if (location.search) {
      navigate('/sign-in', { replace: true, preserveScroll: true });
    }
  };

  const switchQuery = location.search || '';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    let hasErr = false;

    if (!email.trim()) {
      setEmailError('Enter your email address.');
      hasErr = true;
    } else if (!validateEmailFormat(email)) {
      setEmailError('Enter a valid email address.');
      hasErr = true;
    } else {
      setEmailError(undefined);
    }

    if (!password) {
      setPasswordError('Enter your password.');
      hasErr = true;
    } else {
      setPasswordError(undefined);
    }

    if (hasErr) return;

    setFormError(undefined);
    setSubmitting(true);

    const result = await signIn({ email, password, rememberMe }, effectiveIntent);
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    if (result.completedIntent) {
      const targetTitle =
        result.completedIntent.type === 'course'
          ? getCourseBySlug(result.completedIntent.slug)?.title
          : getPathBySlug(result.completedIntent.slug)?.title;

      pushToast({
        title: result.alreadyEnrolled
          ? 'Welcome back to BEYORI'
          : result.completedIntent.type === 'course'
            ? 'Signed in & enrolled in course'
            : 'Signed in & enrolled in learning path',
        message: result.alreadyEnrolled
          ? `You are already enrolled in "${targetTitle ?? 'this selection'}".`
          : result.completedIntent.type === 'course'
            ? `Added "${targetTitle ?? 'your course'}" to your learning area.`
            : `Enrolled in "${targetTitle ?? 'your path'}". Courses remain independently selectable.`,
        tone: 'success',
      });
      navigate(result.completedIntent.returnTo);
      return;
    }

    pushToast({
      title: 'Welcome back to BEYORI',
      tone: 'success',
    });

    if (result.needsOnboarding) {
      navigate('/onboarding');
    } else if (safeReturnTo && safeReturnTo !== '/sign-in' && safeReturnTo !== '/get-started') {
      navigate(safeReturnTo);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <AuthLayout
      panelHeadline="Welcome back to your next chapter."
      panelBody="Pick up your courses, track completed milestones, and continue moving at your own pace."
      activeIntent={effectiveIntent}
      onClearIntent={handleClearIntent}
    >
      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '22px' }}>
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
          <h1 className="by-type-h2">Sign in to BEYORI</h1>
        </div>

        {formError && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} strokeWidth={1.75} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{formError}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="by-stack"
          style={{ ['--by-stack-gap' as string]: '18px' }}
        >
          <Input
            label="Email address"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(undefined);
              if (formError) setFormError(undefined);
            }}
            placeholder="you@example.com"
            leftIcon={<Mail size={16} strokeWidth={1.75} />}
            error={emailError}
          />

          <PasswordField
            label="Password"
            value={password}
            onChange={(val) => {
              setPassword(val);
              if (passwordError) setPasswordError(undefined);
              if (formError) setFormError(undefined);
            }}
            placeholder="Enter your password"
            autoComplete="current-password"
            error={passwordError}
          />

          <div
            className="by-cluster"
            style={{ justifyContent: 'space-between', alignItems: 'center' }}
          >
            <label className="auth-checkbox-label" style={{ alignItems: 'center' }}>
              <input
                type="checkbox"
                className="auth-checkbox"
                style={{ marginTop: 0 }}
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <Link
              to="/forgot-password"
              className="by-type-small"
              style={{
                fontWeight: 500,
                color: 'var(--by-text-primary)',
                textDecoration: 'underline',
                textUnderlineOffset: '2px',
              }}
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
            loadingText="Signing in…"
            rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
          >
            Sign In
          </Button>
        </form>

        <p className="auth-switch-prompt by-type-small by-text-muted">
          New here?{' '}
          <Link to={`/get-started${switchQuery}`} className="auth-switch-prompt__link">
            Create a free account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};
