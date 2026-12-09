import React, { Suspense, lazy } from 'react';
import { Button, EmptyState, SkeletonCard, ToastProvider } from './design-system';
import { LearningProvider } from './context/LearningContext';
import { RouterProvider, useRouter } from './router/Router';
import { SiteLayout } from './components/SiteLayout';
import { LearnerLayout } from './components/LearnerLayout';
import { HomePage } from './pages/HomePage';
import './pages/Pages.css';
import './pages/AuthPages.css';

const CoursesPage = lazy(() =>
  import('./pages/CoursesPage').then((m) => ({ default: m.CoursesPage }))
);
const CourseDetailPage = lazy(() =>
  import('./pages/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage }))
);
const PathsPage = lazy(() =>
  import('./pages/PathsPage').then((m) => ({ default: m.PathsPage }))
);
const PathDetailPage = lazy(() =>
  import('./pages/PathDetailPage').then((m) => ({ default: m.PathDetailPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const SignInPage = lazy(() =>
  import('./pages/SignInPage').then((m) => ({ default: m.SignInPage }))
);
const SignUpPage = lazy(() =>
  import('./pages/SignUpPage').then((m) => ({ default: m.SignUpPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const OnboardingPage = lazy(() =>
  import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);
const DesignSystemPage = lazy(() =>
  import('./pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage }))
);

const LearnerOverviewPage = lazy(() =>
  import('./pages/app/LearnerOverviewPage').then((m) => ({ default: m.LearnerOverviewPage }))
);
const LearnerDiscoverPage = lazy(() =>
  import('./pages/app/LearnerDiscoverPage').then((m) => ({ default: m.LearnerDiscoverPage }))
);
const LearnerPathsPage = lazy(() =>
  import('./pages/app/LearnerPathsPage').then((m) => ({ default: m.LearnerPathsPage }))
);
const MyLearningPage = lazy(() =>
  import('./pages/app/MyLearningPage').then((m) => ({ default: m.MyLearningPage }))
);
const MyProgressPage = lazy(() =>
  import('./pages/app/MyProgressPage').then((m) => ({ default: m.MyProgressPage }))
);
const AchievementsPage = lazy(() =>
  import('./pages/app/AchievementsPage').then((m) => ({ default: m.AchievementsPage }))
);
const CompanionPage = lazy(() =>
  import('./pages/app/CompanionPage').then((m) => ({ default: m.CompanionPage }))
);
const ProfileSettingsPage = lazy(() =>
  import('./pages/app/ProfileSettingsPage').then((m) => ({ default: m.ProfileSettingsPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/app/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const CoursePlayerPage = lazy(() =>
  import('./pages/player/CoursePlayerPage').then((m) => ({ default: m.CoursePlayerPage }))
);

const RouteFallback: React.FC = () => (
  <div className="by-container" style={{ paddingBlock: 'var(--by-space-10)' }}>
    <div className="by-grid">
      <div className="by-col-span-4 by-lg-col-span-4">
        <SkeletonCard />
      </div>
      <div className="by-col-span-4 by-lg-col-span-4">
        <SkeletonCard />
      </div>
      <div className="by-col-span-4 by-lg-col-span-4">
        <SkeletonCard />
      </div>
    </div>
  </div>
);

const AppRoutes: React.FC = () => {
  const { location, navigate } = useRouter();
  const path = location.pathname.replace(/\/+$/, '') || '/';

  if (path === '/design-system') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <DesignSystemPage />
      </Suspense>
    );
  }

  if (path === '/onboarding') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <OnboardingPage />
      </Suspense>
    );
  }

  // Dedicated Distraction-Free Course Player Route (Protected + Enrolment-Gated)
  if (path.startsWith('/learn/')) {
    const slug = decodeURIComponent(path.slice('/learn/'.length));
    return (
      <Suspense fallback={<RouteFallback />}>
        <CoursePlayerPage key={slug} slug={slug} />
      </Suspense>
    );
  }

  // Protected Authenticated Learner Application Routes
  if (path === '/dashboard' || path === '/app' || path === '/app/overview') {
    return (
      <LearnerLayout pageTitle="Overview">
        <Suspense fallback={<RouteFallback />}>
          <LearnerOverviewPage />
        </Suspense>
      </LearnerLayout>
    );
  }
  if (path === '/app/discover') {
    return (
      <LearnerLayout pageTitle="Discover">
        <Suspense fallback={<RouteFallback />}>
          <LearnerDiscoverPage />
        </Suspense>
      </LearnerLayout>
    );
  }
  if (path === '/app/paths') {
    return (
      <LearnerLayout pageTitle="Learning Paths">
        <Suspense fallback={<RouteFallback />}>
          <LearnerPathsPage />
        </Suspense>
      </LearnerLayout>
    );
  }
  if (path === '/app/learning') {
    return (
      <LearnerLayout pageTitle="My Learning">
        <Suspense fallback={<RouteFallback />}>
          <MyLearningPage />
        </Suspense>
      </LearnerLayout>
    );
  }
  if (path === '/app/progress') {
    return (
      <LearnerLayout pageTitle="My Progress">
        <Suspense fallback={<RouteFallback />}>
          <MyProgressPage />
        </Suspense>
      </LearnerLayout>
    );
  }
  if (path === '/app/achievements') {
    return (
      <LearnerLayout pageTitle="Achievements & Certificates">
        <Suspense fallback={<RouteFallback />}>
          <AchievementsPage />
        </Suspense>
      </LearnerLayout>
    );
  }
  if (path === '/app/companion') {
    return (
      <LearnerLayout pageTitle="AI Learning Companion">
        <Suspense fallback={<RouteFallback />}>
          <CompanionPage />
        </Suspense>
      </LearnerLayout>
    );
  }
  if (path === '/app/settings') {
    return (
      <LearnerLayout pageTitle="Profile & Settings">
        <Suspense fallback={<RouteFallback />}>
          <ProfileSettingsPage />
        </Suspense>
      </LearnerLayout>
    );
  }
  if (path === '/app/notifications') {
    return (
      <LearnerLayout pageTitle="Notifications">
        <Suspense fallback={<RouteFallback />}>
          <NotificationsPage />
        </Suspense>
      </LearnerLayout>
    );
  }

  // Public Website & Authentication Routes
  let content: React.ReactNode;

  if (path === '/') {
    content = <HomePage />;
  } else if (path === '/courses') {
    content = <CoursesPage />;
  } else if (path.startsWith('/courses/')) {
    const slug = decodeURIComponent(path.slice('/courses/'.length));
    content = <CourseDetailPage slug={slug} />;
  } else if (path === '/paths') {
    content = <PathsPage />;
  } else if (path.startsWith('/paths/')) {
    const slug = decodeURIComponent(path.slice('/paths/'.length));
    content = <PathDetailPage slug={slug} />;
  } else if (path === '/about') {
    content = <AboutPage />;
  } else if (path === '/sign-in') {
    content = <SignInPage />;
  } else if (path === '/get-started' || path === '/sign-up') {
    content = <SignUpPage />;
  } else if (path === '/forgot-password') {
    content = <ForgotPasswordPage />;
  } else if (path === '/reset-password') {
    content = <ResetPasswordPage />;
  } else {
    content = (
      <section className="by-section">
        <div className="by-container">
          <EmptyState
            title="Page not found"
            description="The link you followed does not exist on BEYORI. Return to the homepage or explore free courses."
            primaryAction={
              <Button variant="primary" onClick={() => navigate('/')}>
                Back to Homepage
              </Button>
            }
            secondaryAction={
              <Button variant="secondary" onClick={() => navigate('/courses')}>
                Explore Courses
              </Button>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <SiteLayout>
      <Suspense fallback={<RouteFallback />}>{content}</Suspense>
    </SiteLayout>
  );
};

export function App() {
  return (
    <ToastProvider>
      <LearningProvider>
        <RouterProvider>
          <AppRoutes />
        </RouterProvider>
      </LearningProvider>
    </ToastProvider>
  );
}

export default App;
