import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, LogOut, RotateCcw } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  Input,
  Tabs,
  useToast,
} from '../../design-system';
import { CATEGORIES } from '../../data/catalog';
import {
  EXPERIENCE_LEVEL_OPTIONS,
  LEARNER_ROLE_OPTIONS,
  LEARNING_GOAL_OPTIONS,
} from '../../types/account';
import type { AvatarTone, ExperienceLevel, LearnerRole, LearningGoal } from '../../types/account';
import { useLearning } from '../../context/LearningContext';
import { PasswordField } from '../AuthLayout';
import { useRouter } from '../../router/Router';

const AVATAR_TONES: Array<{ value: AvatarTone; label: string }> = [
  { value: 'forest', label: 'Deep Forest' },
  { value: 'sage', label: 'Sage' },
  { value: 'tangerine', label: 'Warm Tangerine' },
  { value: 'info', label: 'Slate Blue' },
];

export const ProfileSettingsPage: React.FC = () => {
  const { location, navigate } = useRouter();
  const { pushToast } = useToast();
  const {
    isDemoAccount,
    profile,
    learnerEmail,
    onboarding,
    notificationPrefs,
    updateProfile,
    updateOnboarding,
    updateNotificationPrefs,
    changePassword,
    resetDemoAccount,
    signOut,
  } = useLearning();

  const VALID_TABS = new Set(['profile', 'preferences', 'notifications', 'security']);
  const requestedTab = location.params.get('tab') ?? '';
  const [activeTab, setActiveTab] = useState<string>(
    VALID_TABS.has(requestedTab) ? requestedTab : 'profile'
  );

  useEffect(() => {
    const paramTab = location.params.get('tab') ?? '';
    if (VALID_TABS.has(paramTab)) {
      setActiveTab(paramTab);
    }
  }, [location.search]);

  // Profile form state
  const [firstName, setFirstName] = useState(profile?.firstName ?? '');
  const [lastName, setLastName] = useState(profile?.lastName ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [avatarTone, setAvatarTone] = useState<AvatarTone>(profile?.avatarTone ?? 'forest');
  const [resettingDemo, setResettingDemo] = useState(false);

  useEffect(() => {
    setFirstName(profile?.firstName ?? '');
    setLastName(profile?.lastName ?? '');
    setBio(profile?.bio ?? '');
    setAvatarTone(profile?.avatarTone ?? 'forest');
  }, [profile?.firstName, profile?.lastName, profile?.bio, profile?.avatarTone]);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwError, setPwError] = useState<string | undefined>();
  const [pwSaving, setPwSaving] = useState(false);

  const initials =
    `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase() || 'BL';

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      pushToast({
        title: 'Enter both first and last name',
        tone: 'error',
      });
      return;
    }
    updateProfile({ firstName, lastName, bio, avatarTone });
    pushToast({
      title: 'Profile updated',
      message: 'Your personal details and certificate name have been saved.',
      tone: 'success',
    });
  };

  const toggleInterest = (slug: string) => {
    const next = onboarding.interests.includes(slug)
      ? onboarding.interests.filter((i) => i !== slug)
      : [...onboarding.interests, slug];
    updateOnboarding({ interests: next });
  };

  const toggleGoal = (goal: LearningGoal) => {
    const next = onboarding.goals.includes(goal)
      ? onboarding.goals.filter((g) => g !== goal)
      : [...onboarding.goals, goal];
    updateOnboarding({ goals: next });
  };

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentPassword) {
      setPwError('Enter your current password.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }

    setPwError(undefined);
    setPwSaving(true);
    const res = await changePassword(currentPassword, newPassword);
    setPwSaving(false);

    if (!res.ok) {
      setPwError(res.error);
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    pushToast({
      title: 'Password updated',
      message: 'Your locally hashed credentials have been updated.',
      tone: 'success',
    });
  };

  const profilePanel = (
    <Card padding="lg">
      <CardBody>
        <form
          onSubmit={handleSaveProfile}
          className="by-stack"
          style={{ ['--by-stack-gap' as string]: '22px', maxWidth: 640 }}
        >
          <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '18px' }}>
            <span className={`app-avatar-circle app-avatar-circle--lg app-avatar-circle--${avatarTone}`}>
              {initials}
            </span>
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '8px' }}>
              <span className="by-type-small" style={{ fontWeight: 600 }}>
                Avatar colour
              </span>
              <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                {AVATAR_TONES.map((tone) => (
                  <button
                    key={tone.value}
                    type="button"
                    className="page-pill"
                    style={{ minHeight: 34, padding: '0 12px', fontSize: '0.75rem' }}
                    aria-pressed={avatarTone === tone.value}
                    onClick={() => setAvatarTone(tone.value)}
                  >
                    {tone.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="auth-name-grid">
            <Input
              label="First name"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <Input
              label="Last name"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>

          <Input
            label="Email address"
            value={learnerEmail}
            disabled
            hint={
              isDemoAccount
                ? 'Demonstration account email (read-only).'
                : 'Account email used for sign-in.'
            }
          />

          <div className="by-field">
            <label htmlFor="learner-bio" className="by-field__label">
              About me (optional)
            </label>
            <textarea
              id="learner-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share a short note about what you are studying or working towards…"
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 'var(--by-radius-md)',
                border: '1px solid var(--by-border)',
                backgroundColor: 'var(--by-bg-card)',
                resize: 'vertical',
                fontFamily: 'var(--by-font-sans)',
                fontSize: 'var(--by-text-small-size)',
              }}
            />
          </div>

          <div>
            <Button type="submit" variant="primary">
              Save Profile Changes
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );

  const preferencesPanel = (
    <Card padding="lg">
      <CardBody>
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '28px' }}>
          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
            <h3 className="by-type-h4">Learner profile type</h3>
            <div className="by-cluster">
              {LEARNER_ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="page-pill"
                  aria-pressed={onboarding.role === opt.value}
                  onClick={() => updateOnboarding({ role: opt.value as LearnerRole })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
            <h3 className="by-type-h4">Learning interests</h3>
            <div className="by-cluster">
              {CATEGORIES.map((cat) => {
                const selected = onboarding.interests.includes(cat.slug);
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    className="page-pill"
                    aria-pressed={selected}
                    onClick={() => toggleInterest(cat.slug)}
                  >
                    {selected && <Check size={14} strokeWidth={2.2} aria-hidden="true" />}
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
            <h3 className="by-type-h4">Learning goals</h3>
            <div className="by-cluster">
              {LEARNING_GOAL_OPTIONS.map((goal) => {
                const selected = onboarding.goals.includes(goal.value);
                return (
                  <button
                    key={goal.value}
                    type="button"
                    className="page-pill"
                    aria-pressed={selected}
                    onClick={() => toggleGoal(goal.value)}
                  >
                    {selected && <Check size={14} strokeWidth={2.2} aria-hidden="true" />}
                    <span>{goal.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
            <h3 className="by-type-h4">Experience level</h3>
            <div className="by-cluster">
              {EXPERIENCE_LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="page-pill"
                  aria-pressed={onboarding.experienceLevel === opt.value}
                  onClick={() =>
                    updateOnboarding({ experienceLevel: opt.value as ExperienceLevel })
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Button
              variant="primary"
              onClick={() =>
                pushToast({
                  title: 'Learning preferences saved',
                  message: 'Your recommendations across Overview and Discover have been updated.',
                  tone: 'success',
                })
              }
            >
              Confirm Preferences
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );

  const notificationsPanel = (
    <Card padding="lg">
      <CardBody>
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '18px', maxWidth: 600 }}>
          <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
            Choose which in-app notifications BEYORI records in your Notification Centre.
          </p>

          {[
            {
              key: 'enrolments' as const,
              title: 'Course & learning path enrolments',
              desc: 'Confirmations whenever you enrol in a course or join a learning path.',
            },
            {
              key: 'milestones' as const,
              title: 'Completions, certificates & achievements',
              desc: 'Alerts when you finish a course, earn a certificate, or unlock a milestone.',
            },
            {
              key: 'reminders' as const,
              title: 'Learning reminders',
              desc: 'Gentle prompts to revisit unfinished courses and required path steps.',
            },
            {
              key: 'platformUpdates' as const,
              title: 'Platform updates',
              desc: 'Occasional announcements about new free courses and learning paths.',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="page-module-row"
              style={{ cursor: 'pointer', alignItems: 'flex-start' }}
            >
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '2px' }}>
                <strong className="by-type-small">{item.title}</strong>
                <span className="by-type-caption by-text-muted">{item.desc}</span>
              </div>
              <input
                type="checkbox"
                className="auth-checkbox"
                checked={notificationPrefs[item.key]}
                onChange={(e) => {
                  updateNotificationPrefs({ [item.key]: e.target.checked });
                  pushToast({
                    title: 'Notification preference updated',
                    tone: 'info',
                  });
                }}
              />
            </label>
          ))}
        </div>
      </CardBody>
    </Card>
  );

  const securityPanel = (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px', maxWidth: 600 }}>
      <Card padding="lg">
        <CardBody>
          <form
            onSubmit={handleChangePassword}
            className="by-stack"
            style={{ ['--by-stack-gap' as string]: '18px' }}
          >
            <div>
              <h3 className="by-type-h3">Change password</h3>
              <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                Updates your locally salted SHA-256 credentials in this simulated prototype.
              </p>
            </div>

            {pwError && (
              <div className="auth-alert auth-alert--error" role="alert">
                <AlertCircle size={17} strokeWidth={1.75} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{pwError}</span>
              </div>
            )}

            <PasswordField
              label="Current password"
              value={currentPassword}
              onChange={setCurrentPassword}
              placeholder={isDemoAccount ? 'Demo password: DemoBeyori2026' : 'Enter current password'}
            />
            <PasswordField
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
              placeholder="At least 8 characters with letters & numbers"
            />
            <PasswordField
              label="Confirm new password"
              value={confirmNewPassword}
              onChange={setConfirmNewPassword}
              placeholder="Re-enter new password"
            />

            <div>
              <Button type="submit" variant="primary" loading={pwSaving}>
                Update Password
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {isDemoAccount && (
        <Card padding="md">
          <CardBody>
            <div className="by-cluster" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong className="by-type-h4">Reset Demo Learner Data</strong>
                <p className="by-type-small by-text-muted" style={{ margin: '2px 0 0', maxWidth: '58ch' }}>
                  Restore Alex Rivera’s default sample courses, certificate, notifications, and
                  progress for judging walkthroughs. Ordinary registered accounts are unaffected.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                loading={resettingDemo}
                loadingText="Resetting…"
                leftIcon={<RotateCcw size={15} strokeWidth={1.75} />}
                onClick={async () => {
                  setResettingDemo(true);
                  await resetDemoAccount();
                  setResettingDemo(false);
                  pushToast({
                    title: 'Demo data restored',
                    message: 'Sample learner records for Alex Rivera have been cleanly reset.',
                    tone: 'success',
                  });
                }}
              >
                Reset Demo Data
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      <Card variant="subtle" padding="md">
        <CardBody>
          <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
            <div>
              <strong className="by-type-h4">Sign out of BEYORI</strong>
              <p className="by-type-small by-text-muted-on-mist" style={{ margin: '2px 0 0' }}>
                Ends your current browser session while preserving your saved local account data.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<LogOut size={15} strokeWidth={1.75} />}
              onClick={() => {
                signOut();
                pushToast({ title: 'Signed out', tone: 'neutral' });
                navigate('/');
              }}
            >
              Sign Out
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '24px' }}>
      <div className="by-cluster" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
          <h2 className="by-type-h1">Profile &amp; settings</h2>
          <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
            Manage your personal details, learning preferences, notifications, and password.
          </p>
        </div>
        {isDemoAccount && <Badge variant="lime">Demo Learner Account</Badge>}
      </div>

      <Tabs
        ariaLabel="Profile and settings sections"
        activeTabId={activeTab}
        onChange={(nextTab) => {
          setActiveTab(nextTab);
          navigate(nextTab === 'profile' ? '/app/settings' : `/app/settings?tab=${nextTab}`, {
            replace: true,
            preserveScroll: true,
          });
        }}
        items={[
          { id: 'profile', label: 'Profile', content: profilePanel },
          { id: 'preferences', label: 'Learning Preferences', content: preferencesPanel },
          { id: 'notifications', label: 'Notifications', content: notificationsPanel },
          { id: 'security', label: 'Security & Account', content: securityPanel },
        ]}
      />
    </div>
  );
};
