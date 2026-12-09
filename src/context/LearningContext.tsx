import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ALL_LEARNING_PATHS, getCourseBySlug, getPathBySlug } from '../data/catalog';
import { getCourseCurriculum } from '../data/courseContent';
import {
  ACHIEVEMENT_DEFINITIONS,
  DEFAULT_NOTIFICATION_PREFS,
} from '../types/account';
import type {
  AchievementUnlock,
  AssessmentAttemptRecord,
  AuthSession,
  AvatarTone,
  CertificateRecord,
  CourseEnrolment,
  LearningActivityEvent,
  LearningPathEnrolment,
  LessonBookmark,
  LessonNote,
  NotificationItem,
  NotificationPreferences,
  OnboardingPreferences,
  PendingEnrolmentIntent,
  UserAccount,
  UserProfile,
} from '../types/account';
import {
  generateSalt,
  hashPassword,
  validateEmailFormat,
  validatePasswordStrength,
  verifyPassword,
} from '../utils/authCrypto';
import {
  buildCertificateReference,
  evaluateUnlockedAchievements,
  getCourseLessonIds,
} from '../utils/learningMetrics';

export type CourseEnrolmentStatus = 'not_enrolled' | 'enrolled' | 'completed';

interface PersistedAccountStore {
  accounts: UserAccount[];
  profiles: Record<string, UserProfile>;
  onboarding: Record<string, OnboardingPreferences>;
  notificationPrefs: Record<string, NotificationPreferences>;
  courseEnrolments: Record<string, CourseEnrolment[]>;
  pathEnrolments: Record<string, LearningPathEnrolment[]>;
  certificates: Record<string, CertificateRecord[]>;
  achievements: Record<string, AchievementUnlock[]>;
  notifications: Record<string, NotificationItem[]>;
  activities: Record<string, LearningActivityEvent[]>;
  lessonNotes: Record<string, LessonNote[]>;
  lessonBookmarks: Record<string, LessonBookmark[]>;
  resetTokens: Record<string, { email: string; createdAt: string }>;
}

const STORE_KEY = 'beyori_auth_store_v1';
const LOCAL_SESSION_KEY = 'beyori_auth_session_local_v1';
const TAB_SESSION_KEY = 'beyori_auth_session_tab_v1';
const PENDING_INTENT_KEY = 'beyori_pending_intent_v1';
const DEMO_USER_ID = 'usr_demo_beyori_learner';
const DEMO_EMAIL = 'demo@beyori.example';

const EMPTY_STORE: PersistedAccountStore = {
  accounts: [],
  profiles: {},
  onboarding: {},
  notificationPrefs: {},
  courseEnrolments: {},
  pathEnrolments: {},
  certificates: {},
  achievements: {},
  notifications: {},
  activities: {},
  lessonNotes: {},
  lessonBookmarks: {},
  resetTokens: {},
};

export const DEFAULT_ONBOARDING: OnboardingPreferences = {
  interests: [],
  goals: [],
  currentStep: 1,
  completed: false,
  skipped: false,
};

function normalizeCourseEnrolment(raw: Partial<CourseEnrolment>): CourseEnrolment {
  const legacyStatus = raw.status as string | undefined;
  const completedLessonIds = Array.isArray(raw.completedLessonIds) ? raw.completedLessonIds : [];
  let status: CourseEnrolment['status'] = 'not_started';
  if (legacyStatus === 'completed') {
    status = 'completed';
  } else if (legacyStatus === 'in_progress' || completedLessonIds.length > 0) {
    status = 'in_progress';
  } else {
    status = 'not_started';
  }

  return {
    courseSlug: raw.courseSlug ?? '',
    enrolledAt: raw.enrolledAt ?? new Date().toISOString(),
    lastAccessedAt: raw.lastAccessedAt ?? raw.enrolledAt,
    lastLessonId: raw.lastLessonId,
    status,
    completedLessonIds,
    activitySubmissions:
      raw.activitySubmissions && typeof raw.activitySubmissions === 'object'
        ? raw.activitySubmissions
        : {},
    assessmentAttempts:
      raw.assessmentAttempts && typeof raw.assessmentAttempts === 'object'
        ? raw.assessmentAttempts
        : {},
    trackedMinutes: typeof raw.trackedMinutes === 'number' ? raw.trackedMinutes : 0,
    completedAt: raw.completedAt,
  };
}

function readStore(): PersistedAccountStore {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return EMPTY_STORE;
    const parsed = JSON.parse(raw) as Partial<PersistedAccountStore>;

    const rawCourseMap =
      parsed.courseEnrolments && typeof parsed.courseEnrolments === 'object'
        ? parsed.courseEnrolments
        : {};
    const normalizedCourseMap: Record<string, CourseEnrolment[]> = {};
    for (const [uid, list] of Object.entries(rawCourseMap)) {
      normalizedCourseMap[uid] = Array.isArray(list)
        ? list.map((item) => normalizeCourseEnrolment(item))
        : [];
    }

    return {
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
      profiles: parsed.profiles && typeof parsed.profiles === 'object' ? parsed.profiles : {},
      onboarding:
        parsed.onboarding && typeof parsed.onboarding === 'object' ? parsed.onboarding : {},
      notificationPrefs:
        parsed.notificationPrefs && typeof parsed.notificationPrefs === 'object'
          ? parsed.notificationPrefs
          : {},
      courseEnrolments: normalizedCourseMap,
      pathEnrolments:
        parsed.pathEnrolments && typeof parsed.pathEnrolments === 'object'
          ? parsed.pathEnrolments
          : {},
      certificates:
        parsed.certificates && typeof parsed.certificates === 'object' ? parsed.certificates : {},
      achievements:
        parsed.achievements && typeof parsed.achievements === 'object' ? parsed.achievements : {},
      notifications:
        parsed.notifications && typeof parsed.notifications === 'object'
          ? parsed.notifications
          : {},
      activities:
        parsed.activities && typeof parsed.activities === 'object' ? parsed.activities : {},
      lessonNotes:
        parsed.lessonNotes && typeof parsed.lessonNotes === 'object' ? parsed.lessonNotes : {},
      lessonBookmarks:
        parsed.lessonBookmarks && typeof parsed.lessonBookmarks === 'object'
          ? parsed.lessonBookmarks
          : {},
      resetTokens:
        parsed.resetTokens && typeof parsed.resetTokens === 'object' ? parsed.resetTokens : {},
    };
  } catch {
    return EMPTY_STORE;
  }
}

function readSession(): AuthSession | null {
  try {
    const tabRaw = window.sessionStorage.getItem(TAB_SESSION_KEY);
    if (tabRaw) return JSON.parse(tabRaw) as AuthSession;
    const localRaw = window.localStorage.getItem(LOCAL_SESSION_KEY);
    if (localRaw) return JSON.parse(localRaw) as AuthSession;
    return null;
  } catch {
    return null;
  }
}

