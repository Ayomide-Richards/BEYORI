import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Info, Mail } from 'lucide-react';
import { Button, Input } from '../design-system';
import { useLearning } from '../context/LearningContext';
import { validateEmailFormat } from '../utils/authCrypto';
import { Link, useRouter } from '../router/Router';
import { AuthLayout } from './AuthLayout';

export const ForgotPasswordPage: React.FC = () => {
  const { navigate } = useRouter();
  const { requestPasswordReset } = useLearning();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [submitted, setSubmitted] = useState<{
    email: string;
    token: string;
    accountFound: boolean;
  } | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) {
      setError('Enter the email address associated with your account.');
      return;
    }
    if (!validateEmailFormat(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setError(undefined);
    const res = requestPasswordReset(email);
    setSubmitted({
      email: email.trim().toLowerCase(),
      token: res.token ?? '',
      accountFound: res.accountFound,
    });
  };

  return (
    <AuthLayout
      panelHeadline="Recover access to your learning account."
      panelBody="Enter your registered email address to step through BEYORI's simulated password recovery flow."
    >
      {!submitted ? (
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '22px' }}>
          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
            <h1 className="by-type-h2">Forgot your password?</h1>
            <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
              Enter your email address below and we will generate simulated reset instructions for
              this prototype.
            </p>
          </div>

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
                if (error) setError(undefined);
              }}
              placeholder="you@example.com"
              leftIcon={<Mail size={16} strokeWidth={1.75} />}
              error={error}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
            >
              Send Reset Instructions
            </Button>
          </form>

          <div>
            <Link
              to="/sign-in"
              className="by-cluster by-type-small"
              style={{ ['--by-cluster-gap' as string]: '6px', fontWeight: 500 }}
            >
              <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>Back to sign in</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
          <h1 className="by-type-h2">Check your reset instructions</h1>
          <div className="auth-alert auth-alert--success" role="status">
            <CheckCircle2 size={18} strokeWidth={2} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Simulated reset instructions generated</strong>
              <p className="by-type-caption" style={{ margin: '4px 0 0', color: 'inherit' }}>
                In a production environment, recovery instructions would be sent to{' '}
                <strong>{submitted.email}</strong>. Because this is a frontend-only prototype, no
                real email has been dispatched.
              </p>
            </div>
          </div>

          <div className="auth-alert auth-alert--info">
            <Info size={18} strokeWidth={1.75} style={{ flexShrink: 0, marginTop: 1 }} />
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
              <span>
                {submitted.accountFound
                  ? 'A local account matched this email. Continue directly to the simulated reset screen to set a new password.'
                  : 'No local account is registered under this email yet. You can create a free account or preview the reset screen.'}
              </span>
              <div className="by-cluster">
                {submitted.accountFound ? (
                  <Button
                    variant="accent"
                    size="sm"
                    rightIcon={<ArrowRight size={15} strokeWidth={1.75} />}
                    onClick={() =>
                      navigate(
                        `/reset-password?email=${encodeURIComponent(
                          submitted.email
                        )}&token=${encodeURIComponent(submitted.token)}`
                      )
                    }
                  >
                    Open Simulated Reset Screen
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      rightIcon={<ArrowRight size={15} strokeWidth={1.75} />}
                      onClick={() => navigate('/get-started')}
                    >
                      Create Free Account
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        navigate(
                          `/reset-password?email=${encodeURIComponent(
                            submitted.email
                          )}&token=${encodeURIComponent(submitted.token)}`
                        )
                      }
                    >
                      Preview Reset Screen
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div>
            <Button
              variant="secondary"
              leftIcon={<ArrowLeft size={15} strokeWidth={1.75} />}
              onClick={() => navigate('/sign-in')}
            >
              Back to Sign In
            </Button>
          </div>
        </div>
      )}
    </AuthLayout>
  );
};
