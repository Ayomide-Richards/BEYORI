import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, Mail } from 'lucide-react';
import { Button, Input, useToast } from '../design-system';
import { useLearning } from '../context/LearningContext';
import { validateEmailFormat, validatePasswordStrength } from '../utils/authCrypto';
import { useRouter } from '../router/Router';
import { AuthLayout, PasswordField } from './AuthLayout';

export const ResetPasswordPage: React.FC = () => {
  const { location, navigate } = useRouter();
  const { pushToast } = useToast();
  const { resetPassword } = useLearning();

  const initialEmail = location.params.get('email') ?? '';
  const token = location.params.get('token') ?? '';

  const [email, setEmail] = useState(initialEmail);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    newPassword?: string;
    confirmPassword?: string;
    form?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const pwStrength = validatePasswordStrength(newPassword);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};

    if (!validateEmailFormat(email)) {
      nextErrors.email = 'Enter the registered account email address.';
    }
    if (!newPassword) {
      nextErrors.newPassword = 'Enter a new password.';
    } else if (!pwStrength.valid) {
      nextErrors.newPassword = pwStrength.message;
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const result = await resetPassword(email, token, newPassword);
    setSubmitting(false);

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }

    setCompleted(true);
    pushToast({
      title: 'Password updated (simulated)',
      message: 'You can now sign in with your new password.',
      tone: 'success',
    });
  };

  return (
    <AuthLayout
      panelHeadline="Choose a fresh password."
      panelBody="Set a new password for your local BEYORI prototype account and return directly to sign in."
    >
      {!completed ? (
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '22px' }}>
          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
            <h1 className="by-type-h2">Reset your password</h1>
            <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
              Simulated password reset flow — updates your locally hashed credentials in browser
              storage.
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
            <Input
              label="Account email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="you@example.com"
              leftIcon={<Mail size={16} strokeWidth={1.75} />}
              error={errors.email}
            />

            <div>
              <PasswordField
                label="New password"
                value={newPassword}
                onChange={(val) => {
                  setNewPassword(val);
                  if (errors.newPassword) {
                    setErrors((prev) => ({ ...prev, newPassword: undefined }));
                  }
                }}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                error={errors.newPassword}
              />
              <ul className="auth-pw-rules" aria-label="Password requirements">
                <li
                  className={`auth-pw-rule ${pwStrength.hasMinLength ? 'auth-pw-rule--met' : ''}`}
                >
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
              label="Confirm new password"
              value={confirmPassword}
              onChange={(val) => {
                setConfirmPassword(val);
                if (errors.confirmPassword) {
                  setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              placeholder="Re-enter your new password"
              autoComplete="new-password"
              error={errors.confirmPassword}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
              loadingText="Updating password…"
              rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
            >
              Update Password
            </Button>
          </form>

          <div>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft size={15} strokeWidth={1.75} />}
              onClick={() => navigate('/sign-in')}
            >
              Back to Sign In
            </Button>
          </div>
        </div>
      ) : (
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '22px' }}>
          <h1 className="by-type-h2">Password updated</h1>
          <div className="auth-alert auth-alert--success" role="status">
            <CheckCircle2 size={20} strokeWidth={2} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Password updated successfully</strong>
              <p className="by-type-small" style={{ margin: '4px 0 0', color: 'inherit' }}>
                Your new password is ready to use. Sign in to continue your learning.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
            onClick={() => navigate('/sign-in')}
          >
            Return to Sign In
          </Button>
        </div>
      )}
    </AuthLayout>
  );
};
