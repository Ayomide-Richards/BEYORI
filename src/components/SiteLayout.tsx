import React, { useEffect, useState } from 'react';
import { ArrowUpRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { BeyoriLogo, Button, IconButton, useToast } from '../design-system';
import { useLearning } from '../context/LearningContext';
import { Link, useRouter } from '../router/Router';
import './SiteLayout.css';

export const SiteHeader: React.FC = () => {
  const { location, navigate } = useRouter();
  const { isAuthenticated, learnerName, hasCompletedOnboarding, signOut } = useLearning();
  const { pushToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    {
      label: 'Explore Courses',
      to: '/courses',
      active: location.pathname === '/courses' || location.pathname.startsWith('/courses/'),
    },
    {
      label: 'Learning Paths',
      to: '/paths',
      active: location.pathname === '/paths' || location.pathname.startsWith('/paths/'),
    },
    {
      label: 'About',
      to: '/about',
      active: location.pathname === '/about',
    },
  ];

  return (
    <header className="site-header">
      <div className="by-container site-header__inner">
        <Link to="/" className="site-header__brand" aria-label="BEYORI home">
          <BeyoriLogo variant="primary-dark" size="sm" />
        </Link>

        <nav className="site-header__nav" aria-label="Primary navigation">
          <ul className="site-header__nav-list">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  aria-current={item.active ? 'page' : undefined}
                  className="site-header__nav-link"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          {isAuthenticated ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<LayoutDashboard size={15} strokeWidth={1.75} />}
                onClick={() => navigate(hasCompletedOnboarding ? '/dashboard' : '/onboarding')}
              >
                {learnerName}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<LogOut size={14} strokeWidth={1.75} />}
                onClick={() => {
                  signOut();
                  pushToast({
                    title: 'Signed out',
                    message: 'You have been signed out of BEYORI.',
                    tone: 'neutral',
                  });
                  if (location.pathname === '/dashboard' || location.pathname === '/onboarding') {
                    navigate('/');
                  }
                }}
              >
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/sign-in')}>
                Sign In
              </Button>
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowUpRight size={15} strokeWidth={1.75} />}
                onClick={() => navigate('/get-started')}
              >
                Get Started
              </Button>
            </>
          )}
        </div>

        <div className="site-header__mobile-trigger">
          <IconButton
            variant="ghost"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            icon={
              mobileOpen ? (
                <X size={20} strokeWidth={1.75} />
              ) : (
                <Menu size={20} strokeWidth={1.75} />
              )
            }
            onClick={() => setMobileOpen((prev) => !prev)}
          />
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-nav-drawer" className="site-header__mobile-drawer">
          <nav aria-label="Mobile navigation">
            <ul className="site-header__mobile-list">
              {navItems.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={item.active ? 'page' : undefined}
                    className="site-header__mobile-link"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-header__mobile-cta">
            {isAuthenticated ? (
              <>
                <Button
                  variant="primary"
                  fullWidth
                  leftIcon={<LayoutDashboard size={15} strokeWidth={1.75} />}
                  onClick={() => navigate(hasCompletedOnboarding ? '/dashboard' : '/onboarding')}
                >
                  {learnerName}
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  leftIcon={<LogOut size={15} strokeWidth={1.75} />}
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                    pushToast({ title: 'Signed out', tone: 'neutral' });
                    if (location.pathname === '/dashboard' || location.pathname === '/onboarding') {
                      navigate('/');
                    }
                  }}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" fullWidth onClick={() => navigate('/sign-in')}>
                  Sign In
                </Button>
                <Button variant="primary" fullWidth onClick={() => navigate('/get-started')}>
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export const SiteFooter: React.FC = () => {
  const { isAuthenticated, hasCompletedOnboarding } = useLearning();

  return (
    <footer className="site-footer">
      <div className="by-container">
        <div className="site-footer__grid">
          <div>
            <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex' }}>
              <BeyoriLogo variant="primary-dark" size="sm" showTagline />
            </Link>
            <p className="site-footer__brand-copy">
              A free digital learning and skills development platform helping university students,
              young people, and working professionals build practical capability at their own pace.
            </p>
          </div>

          <div>
            <h2 className="site-footer__col-title">Platform</h2>
            <ul className="site-footer__list">
              <li>
                <Link to="/courses" className="site-footer__link">
                  Explore Courses
                </Link>
              </li>
              <li>
                <Link to="/paths" className="site-footer__link">
                  Learning Paths
                </Link>
              </li>
              <li>
                <Link to="/about" className="site-footer__link">
                  About BEYORI
                </Link>
              </li>
              <li>
                <Link to="/design-system" className="site-footer__link">
                  Design System
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="site-footer__col-title">Subjects</h2>
            <ul className="site-footer__list">
              <li>
                <Link to="/courses?category=technology" className="site-footer__link">
                  Technology
                </Link>
              </li>
              <li>
                <Link to="/courses?category=design" className="site-footer__link">
                  Design
                </Link>
              </li>
              <li>
                <Link to="/courses?category=data-analytics" className="site-footer__link">
                  Data &amp; Analytics
                </Link>
              </li>
              <li>
                <Link to="/courses?category=business" className="site-footer__link">
                  Business
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="site-footer__col-title">Account</h2>
            <ul className="site-footer__list">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link
                      to={hasCompletedOnboarding ? '/dashboard' : '/onboarding'}
                      className="site-footer__link"
                    >
                      Learner Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/app/learning" className="site-footer__link">
                      My Learning
                    </Link>
                  </li>
                  <li>
                    <Link to="/app/settings" className="site-footer__link">
                      Profile &amp; Settings
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/sign-in" className="site-footer__link">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/get-started" className="site-footer__link">
                      Get Started
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© 2026 BEYORI. All rights reserved.</span>
          <span>Become more. Go further.</span>
        </div>
      </div>
    </footer>
  );
};

export const SiteLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div id="top">
      <a href="#main-content" className="by-skip-link">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
    </div>
  );
};