function writeSession(session: AuthSession | null): void {
  try {
    window.sessionStorage.removeItem(TAB_SESSION_KEY);
    window.localStorage.removeItem(LOCAL_SESSION_KEY);
    if (!session) return;
    if (session.rememberMe) {
      window.localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(session));
    } else {
      window.sessionStorage.setItem(TAB_SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function readPendingIntent(): PendingEnrolmentIntent | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_INTENT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PendingEnrolmentIntent;
  } catch {
    return null;
  }
}

function writePendingIntent(intent: PendingEnrolmentIntent | null): void {
  try {
    if (!intent) {
      window.sessionStorage.removeItem(PENDING_INTENT_KEY);
    } else {
      window.sessionStorage.setItem(PENDING_INTENT_KEY, JSON.stringify(intent));
    }
  } catch {
    // Ignore
  }
}

function daysAgoIso(daysAgo: number, hoursOffset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(d.getHours() - hoursOffset);
  return d.toISOString();
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Reconciles achievements and certificates for a user after any enrolment/completion mutation,
 * emitting notifications only when genuinely new milestones or certificates unlock.
 */
function syncMilestonesAndCertificates(
  store: PersistedAccountStore,
  targetUserId: string
): PersistedAccountStore {
  const now = new Date().toISOString();
  const profile = store.profiles[targetUserId];
  const learnerFullName = profile?.fullName || 'BEYORI Learner';
  const prefs = store.notificationPrefs[targetUserId] ?? DEFAULT_NOTIFICATION_PREFS;
  const userCourses = store.courseEnrolments[targetUserId] ?? [];
  const userPaths = store.pathEnrolments[targetUserId] ?? [];
  const existingCerts = store.certificates[targetUserId] ?? [];
  const existingAchievements = store.achievements[targetUserId] ?? [];
  const existingNotifications = store.notifications[targetUserId] ?? [];
  const existingActivities = store.activities[targetUserId] ?? [];

  const nextCerts = [...existingCerts];
  const nextAchievements = [...existingAchievements];
  const nextNotifications = [...existingNotifications];
  const nextActivities = [...existingActivities];

  // 1. Issue certificates strictly for completed courses where certificateAvailable === true
  for (const enrolment of userCourses) {
    if (enrolment.status !== 'completed') continue;
    const course = getCourseBySlug(enrolment.courseSlug);
    if (!course || !course.certificateAvailable) continue;
    if (nextCerts.some((c) => c.courseSlug === course.slug)) continue;

    const cert: CertificateRecord = {
      id: makeId('cert'),
      referenceCode: buildCertificateReference(course.slug, targetUserId),
      courseSlug: course.slug,
      courseTitle: course.title,
      learnerName: learnerFullName,
      issuedAt: enrolment.completedAt ?? now,
    };
    nextCerts.unshift(cert);
    nextActivities.unshift({
      id: makeId('act'),
      type: 'certificate_earned',
      title: `Certificate earned: ${course.title}`,
      detail: `Reference ${cert.referenceCode}`,
      timestamp: now,
      destination: '/app/achievements',
    });
    if (prefs.milestones) {
      nextNotifications.unshift({
        id: makeId('notif'),
        type: 'milestone',
        title: 'Certificate ready',
        message: `Your completion certificate for "${course.title}" is available to view and download.`,
        createdAt: now,
        read: false,
        destination: '/app/achievements',
      });
    }
  }

  // 2. Unlock achievements whose criteria are genuinely met
  const metIds = evaluateUnlockedAchievements(
    userCourses,
    userPaths,
    nextActivities,
    ALL_LEARNING_PATHS
  );

  for (const achievementId of metIds) {
    if (nextAchievements.some((a) => a.id === achievementId)) continue;
    const def = ACHIEVEMENT_DEFINITIONS.find((d) => d.id === achievementId);
    if (!def) continue;

    nextAchievements.push({ id: achievementId, unlockedAt: now });
    nextActivities.unshift({
      id: makeId('act'),
      type: 'achievement_unlocked',
      title: `Achievement unlocked: ${def.title}`,
      detail: def.description,
      timestamp: now,
      destination: '/app/achievements',
    });
    if (prefs.milestones) {
      nextNotifications.unshift({
        id: makeId('notif'),
        type: 'milestone',
        title: `Milestone unlocked: ${def.title}`,
        message: def.description,
        createdAt: now,
        read: false,
        destination: '/app/achievements',
      });
    }
  }

  return {
    ...store,
    certificates: { ...store.certificates, [targetUserId]: nextCerts },
    achievements: { ...store.achievements, [targetUserId]: nextAchievements },
    notifications: {
      ...store.notifications,
      [targetUserId]: nextNotifications.slice(0, 40),
    },
    activities: {
      ...store.activities,
      [targetUserId]: nextActivities.slice(0, 50),
    },
  };
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  userId?: string;
  needsOnboarding?: boolean;
  completedIntent?: PendingEnrolmentIntent | null;
  alreadyEnrolled?: boolean;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface SignInPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface ProfileUpdatePayload {
  firstName: string;
  lastName: string;
  bio?: string;
  avatarTone?: AvatarTone;
}

interface LearningContextValue {
  isAuthenticated: boolean;
  isDemoAccount: boolean;
  hasDemoAccountData: boolean;
  currentUser: UserAccount | null;
  profile: UserProfile | null;
  learnerName: string;
  learnerEmail: string;
  onboarding: OnboardingPreferences;
  hasCompletedOnboarding: boolean;
  notificationPrefs: NotificationPreferences;
  courseEnrolments: CourseEnrolment[];
  pathEnrolments: LearningPathEnrolment[];
  certificates: CertificateRecord[];
  achievements: AchievementUnlock[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  activities: LearningActivityEvent[];
  lessonNotes: LessonNote[];
  lessonBookmarks: LessonBookmark[];
  enrolledCourses: string[];
  completedCourses: string[];
  enrolledPaths: string[];
  pendingIntent: PendingEnrolmentIntent | null;

  register: (
    payload: RegisterPayload,
    intentOverride?: PendingEnrolmentIntent | null
  ) => Promise<AuthActionResult>;
  signIn: (
    payload: SignInPayload,
    intentOverride?: PendingEnrolmentIntent | null
  ) => Promise<AuthActionResult>;
  enterDemoAccount: (intentOverride?: PendingEnrolmentIntent | null) => Promise<{
    completedIntent?: PendingEnrolmentIntent | null;
    alreadyEnrolled?: boolean;
  }>;
  resetDemoAccount: () => Promise<void>;
  signOut: () => void;
  requestPasswordReset: (email: string) => { ok: boolean; token?: string; accountFound: boolean };
  resetPassword: (email: string, token: string, newPassword: string) => Promise<AuthActionResult>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthActionResult>;

  updateProfile: (payload: ProfileUpdatePayload) => void;
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  setPendingIntent: (intent: PendingEnrolmentIntent | null) => void;
  updateOnboarding: (patch: Partial<OnboardingPreferences>) => void;
  completeOnboarding: (options?: { skipped?: boolean }) => void;

  getCourseStatus: (courseSlug: string) => CourseEnrolmentStatus;
  getCourseEnrolment: (courseSlug: string) => CourseEnrolment | undefined;
  isPathEnrolled: (pathSlug: string) => boolean;
  enrolCourse: (courseSlug: string) => boolean;
  markCourseCompleted: (courseSlug: string) => void;
  /** Enrols ONLY in the learning path — never auto-enrols courses inside the path */
  enrolPathOnly: (pathSlug: string) => boolean;

  setLastAccessedLesson: (courseSlug: string, lessonId: string) => void;
  completeLesson: (
    courseSlug: string,
    lessonId: string,
    durationMinutes: number,
    lessonTitle?: string
  ) => { newlyCompleted: boolean; courseJustCompleted: boolean };
  submitActivity: (
    courseSlug: string,
    lessonId: string,
    response: string,
    durationMinutes: number,
    lessonTitle?: string
  ) => { courseJustCompleted: boolean };
  submitAssessmentAttempt: (
    courseSlug: string,
    lessonId: string,
    attempt: Omit<AssessmentAttemptRecord, 'attemptNumber' | 'submittedAt'>,
    durationMinutes: number,
    lessonTitle?: string
  ) => { courseJustCompleted: boolean };
  resetAssessmentAttempts: (courseSlug: string, lessonId: string) => void;
  saveLessonNote: (courseSlug: string, lessonId: string, content: string, noteId?: string) => void;
  deleteLessonNote: (noteId: string) => void;
  toggleLessonBookmark: (
    courseSlug: string,
    lessonId: string,
    lessonTitle: string,
    courseTitle: string
  ) => boolean;
  isLessonBookmarked: (courseSlug: string, lessonId: string) => boolean;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<PersistedAccountStore>(() => readStore());
  const [session, setSession] = useState<AuthSession | null>(() => {
    const initialStore = readStore();
    const initialSession = readSession();
    if (!initialSession) return null;
    const exists = initialStore.accounts.some((a) => a.id === initialSession.userId);
    return exists ? initialSession : null;
  });
  const [pendingIntent, setPendingIntentState] = useState<PendingEnrolmentIntent | null>(() =>
    readPendingIntent()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage errors
    }
  }, [store]);

  const setPendingIntent = useCallback((intent: PendingEnrolmentIntent | null) => {
    setPendingIntentState(intent);
    writePendingIntent(intent);
  }, []);

  const currentUser = useMemo(() => {
    if (!session) return null;
    return store.accounts.find((a) => a.id === session.userId) ?? null;
  }, [session, store.accounts]);

  const isAuthenticated = Boolean(currentUser);
  const isDemoAccount = Boolean(currentUser?.isDemoAccount);
  const userId = currentUser?.id ?? null;

  const profile = useMemo(() => {
    if (!userId) return null;
    return store.profiles[userId] ?? null;
  }, [userId, store.profiles]);

  const onboarding = useMemo<OnboardingPreferences>(() => {
    if (!userId) return DEFAULT_ONBOARDING;
    return store.onboarding[userId] ?? DEFAULT_ONBOARDING;
  }, [userId, store.onboarding]);

  const notificationPrefs = useMemo<NotificationPreferences>(() => {
    if (!userId) return DEFAULT_NOTIFICATION_PREFS;
    return store.notificationPrefs[userId] ?? DEFAULT_NOTIFICATION_PREFS;
  }, [userId, store.notificationPrefs]);

  const courseEnrolments = useMemo<CourseEnrolment[]>(() => {
    if (!userId) return [];
    return store.courseEnrolments[userId] ?? [];
  }, [userId, store.courseEnrolments]);

  const pathEnrolments = useMemo<LearningPathEnrolment[]>(() => {
    if (!userId) return [];
    return store.pathEnrolments[userId] ?? [];
  }, [userId, store.pathEnrolments]);

  const certificates = useMemo<CertificateRecord[]>(() => {
    if (!userId) return [];
    return store.certificates[userId] ?? [];
  }, [userId, store.certificates]);

  const achievements = useMemo<AchievementUnlock[]>(() => {
    if (!userId) return [];
    return store.achievements[userId] ?? [];
  }, [userId, store.achievements]);

  const notifications = useMemo<NotificationItem[]>(() => {
    if (!userId) return [];
    return store.notifications[userId] ?? [];
  }, [userId, store.notifications]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const activities = useMemo<LearningActivityEvent[]>(() => {
    if (!userId) return [];
    return store.activities[userId] ?? [];
  }, [userId, store.activities]);

  const lessonNotes = useMemo<LessonNote[]>(() => {
    if (!userId) return [];
    return store.lessonNotes[userId] ?? [];
  }, [userId, store.lessonNotes]);

  const lessonBookmarks = useMemo<LessonBookmark[]>(() => {
    if (!userId) return [];
    return store.lessonBookmarks[userId] ?? [];
  }, [userId, store.lessonBookmarks]);

  const enrolledCourses = useMemo(
    () => courseEnrolments.map((e) => e.courseSlug),
    [courseEnrolments]
  );

  const completedCourses = useMemo(
    () => courseEnrolments.filter((e) => e.status === 'completed').map((e) => e.courseSlug),
    [courseEnrolments]
  );

  const enrolledPaths = useMemo(
    () => pathEnrolments.map((e) => e.pathSlug),
    [pathEnrolments]
  );

  const applyCourseEnrol = (
    draft: PersistedAccountStore,
    targetUserId: string,
    courseSlug: string
  ): PersistedAccountStore => {
    const existing = draft.courseEnrolments[targetUserId] ?? [];
    if (existing.some((e) => e.courseSlug === courseSlug)) return draft;

    const course = getCourseBySlug(courseSlug);
    const now = new Date().toISOString();
    const prefs = draft.notificationPrefs[targetUserId] ?? DEFAULT_NOTIFICATION_PREFS;

    const nextCourse: CourseEnrolment = {
      courseSlug,
      enrolledAt: now,
      lastAccessedAt: now,
      status: 'not_started',
      completedLessonIds: [],
      trackedMinutes: 0,
    };

    const nextActivities: LearningActivityEvent[] = [
      {
        id: makeId('act'),
        type: 'course_enrolled',
        title: `Enrolled in ${course?.title ?? courseSlug}`,
        detail: `${course?.categoryLabel ?? 'Course'} · ${course?.duration ?? ''}`,
        timestamp: now,
        destination: `/courses/${courseSlug}`,
      },
      ...(draft.activities[targetUserId] ?? []),
    ];

    const nextNotifications = [...(draft.notifications[targetUserId] ?? [])];
    if (prefs.enrolments) {
      nextNotifications.unshift({
        id: makeId('notif'),
        type: 'enrolment',
        title: 'Course enrolment confirmed',
        message: `You are now enrolled in "${course?.title ?? courseSlug}". Start whenever you are ready.`,
        createdAt: now,
        read: false,
        destination: `/courses/${courseSlug}`,
      });
    }

    const updated: PersistedAccountStore = {
      ...draft,
      courseEnrolments: {
        ...draft.courseEnrolments,
        [targetUserId]: [nextCourse, ...existing],
      },
      activities: { ...draft.activities, [targetUserId]: nextActivities },
      notifications: { ...draft.notifications, [targetUserId]: nextNotifications },
    };

    return syncMilestonesAndCertificates(updated, targetUserId);
  };

  const applyPathEnrol = (
    draft: PersistedAccountStore,
    targetUserId: string,
    pathSlug: string
  ): PersistedAccountStore => {
    const existing = draft.pathEnrolments[targetUserId] ?? [];
    if (existing.some((e) => e.pathSlug === pathSlug)) return draft;

    const pathObj = getPathBySlug(pathSlug);
    const now = new Date().toISOString();
    const prefs = draft.notificationPrefs[targetUserId] ?? DEFAULT_NOTIFICATION_PREFS;

    const nextActivities: LearningActivityEvent[] = [
      {
        id: makeId('act'),
        type: 'path_enrolled',
        title: `Joined learning path: ${pathObj?.title ?? pathSlug}`,
        detail: `${pathObj?.courses.length ?? 0} courses in sequence (courses enrolled independently)`,
        timestamp: now,
        destination: `/paths/${pathSlug}`,
      },
      ...(draft.activities[targetUserId] ?? []),
    ];

    const nextNotifications = [...(draft.notifications[targetUserId] ?? [])];
    if (prefs.enrolments) {
      nextNotifications.unshift({
        id: makeId('notif'),
        type: 'enrolment',
        title: 'Learning path joined',
        message: `Joined "${pathObj?.title ?? pathSlug}". Choose individual courses inside the path to enrol.`,
        createdAt: now,
        read: false,
        destination: `/paths/${pathSlug}`,
      });
    }

    const updated: PersistedAccountStore = {
      ...draft,
      pathEnrolments: {
        ...draft.pathEnrolments,
        [targetUserId]: [{ pathSlug, enrolledAt: now }, ...existing],
      },
      activities: { ...draft.activities, [targetUserId]: nextActivities },
      notifications: { ...draft.notifications, [targetUserId]: nextNotifications },
    };

    return syncMilestonesAndCertificates(updated, targetUserId);
  };

  const applyIntentToStore = (
    draft: PersistedAccountStore,
    targetUserId: string,
    intent: PendingEnrolmentIntent | null
  ): PersistedAccountStore => {
    if (!intent) return draft;
    return intent.type === 'course'
      ? applyCourseEnrol(draft, targetUserId, intent.slug)
      : applyPathEnrol(draft, targetUserId, intent.slug);
  };

  const register = useCallback(
    async (
      payload: RegisterPayload,
      intentOverride?: PendingEnrolmentIntent | null
    ): Promise<AuthActionResult> => {
      const firstName = payload.firstName.trim();
      const lastName = payload.lastName.trim();
      const normalizedEmail = payload.email.trim().toLowerCase();

      if (!firstName || !lastName) {
        return { ok: false, error: 'Please provide both your first and last name.' };
      }
      if (!validateEmailFormat(normalizedEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      const pwCheck = validatePasswordStrength(payload.password);
      if (!pwCheck.valid) {
        return { ok: false, error: pwCheck.message ?? 'Please choose a stronger password.' };
      }

      const duplicate = store.accounts.some(
        (acc) => acc.email.toLowerCase() === normalizedEmail
      );
      if (duplicate) {
        return {
          ok: false,
          error: 'An account with this email address already exists. Please sign in instead.',
        };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(payload.password, salt);
      const now = new Date().toISOString();
      const newUserId = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      const newAccount: UserAccount = {
        id: newUserId,
        email: normalizedEmail,
        passwordSalt: salt,
        passwordHash,
        createdAt: now,
        isDemoAccount: false,
      };

      const newProfile: UserProfile = {
        userId: newUserId,
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`,
        avatarTone: 'forest',
        updatedAt: now,
      };

      const activeIntent = intentOverride !== undefined ? intentOverride : pendingIntent;

      setStore((prev) => {
        const base: PersistedAccountStore = {
          ...prev,
          accounts: [...prev.accounts, newAccount],
          profiles: { ...prev.profiles, [newUserId]: newProfile },
          onboarding: { ...prev.onboarding, [newUserId]: { ...DEFAULT_ONBOARDING } },
          notificationPrefs: {
            ...prev.notificationPrefs,
            [newUserId]: { ...DEFAULT_NOTIFICATION_PREFS },
          },
          courseEnrolments: { ...prev.courseEnrolments, [newUserId]: [] },
          pathEnrolments: { ...prev.pathEnrolments, [newUserId]: [] },
          certificates: { ...prev.certificates, [newUserId]: [] },
          achievements: { ...prev.achievements, [newUserId]: [] },
          notifications: { ...prev.notifications, [newUserId]: [] },
          activities: { ...prev.activities, [newUserId]: [] },
          lessonNotes: { ...prev.lessonNotes, [newUserId]: [] },
          lessonBookmarks: { ...prev.lessonBookmarks, [newUserId]: [] },
        };
        return base;
      });

      const nextSession: AuthSession = {
        userId: newUserId,
        rememberMe: true,
        signedInAt: now,
      };
      setSession(nextSession);
      writeSession(nextSession);

      // Preserve any pending enrolment intent across onboarding so finishing or skipping onboarding
      // completes the enrolment and returns the learner directly to their intended course or path.
      if (activeIntent) {
        setPendingIntent(activeIntent);
      }

      return {
        ok: true,
        userId: newUserId,
        needsOnboarding: true,
        completedIntent: null,
      };
    },
    [pendingIntent, setPendingIntent, store.accounts]
  );

  const signIn = useCallback(
    async (
      payload: SignInPayload,
      intentOverride?: PendingEnrolmentIntent | null
    ): Promise<AuthActionResult> => {
      const normalizedEmail = payload.email.trim().toLowerCase();
      if (!validateEmailFormat(normalizedEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }

      const account = store.accounts.find(
        (acc) => acc.email.toLowerCase() === normalizedEmail
      );
      if (!account) {
        return {
          ok: false,
          error:
            'No account found for this email address. Check for typos or create a free account.',
        };
      }

      const validPassword = await verifyPassword(
        payload.password,
        account.passwordSalt,
        account.passwordHash
      );
      if (!validPassword) {
        return {
          ok: false,
          error: 'Incorrect password. Try again or reset your password.',
        };
      }

      const userOnboarding = store.onboarding[account.id] ?? DEFAULT_ONBOARDING;
      const needsOnboarding = !userOnboarding.completed && !userOnboarding.skipped;
      const activeIntent = intentOverride !== undefined ? intentOverride : pendingIntent;

      let alreadyEnrolled = false;
      if (activeIntent && !needsOnboarding) {
        if (activeIntent.type === 'course') {
          alreadyEnrolled = (store.courseEnrolments[account.id] ?? []).some(
            (e) => e.courseSlug === activeIntent.slug
          );
        } else {
          alreadyEnrolled = (store.pathEnrolments[account.id] ?? []).some(
            (e) => e.pathSlug === activeIntent.slug
          );
        }
        setStore((prev) => applyIntentToStore(prev, account.id, activeIntent));
        setPendingIntent(null);
      } else if (activeIntent && needsOnboarding) {
        setPendingIntent(activeIntent);
      }

      const nextSession: AuthSession = {
        userId: account.id,
        rememberMe: payload.rememberMe,
        signedInAt: new Date().toISOString(),
      };
      setSession(nextSession);
      writeSession(nextSession);

      return {
        ok: true,
        userId: account.id,
        needsOnboarding,
        completedIntent: needsOnboarding ? null : activeIntent,
        alreadyEnrolled,
      };
    },
    [
      pendingIntent,
      setPendingIntent,
      store.accounts,
      store.courseEnrolments,
      store.onboarding,
      store.pathEnrolments,
    ]
  );

  /**
   * Builds fresh, reproducible demonstration learner data for DEMO_USER_ID only.
   * Never modifies ordinary registered learner accounts.
   */
  const seedDemoUserIntoStore = useCallback(async (forceReset: boolean, intent?: PendingEnrolmentIntent | null) => {
    const salt = generateSalt();
    const passwordHash = await hashPassword('DemoBeyori2026', salt);

    const frontendCourse = getCourseBySlug('modern-frontend-foundations');
    const designCurriculum = getCourseCurriculum('interface-design-systems');
    const frontendLessons = frontendCourse ? getCourseLessonIds(frontendCourse) : [];
    // Complete all required lessons in Design Systems EXCEPT the final assessment so judges can complete the course live
    const designCompleted = designCurriculum
      ? designCurriculum.requiredLessons
          .filter((l) => l.kind !== 'assessment')
          .map((l) => l.id)
      : ['0:0', '0:1', '1:0', '1:1', '1:2', '2:0', '2:1'];
    const designResumeLesson =
      designCurriculum?.allLessons.find((l) => l.kind === 'assessment')?.id ?? '3:1';

    const demoAccount: UserAccount = {
      id: DEMO_USER_ID,
      email: DEMO_EMAIL,
      passwordSalt: salt,
      passwordHash,
      createdAt: daysAgoIso(14),
      isDemoAccount: true,
    };

    const demoProfile: UserProfile = {
      userId: DEMO_USER_ID,
      firstName: 'Alex',
      lastName: 'Rivera',
      fullName: 'Alex Rivera',
      bio: 'Final-year computer science student building practical product engineering and interface design skills.',
      avatarTone: 'forest',
      updatedAt: daysAgoIso(2),
    };

    const demoOnboarding: OnboardingPreferences = {
      role: 'student',
      interests: ['technology', 'design', 'data-analytics'],
      goals: ['prepare-career', 'develop-skills'],
      experienceLevel: 'some-experience',
      currentStep: 5,
      completed: true,
      skipped: false,
      completedAt: daysAgoIso(14),
    };

    const demoCourseEnrolments: CourseEnrolment[] = [
      {
        courseSlug: 'interface-design-systems',
        enrolledAt: daysAgoIso(6),
        lastAccessedAt: daysAgoIso(0, 3),
        lastLessonId: designResumeLesson,
        status: 'in_progress',
        completedLessonIds: designCompleted,
        activitySubmissions: {
          '0:1': {
            response:
              'Structured headings using Space Grotesk (700/600) with fluid clamp() scales paired with Inter 16px/1.6 body copy for mobile and desktop legibility.',
            submittedAt: daysAgoIso(5, 2),
          },
          '1:1': {
            response:
              'Audited all primary, muted, and badge colour pairings against WCAG 2.1 AA. Replaced light text on Mist surfaces with #4F5B53 (5.91:1) and reserved Electric Lime for fills paired with Deep Forest ink (13.86:1).',
            submittedAt: daysAgoIso(2, 4),
          },
          '2:1': {
            response:
              'Specified hover, keyboard focus-visible, pressed, disabled, and loading states across buttons, inputs, and dialogs with 44px minimum touch targets.',
            submittedAt: daysAgoIso(0, 3),
          },
        },
        assessmentAttempts: {},
        trackedMinutes: 295,
      },
      {
        courseSlug: 'applied-data-analytics-sql',
        enrolledAt: daysAgoIso(1),
        lastAccessedAt: daysAgoIso(1),
        status: 'not_started',
        completedLessonIds: [],
        trackedMinutes: 0,
      },
      {
        courseSlug: 'modern-frontend-foundations',
        enrolledAt: daysAgoIso(12),
        lastAccessedAt: daysAgoIso(4),
        status: 'completed',
        completedLessonIds: frontendLessons,
        trackedMinutes: 480,
        completedAt: daysAgoIso(4),
      },
    ];

    const demoPathEnrolments: LearningPathEnrolment[] = [
      {
        pathSlug: 'modern-web-engineering',
        enrolledAt: daysAgoIso(12),
      },
    ];

    const demoCert: CertificateRecord = {
      id: 'cert_demo_frontend',
      referenceCode: 'BEY-2026-MFF-DEMO',
      courseSlug: 'modern-frontend-foundations',
      courseTitle: 'Modern Frontend Engineering Foundations',
      learnerName: 'Alex Rivera',
      issuedAt: daysAgoIso(4),
    };

    const demoActivities: LearningActivityEvent[] = [
      {
        id: 'act_demo_1',
        type: 'lesson_completed',
        title: 'Completed lesson in Design Systems & Accessible Visual Hierarchy',
        detail: 'Anatomy of resilient buttons, inputs, and dialogs · 50 min',
        timestamp: daysAgoIso(0, 3),
        minutes: 50,
        destination: '/courses/interface-design-systems',
      },
      {
        id: 'act_demo_2',
        type: 'course_enrolled',
        title: 'Enrolled in Applied Data Analysis with Spreadsheets & SQL',
        detail: 'Data & Analytics · 7 hours',
        timestamp: daysAgoIso(1, 2),
        destination: '/courses/applied-data-analytics-sql',
      },
      {
        id: 'act_demo_3',
        type: 'lesson_completed',
        title: 'Completed lesson in Design Systems & Accessible Visual Hierarchy',
        detail: 'Running WCAG AA contrast audits on real surfaces · 45 min',
        timestamp: daysAgoIso(2, 4),
        minutes: 45,
        destination: '/courses/interface-design-systems',
      },
      {
        id: 'act_demo_4',
        type: 'certificate_earned',
        title: 'Certificate earned: Modern Frontend Engineering Foundations',
        detail: 'Reference BEY-2026-MFF-DEMO',
        timestamp: daysAgoIso(4, 1),
        destination: '/app/achievements',
      },
      {
        id: 'act_demo_5',
        type: 'course_completed',
        title: 'Completed Modern Frontend Engineering Foundations',
        detail: 'All 4 modules and 11 lessons finished · 90 min final project',
        timestamp: daysAgoIso(4, 2),
        minutes: 90,
        destination: '/courses/modern-frontend-foundations',
      },
      {
        id: 'act_demo_6',
        type: 'lesson_completed',
        title: 'Completed lesson in Design Systems & Accessible Visual Hierarchy',
        detail: 'Type scale proportions across viewports · 35 min',
        timestamp: daysAgoIso(5, 3),
        minutes: 35,
        destination: '/courses/interface-design-systems',
      },
      {
        id: 'act_demo_7',
        type: 'path_enrolled',
        title: 'Joined learning path: Modern Web & Product Engineering',
        detail: '4 courses in sequence (courses enrolled independently)',
        timestamp: daysAgoIso(12),
        destination: '/paths/modern-web-engineering',
      },
    ];

    const demoAchievements: AchievementUnlock[] = [
      { id: 'first-course-enrolled', unlockedAt: daysAgoIso(12) },
      { id: 'first-lesson-completed', unlockedAt: daysAgoIso(11) },
      { id: 'first-course-completed', unlockedAt: daysAgoIso(4) },
      { id: 'learning-consistency', unlockedAt: daysAgoIso(2) },
    ];

    const demoNotifications: NotificationItem[] = [
      {
        id: 'notif_demo_1',
        type: 'milestone',
        title: 'Certificate ready: Modern Frontend Engineering Foundations',
        message:
          'You completed every module. View or download your BEYORI certificate anytime.',
        createdAt: daysAgoIso(4),
        read: false,
        destination: '/app/achievements',
      },
      {
        id: 'notif_demo_2',
        type: 'enrolment',
        title: 'Enrolled in Applied Data Analysis with Spreadsheets & SQL',
        message: 'Your new free course is ready in My Learning.',
        createdAt: daysAgoIso(1),
        read: false,
        destination: '/courses/applied-data-analytics-sql',
      },
      {
        id: 'notif_demo_3',
        type: 'reminder',
        title: 'Continue your Modern Web & Product Engineering path',
        message:
          'Version Control & Collaborative Engineering is the next required course in your path.',
        createdAt: daysAgoIso(2),
        read: true,
        destination: '/paths/modern-web-engineering',
      },
    ];

    setStore((prev) => {
      const alreadyExists = prev.accounts.some((a) => a.id === DEMO_USER_ID);
      let nextStore = prev;

      if (!alreadyExists || forceReset) {
        const nextAccounts = alreadyExists
          ? prev.accounts.map((a) => (a.id === DEMO_USER_ID ? demoAccount : a))
          : [...prev.accounts, demoAccount];

        nextStore = {
          ...prev,
          accounts: nextAccounts,
          profiles: { ...prev.profiles, [DEMO_USER_ID]: demoProfile },
          onboarding: { ...prev.onboarding, [DEMO_USER_ID]: demoOnboarding },
          notificationPrefs: {
            ...prev.notificationPrefs,
            [DEMO_USER_ID]: { ...DEFAULT_NOTIFICATION_PREFS },
          },
          courseEnrolments: { ...prev.courseEnrolments, [DEMO_USER_ID]: demoCourseEnrolments },
          pathEnrolments: { ...prev.pathEnrolments, [DEMO_USER_ID]: demoPathEnrolments },
          certificates: { ...prev.certificates, [DEMO_USER_ID]: [demoCert] },
          achievements: { ...prev.achievements, [DEMO_USER_ID]: demoAchievements },
          notifications: { ...prev.notifications, [DEMO_USER_ID]: demoNotifications },
          activities: { ...prev.activities, [DEMO_USER_ID]: demoActivities },
          lessonNotes: {
            ...prev.lessonNotes,
            [DEMO_USER_ID]: [
              {
                id: 'note_demo_1',
                courseSlug: 'interface-design-systems',
                lessonId: '1:1',
                content:
                  'Remember: normal text needs >= 4.5:1 WCAG AA contrast; pair Electric Lime fills with Deep Forest ink rather than using light lime text.',
                updatedAt: daysAgoIso(2, 4),
              },
            ],
          },
          lessonBookmarks: {
            ...prev.lessonBookmarks,
            [DEMO_USER_ID]: [
              {
                courseSlug: 'interface-design-systems',
                lessonId: '1:0',
                lessonTitle: 'Brand palette vs. semantic interface tokens',
                courseTitle: 'Design Systems & Accessible Visual Hierarchy',
                createdAt: daysAgoIso(3),
              },
            ],
          },
        };
      }

      return intent ? applyIntentToStore(nextStore, DEMO_USER_ID, intent) : nextStore;
    });
  }, []);

  /**
   * Clearly labelled demonstration learner account for judging and feature walkthroughs.
   * Never touches ordinary registered accounts.
   */
  const enterDemoAccount = useCallback(
    async (intentOverride?: PendingEnrolmentIntent | null) => {
      const now = new Date().toISOString();
      const activeIntent = intentOverride !== undefined ? intentOverride : pendingIntent;

      let alreadyEnrolled = false;
      if (activeIntent) {
        if (activeIntent.type === 'course') {
          alreadyEnrolled = (store.courseEnrolments[DEMO_USER_ID] ?? []).some(
            (e) => e.courseSlug === activeIntent.slug
          );
        } else {
          alreadyEnrolled = (store.pathEnrolments[DEMO_USER_ID] ?? []).some(
            (e) => e.pathSlug === activeIntent.slug
          );
        }
      }

      await seedDemoUserIntoStore(false, activeIntent);

      const demoSession: AuthSession = {
        userId: DEMO_USER_ID,
        rememberMe: true,
        signedInAt: now,
      };
      setSession(demoSession);
      writeSession(demoSession);
      setPendingIntent(null);

      return {
        completedIntent: activeIntent ?? null,
        alreadyEnrolled,
      };
    },
    [
      pendingIntent,
      seedDemoUserIntoStore,
      setPendingIntent,
      store.courseEnrolments,
      store.pathEnrolments,
    ]
  );

  /**
   * Reproducibly resets ONLY the Demo Learner account without touching ordinary registered accounts.
   */
  const resetDemoAccount = useCallback(async () => {
    await seedDemoUserIntoStore(true, null);
  }, [seedDemoUserIntoStore]);

  const signOut = useCallback(() => {
    setSession(null);
    writeSession(null);
  }, []);

  const requestPasswordReset = useCallback(
    (email: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      const account = store.accounts.find(
        (acc) => acc.email.toLowerCase() === normalizedEmail
      );
      const token = `rst_${generateSalt(10)}`;
      if (account) {
        setStore((prev) => ({
          ...prev,
          resetTokens: {
            ...prev.resetTokens,
            [token]: { email: normalizedEmail, createdAt: new Date().toISOString() },
          },
        }));
      }
      return { ok: true, token, accountFound: Boolean(account) };
    },
    [store.accounts]
  );

  const resetPassword = useCallback(
    async (email: string, token: string, newPassword: string): Promise<AuthActionResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      const pwCheck = validatePasswordStrength(newPassword);
      if (!pwCheck.valid) {
        return { ok: false, error: pwCheck.message ?? 'Choose a stronger password.' };
      }

      const accountIndex = store.accounts.findIndex(
        (acc) => acc.email.toLowerCase() === normalizedEmail
      );
      if (accountIndex < 0) {
        return {
          ok: false,
          error: 'No registered account matches this recovery request.',
        };
      }

      const tokenRecord = token ? store.resetTokens[token] : undefined;
      if (!token || !tokenRecord || tokenRecord.email !== normalizedEmail) {
        return {
          ok: false,
          error:
            'This reset link is invalid or has already been used. Request a new password reset from Forgot Password.',
        };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(newPassword, salt);

      setStore((prev) => {
        const nextAccounts = [...prev.accounts];
        const target = nextAccounts[accountIndex];
        if (target) {
          nextAccounts[accountIndex] = {
            ...target,
            passwordSalt: salt,
            passwordHash,
          };
        }
        const nextTokens = { ...prev.resetTokens };
        if (token) delete nextTokens[token];
        return {
          ...prev,
          accounts: nextAccounts,
          resetTokens: nextTokens,
        };
      });

      return { ok: true };
    },
    [store.accounts, store.resetTokens]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<AuthActionResult> => {
      if (!currentUser) {
        return { ok: false, error: 'You must be signed in to change your password.' };
      }
      const validCurrent = await verifyPassword(
        currentPassword,
        currentUser.passwordSalt,
        currentUser.passwordHash
      );
      if (!validCurrent) {
        return { ok: false, error: 'Current password is incorrect.' };
      }
      const pwCheck = validatePasswordStrength(newPassword);
      if (!pwCheck.valid) {
        return { ok: false, error: pwCheck.message ?? 'Choose a stronger password.' };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(newPassword, salt);

      setStore((prev) => ({
        ...prev,
        accounts: prev.accounts.map((acc) =>
          acc.id === currentUser.id ? { ...acc, passwordSalt: salt, passwordHash } : acc
        ),
      }));

      return { ok: true };
    },
    [currentUser]
  );

  const updateProfile = useCallback(
    (payload: ProfileUpdatePayload) => {
      if (!userId) return;
      const firstName = payload.firstName.trim();
      const lastName = payload.lastName.trim();
      if (!firstName || !lastName) return;

      const fullName = `${firstName} ${lastName}`;
      setStore((prev) => {
        const existing = prev.profiles[userId];
        const nextProfile: UserProfile = {
          userId,
          firstName,
          lastName,
          fullName,
          bio: payload.bio?.trim() ?? existing?.bio ?? '',
          avatarTone: payload.avatarTone ?? existing?.avatarTone ?? 'forest',
          updatedAt: new Date().toISOString(),
        };
        // Keep learner name in sync on existing earned certificates
        const updatedCerts = (prev.certificates[userId] ?? []).map((cert) => ({
          ...cert,
          learnerName: fullName,
        }));
        return {
          ...prev,
          profiles: { ...prev.profiles, [userId]: nextProfile },
          certificates: { ...prev.certificates, [userId]: updatedCerts },
        };
      });
    },
    [userId]
  );

  const updateNotificationPrefs = useCallback(
    (patch: Partial<NotificationPreferences>) => {
      if (!userId) return;
      setStore((prev) => ({
        ...prev,
        notificationPrefs: {
          ...prev.notificationPrefs,
          [userId]: {
            ...(prev.notificationPrefs[userId] ?? DEFAULT_NOTIFICATION_PREFS),
            ...patch,
          },
        },
      }));
    },
    [userId]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      if (!userId) return;
      setStore((prev) => ({
        ...prev,
        notifications: {
          ...prev.notifications,
          [userId]: (prev.notifications[userId] ?? []).map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        },
      }));
    },
    [userId]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!userId) return;
    setStore((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [userId]: (prev.notifications[userId] ?? []).map((n) => ({ ...n, read: true })),
      },
    }));
  }, [userId]);

  const updateOnboarding = useCallback(
    (patch: Partial<OnboardingPreferences>) => {
      if (!userId) return;
      setStore((prev) => {
        const current = prev.onboarding[userId] ?? DEFAULT_ONBOARDING;
        return {
          ...prev,
          onboarding: {
            ...prev.onboarding,
            [userId]: { ...current, ...patch },
          },
        };
      });
    },
    [userId]
  );

  const completeOnboarding = useCallback(
    (options?: { skipped?: boolean }) => {
      if (!userId) return;
      const skipped = Boolean(options?.skipped);
      setStore((prev) => {
        const current = prev.onboarding[userId] ?? DEFAULT_ONBOARDING;
        return {
          ...prev,
          onboarding: {
            ...prev.onboarding,
            [userId]: {
              ...current,
              completed: !skipped,
              skipped,
              completedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [userId]
  );

  const getCourseEnrolment = useCallback(
    (courseSlug: string): CourseEnrolment | undefined => {
      if (!userId) return undefined;
      return courseEnrolments.find((e) => e.courseSlug === courseSlug);
    },
    [userId, courseEnrolments]
  );

  const getCourseStatus = useCallback(
    (courseSlug: string): CourseEnrolmentStatus => {
      const record = getCourseEnrolment(courseSlug);
      if (!record) return 'not_enrolled';
      return record.status === 'completed' ? 'completed' : 'enrolled';
    },
    [getCourseEnrolment]
  );

  const isPathEnrolled = useCallback(
    (pathSlug: string): boolean => {
      if (!userId) return false;
      return pathEnrolments.some((e) => e.pathSlug === pathSlug);
    },
    [userId, pathEnrolments]
  );

  const enrolCourse = useCallback(
    (courseSlug: string): boolean => {
      if (!userId) return false;
      const existing = store.courseEnrolments[userId] ?? [];
      if (existing.some((e) => e.courseSlug === courseSlug)) return false;

      setStore((prev) => applyCourseEnrol(prev, userId, courseSlug));
      return true;
    },
    [userId, store.courseEnrolments]
  );

  const markCourseCompleted = useCallback(
    (courseSlug: string) => {
      if (!userId) return;
      const course = getCourseBySlug(courseSlug);
      if (!course) return;
      const allLessonIds = getCourseLessonIds(course);
      const now = new Date().toISOString();

      setStore((prev) => {
        const list = prev.courseEnrolments[userId] ?? [];
        const existing = list.find((e) => e.courseSlug === courseSlug);
        const estimatedMins = Math.round(course.durationHours * 60);
        const prefs = prev.notificationPrefs[userId] ?? DEFAULT_NOTIFICATION_PREFS;

        const completedRecord: CourseEnrolment = existing
          ? {
              ...existing,
              status: 'completed',
              completedLessonIds: allLessonIds,
              trackedMinutes: Math.max(existing.trackedMinutes, estimatedMins),
              lastAccessedAt: now,
              completedAt: existing.completedAt ?? now,
            }
          : {
              courseSlug,
              enrolledAt: now,
              lastAccessedAt: now,
              status: 'completed',
              completedLessonIds: allLessonIds,
              trackedMinutes: estimatedMins,
              completedAt: now,
            };

        const nextList = existing
          ? list.map((e) => (e.courseSlug === courseSlug ? completedRecord : e))
          : [completedRecord, ...list];

        const nextActivities: LearningActivityEvent[] = [
          {
            id: makeId('act'),
            type: 'course_completed',
            title: `Completed ${course.title}`,
            detail: `All ${course.modules.length} modules finished`,
            timestamp: now,
            minutes: Math.max(30, estimatedMins - (existing?.trackedMinutes ?? 0)),
            destination: `/courses/${course.slug}`,
          },
          ...(prev.activities[userId] ?? []),
        ];

        const nextNotifications = [...(prev.notifications[userId] ?? [])];
        if (prefs.milestones && existing?.status !== 'completed') {
          nextNotifications.unshift({
            id: makeId('notif'),
            type: 'milestone',
            title: 'Course completed',
            message: `Well done completing "${course.title}". Your progress has been updated.`,
            createdAt: now,
            read: false,
            destination: `/courses/${course.slug}`,
          });
        }

        const updated: PersistedAccountStore = {
          ...prev,
          courseEnrolments: { ...prev.courseEnrolments, [userId]: nextList },
          activities: { ...prev.activities, [userId]: nextActivities },
          notifications: { ...prev.notifications, [userId]: nextNotifications },
        };

        return syncMilestonesAndCertificates(updated, userId);
      });
    },
    [userId]
  );

  const enrolPathOnly = useCallback(
    (pathSlug: string): boolean => {
      if (!userId) return false;
      const existing = store.pathEnrolments[userId] ?? [];
      if (existing.some((e) => e.pathSlug === pathSlug)) return false;

      setStore((prev) => applyPathEnrol(prev, userId, pathSlug));
      return true;
    },
    [userId, store.pathEnrolments]
  );

  const setLastAccessedLesson = useCallback(
    (courseSlug: string, lessonId: string) => {
      if (!userId) return;
      const now = new Date().toISOString();
      setStore((prev) => {
        const list = prev.courseEnrolments[userId] ?? [];
        if (!list.some((e) => e.courseSlug === courseSlug)) return prev;
        return {
          ...prev,
          courseEnrolments: {
            ...prev.courseEnrolments,
            [userId]: list.map((e) =>
              e.courseSlug === courseSlug
                ? { ...e, lastLessonId: lessonId, lastAccessedAt: now }
                : e
            ),
          },
        };
      });
    },
    [userId]
  );

  const finalizeLessonMutation = useCallback(
    (
      courseSlug: string,
      lessonId: string,
      durationMinutes: number,
      lessonTitle: string | undefined,
      options: {
        markComplete: boolean;
        activityResponse?: string;
        assessmentAttempt?: Omit<AssessmentAttemptRecord, 'attemptNumber' | 'submittedAt'>;
      }
    ): { newlyCompleted: boolean; courseJustCompleted: boolean } => {
      if (!userId) return { newlyCompleted: false, courseJustCompleted: false };
      const course = getCourseBySlug(courseSlug);
      const curriculum = getCourseCurriculum(courseSlug);
      const currentList = store.courseEnrolments[userId] ?? [];
      const currentEnrolment = currentList.find((e) => e.courseSlug === courseSlug);
      if (!course || !curriculum || !currentEnrolment) {
        return { newlyCompleted: false, courseJustCompleted: false };
      }

      const wasAlreadyDone = currentEnrolment.completedLessonIds.includes(lessonId);
      const newlyCompleted = options.markComplete && !wasAlreadyDone;
      const nextCompletedIds = newlyCompleted
        ? [...currentEnrolment.completedLessonIds, lessonId]
        : currentEnrolment.completedLessonIds;

      const allRequiredMet = curriculum.requiredLessons.every((req) =>
        nextCompletedIds.includes(req.id)
      );
      const courseJustCompleted =
        currentEnrolment.status !== 'completed' && allRequiredMet && curriculum.requiredLessons.length > 0;

      const now = new Date().toISOString();

      setStore((prev) => {
        const list = prev.courseEnrolments[userId] ?? [];
        const existing = list.find((e) => e.courseSlug === courseSlug);
        if (!existing) return prev;

        const completedIds =
          options.markComplete && !existing.completedLessonIds.includes(lessonId)
            ? [...existing.completedLessonIds, lessonId]
            : existing.completedLessonIds;

        const nextActivitySubmissions = options.activityResponse
          ? {
              ...(existing.activitySubmissions ?? {}),
              [lessonId]: { response: options.activityResponse, submittedAt: now },
            }
          : existing.activitySubmissions ?? {};

        const prevAttempts = existing.assessmentAttempts?.[lessonId] ?? [];
        const nextAssessmentAttempts = options.assessmentAttempt
          ? {
              ...(existing.assessmentAttempts ?? {}),
              [lessonId]: [
                ...prevAttempts,
                {
                  ...options.assessmentAttempt,
                  attemptNumber: prevAttempts.length + 1,
                  submittedAt: now,
                },
              ],
            }
          : existing.assessmentAttempts ?? {};

        const requiredAllDone =
          curriculum.requiredLessons.length > 0 &&
          curriculum.requiredLessons.every((req) => completedIds.includes(req.id));

        const nextStatus: CourseEnrolment['status'] =
          existing.status === 'completed' || requiredAllDone
            ? 'completed'
            : completedIds.length > 0
              ? 'in_progress'
              : 'not_started';

        const didJustCompleteCourse =
          existing.status !== 'completed' && nextStatus === 'completed';

        const addedMinutes =
          options.markComplete && !existing.completedLessonIds.includes(lessonId)
            ? Math.max(5, durationMinutes)
            : 0;

        const nextRecord: CourseEnrolment = {
          ...existing,
          lastLessonId: lessonId,
          lastAccessedAt: now,
          status: nextStatus,
          completedLessonIds: completedIds,
          activitySubmissions: nextActivitySubmissions,
          assessmentAttempts: nextAssessmentAttempts,
          trackedMinutes: existing.trackedMinutes + addedMinutes,
          completedAt: didJustCompleteCourse ? now : existing.completedAt,
        };

        const nextActivities = [...(prev.activities[userId] ?? [])];
        if (addedMinutes > 0) {
          nextActivities.unshift({
            id: makeId('act'),
            type: 'lesson_completed',
            title: `Completed lesson in ${course.title}`,
            detail: `${lessonTitle ?? 'Lesson'} · ${durationMinutes} min`,
            timestamp: now,
            minutes: addedMinutes,
            destination: `/learn/${course.slug}?lesson=${encodeURIComponent(lessonId)}`,
          });
        }

        const nextNotifications = [...(prev.notifications[userId] ?? [])];
        const prefs = prev.notificationPrefs[userId] ?? DEFAULT_NOTIFICATION_PREFS;

        if (didJustCompleteCourse) {
          nextActivities.unshift({
            id: makeId('act'),
            type: 'course_completed',
            title: `Completed ${course.title}`,
            detail: `All required modules and assessments finished`,
            timestamp: now,
            destination: `/courses/${course.slug}`,
          });
          if (prefs.milestones) {
            nextNotifications.unshift({
              id: makeId('notif'),
              type: 'milestone',
              title: `Course completed: ${course.title}`,
              message: `Congratulations! All completion requirements for "${course.title}" are satisfied.`,
              createdAt: now,
              read: false,
              destination: `/courses/${course.slug}`,
            });
          }
        }

        const updated: PersistedAccountStore = {
          ...prev,
          courseEnrolments: {
            ...prev.courseEnrolments,
            [userId]: list.map((e) => (e.courseSlug === courseSlug ? nextRecord : e)),
          },
          activities: { ...prev.activities, [userId]: nextActivities.slice(0, 50) },
          notifications: { ...prev.notifications, [userId]: nextNotifications.slice(0, 40) },
        };

        return syncMilestonesAndCertificates(updated, userId);
      });

      return { newlyCompleted, courseJustCompleted };
    },
    [userId, store.courseEnrolments]
  );

  const completeLesson = useCallback(
    (courseSlug: string, lessonId: string, durationMinutes: number, lessonTitle?: string) => {
      return finalizeLessonMutation(courseSlug, lessonId, durationMinutes, lessonTitle, {
        markComplete: true,
      });
    },
    [finalizeLessonMutation]
  );

  const submitActivity = useCallback(
    (
      courseSlug: string,
      lessonId: string,
      response: string,
      durationMinutes: number,
      lessonTitle?: string
    ) => {
      const res = finalizeLessonMutation(courseSlug, lessonId, durationMinutes, lessonTitle, {
        markComplete: true,
        activityResponse: response,
      });
      return { courseJustCompleted: res.courseJustCompleted };
    },
    [finalizeLessonMutation]
  );

  const submitAssessmentAttempt = useCallback(
    (
      courseSlug: string,
      lessonId: string,
      attempt: Omit<AssessmentAttemptRecord, 'attemptNumber' | 'submittedAt'>,
      durationMinutes: number,
      lessonTitle?: string
    ) => {
      const res = finalizeLessonMutation(courseSlug, lessonId, durationMinutes, lessonTitle, {
        markComplete: attempt.passed,
        assessmentAttempt: attempt,
      });
      return { courseJustCompleted: res.courseJustCompleted };
    },
    [finalizeLessonMutation]
  );

  const resetAssessmentAttempts = useCallback(
    (courseSlug: string, lessonId: string) => {
      if (!userId) return;
      setStore((prev) => {
        const list = prev.courseEnrolments[userId] ?? [];
        return {
          ...prev,
          courseEnrolments: {
            ...prev.courseEnrolments,
            [userId]: list.map((item) => {
              if (item.courseSlug !== courseSlug) return item;
              const nextAttempts = { ...(item.assessmentAttempts ?? {}) };
              delete nextAttempts[lessonId];
              return {
                ...item,
                assessmentAttempts: nextAttempts,
              };
            }),
          },
        };
      });
    },
    [userId]
  );

  const saveLessonNote = useCallback(
    (courseSlug: string, lessonId: string, content: string, noteId?: string) => {
      if (!userId) return;
      const trimmed = content.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();

      setStore((prev) => {
        const list = prev.lessonNotes[userId] ?? [];
        if (noteId) {
          return {
            ...prev,
            lessonNotes: {
              ...prev.lessonNotes,
              [userId]: list.map((n) =>
                n.id === noteId ? { ...n, content: trimmed, updatedAt: now } : n
              ),
            },
          };
        }
        const nextNote: LessonNote = {
          id: makeId('note'),
          courseSlug,
          lessonId,
          content: trimmed,
          updatedAt: now,
        };
        return {
          ...prev,
          lessonNotes: {
            ...prev.lessonNotes,
            [userId]: [nextNote, ...list],
          },
        };
      });
    },
    [userId]
  );

  const deleteLessonNote = useCallback(
    (noteId: string) => {
      if (!userId) return;
      setStore((prev) => ({
        ...prev,
        lessonNotes: {
          ...prev.lessonNotes,
          [userId]: (prev.lessonNotes[userId] ?? []).filter((n) => n.id !== noteId),
        },
      }));
    },
    [userId]
  );

  const isLessonBookmarked = useCallback(
    (courseSlug: string, lessonId: string): boolean => {
      if (!userId) return false;
      return lessonBookmarks.some(
        (b) => b.courseSlug === courseSlug && b.lessonId === lessonId
      );
    },
    [userId, lessonBookmarks]
  );

  const toggleLessonBookmark = useCallback(
    (courseSlug: string, lessonId: string, lessonTitle: string, courseTitle: string): boolean => {
      if (!userId) return false;
      const exists = lessonBookmarks.some(
        (b) => b.courseSlug === courseSlug && b.lessonId === lessonId
      );
      const now = new Date().toISOString();
      setStore((prev) => {
        const list = prev.lessonBookmarks[userId] ?? [];
        const already = list.some(
          (b) => b.courseSlug === courseSlug && b.lessonId === lessonId
        );
        const nextList = already
          ? list.filter((b) => !(b.courseSlug === courseSlug && b.lessonId === lessonId))
          : [{ courseSlug, lessonId, lessonTitle, courseTitle, createdAt: now }, ...list];
        return {
          ...prev,
          lessonBookmarks: { ...prev.lessonBookmarks, [userId]: nextList },
        };
      });
      return !exists;
    },
    [userId, lessonBookmarks]
  );

  const hasDemoAccountData = useMemo(
    () => store.accounts.some((a) => a.id === DEMO_USER_ID),
    [store.accounts]
  );

  const value = useMemo<LearningContextValue>(
    () => ({
      isAuthenticated,
      isDemoAccount,
      hasDemoAccountData,
      currentUser,
      profile,
      learnerName: profile?.firstName || profile?.fullName || currentUser?.email || '',
      learnerEmail: currentUser?.email ?? '',
      onboarding,
      hasCompletedOnboarding: onboarding.completed || onboarding.skipped,
      notificationPrefs,
      courseEnrolments,
      pathEnrolments,
      certificates,
      achievements,
      notifications,
      unreadNotificationCount,
      activities,
      lessonNotes,
      lessonBookmarks,
      enrolledCourses,
      completedCourses,
      enrolledPaths,
      pendingIntent,
      register,
      signIn,
      enterDemoAccount,
      resetDemoAccount,
      signOut,
      requestPasswordReset,
      resetPassword,
      changePassword,
      updateProfile,
      updateNotificationPrefs,
      markNotificationRead,
      markAllNotificationsRead,
      setPendingIntent,
      updateOnboarding,
      completeOnboarding,
      getCourseStatus,
      getCourseEnrolment,
      isPathEnrolled,
      enrolCourse,
      markCourseCompleted,
      enrolPathOnly,
      setLastAccessedLesson,
      completeLesson,
      submitActivity,
      submitAssessmentAttempt,
      resetAssessmentAttempts,
      saveLessonNote,
      deleteLessonNote,
      toggleLessonBookmark,
      isLessonBookmarked,
    }),
    [
      isAuthenticated,
      isDemoAccount,
      hasDemoAccountData,
      currentUser,
      profile,
      onboarding,
      notificationPrefs,
      courseEnrolments,
      pathEnrolments,
      certificates,
      achievements,
      notifications,
      unreadNotificationCount,
      activities,
      lessonNotes,
      lessonBookmarks,
      enrolledCourses,
      completedCourses,
      enrolledPaths,
      pendingIntent,
      register,
      signIn,
      enterDemoAccount,
      resetDemoAccount,
      signOut,
      requestPasswordReset,
      resetPassword,
      changePassword,
      updateProfile,
      updateNotificationPrefs,
      markNotificationRead,
      markAllNotificationsRead,
      setPendingIntent,
      updateOnboarding,
      completeOnboarding,
      getCourseStatus,
      getCourseEnrolment,
      isPathEnrolled,
      enrolCourse,
      markCourseCompleted,
      enrolPathOnly,
      setLastAccessedLesson,
      completeLesson,
      submitActivity,
      submitAssessmentAttempt,
      resetAssessmentAttempts,
      saveLessonNote,
      deleteLessonNote,
      toggleLessonBookmark,
      isLessonBookmarked,
    ]
  );

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
};

export const useLearning = (): LearningContextValue => {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used within LearningProvider');
  }
  return ctx;
};
