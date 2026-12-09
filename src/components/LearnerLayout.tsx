import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Compass,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BeyoriLogo,
  BeyoriMark,
  Button,
  IconButton,
  SearchField,
  useToast,
} from '../design-system';
import { useLearning } from '../context/LearningContext';
import { formatRelativeDate } from '../utils/learningMetrics';
import { Link, useRouter } from '../router/Router';
import './LearnerLayout.css';

export interface LearnerLayoutProps {
  pageTitle: string;
  children: React.ReactNode;
}

export const LearnerLayout: React.FC<LearnerLayoutProps> = ({ pageTitle, children }) => {
  const { location, navigate } = useRouter();
  const { pushToast } = useToast();
  const {
    isAuthenticated,
    isDemoAccount,
    hasCompletedOnboarding,
    profile,
    learnerName,
    courseEnrolments,
    pathEnrolments,
    certificates,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    signOut,
  } = useLearning();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(`/sign-in?returnTo=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    if (!hasCompletedOnboarding) {
      navigate('/onboarding');
    }
  }, [isAuthenticated, hasCompletedOnboarding, location.pathname, location.search, navigate]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (!isAuthenticated || !hasCompletedOnboarding) {
    return null;
  }

  const initials = profile
    ? `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase() || 'BL'
    : 'BL';
  const avatarTone = profile?.avatarTone ?? 'forest';

  const currentPath = location.pathname.replace(/\/+$/, '') || '/';

  const navItems = [
    {
      label: 'Overview',
      to: '/dashboard',
      icon: <LayoutDashboard size={18} strokeWidth={1.75} />,
    },
    {
      label: 'Discover',
      to: '/app/discover',
      icon: <Compass size={18} strokeWidth={1.75} />,
    },
    {
      label: 'Learning Paths',
      to: '/app/paths',
      icon: <Layers size={18} strokeWidth={1.75} />,
      badge: pathEnrolments.length > 0 ? pathEnrolments.length : undefined,
    },
    {
      label: 'My Learning',
      to: '/app/learning',
      icon: <BookOpen size={18} strokeWidth={1.75} />,
      badge: courseEnrolments.length > 0 ? courseEnrolments.length : undefined,
    },
    {
      label: 'My Progress',
      to: '/app/progress',
      icon: <BarChart3 size={18} strokeWidth={1.75} />,
    },
    {
      label: 'Achievements & Certificates',
      to: '/app/achievements',
      icon: <Award size={18} strokeWidth={1.75} />,
      badge: certificates.length > 0 ? certificates.length : undefined,
    },
    {
      label: 'AI Learning Companion',
      to: '/app/companion',
      icon: <Sparkles size={18} strokeWidth={1.75} />,
    },
  ];

  const handleSignOut = () => {
    signOut();
    pushToast({
      title: 'Signed out',
      message: 'You have been signed out of BEYORI.',
      tone: 'neutral',
    });
    navigate('/');
  };

  const handleQuickSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/app/discover?q=${encodeURIComponent(q)}` : '/app/discover');
  };

  return (
    <div className="app-shell">
      <a href="#learner-main" className="by-skip-link">
        Skip to workspace content
      </a>

      {mobileOpen && (
        <div
          className="app-sidebar__backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Desktop / Collapsible Tablet / Mobile Drawer Sidebar */}
      <aside
        className={[
          'app-sidebar',
          mobileOpen ? 'app-sidebar--open' : '',
          sidebarCollapsed ? 'app-sidebar--collapsed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label="Learner application sidebar"
      >
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
          <div className="app-sidebar__top">
            <Link
              to="/dashboard"
              aria-label="BEYORI learner overview"
              style={{ textDecoration: 'none', display: 'inline-flex' }}
            >
              {sidebarCollapsed ? (
                <BeyoriMark variant="primary-dark" size={30} />
              ) : (
                <BeyoriLogo variant="primary-dark" size="sm" />
              )}
            </Link>

            <span className="app-sidebar__collapse-btn">
              <IconButton
                variant="ghost"
                size="sm"
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-expanded={!sidebarCollapsed}
                icon={
                  sidebarCollapsed ? (
                    <PanelLeftOpen size={18} strokeWidth={1.75} />
                  ) : (
                    <PanelLeftClose size={18} strokeWidth={1.75} />
                  )
                }
                onClick={() => setSidebarCollapsed((prev) => !prev)}
              />
            </span>

            {mobileOpen && (
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Close sidebar navigation"
                icon={<X size={18} strokeWidth={1.75} />}
                onClick={() => setMobileOpen(false)}
              />
            )}
          </div>

          {isDemoAccount && (
            <div className="app-sidebar__demo-strip" role="note">
              Demo Account · Sample learner data
            </div>
          )}

          <nav className="app-sidebar__nav-scroll" aria-label="Main learner navigation">
            <span className="app-sidebar__section-label">Learn</span>
            {navItems.map((item) => {
              const isActive =
                item.to === '/dashboard'
                  ? currentPath === '/dashboard' ||
                    currentPath === '/app' ||
                    currentPath === '/app/overview'
                  : currentPath === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  title={sidebarCollapsed ? item.label : undefined}
                  className="app-nav-item"
                >
                  <span className="app-nav-item__icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="app-nav-item__label">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="app-nav-item__badge">{item.badge}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="app-sidebar__bottom">
          <Link
            to="/app/settings"
            aria-current={currentPath === '/app/settings' ? 'page' : undefined}
            title={sidebarCollapsed ? 'Profile & Settings' : undefined}
            className="app-nav-item"
          >
            <span className="app-nav-item__icon" aria-hidden="true">
              <Settings size={18} strokeWidth={1.75} />
            </span>
            <span className="app-nav-item__label">Profile &amp; Settings</span>
          </Link>

          <button
            type="button"
            className="app-nav-item"
            title={sidebarCollapsed ? 'Sign Out' : undefined}
            onClick={handleSignOut}
          >
            <span className="app-nav-item__icon" aria-hidden="true">
              <LogOut size={18} strokeWidth={1.75} />
            </span>
            <span className="app-nav-item__label">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Right Main Column */}
      <div className="app-main-col">
        <header className="app-topbar">
          <div className="app-topbar__left">
            <span className="app-topbar__mobile-btn">
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                icon={<Menu size={20} strokeWidth={1.75} />}
                onClick={() => setMobileOpen(true)}
              />
            </span>

            <h1 className="app-topbar__title">{pageTitle}</h1>
          </div>

          <div className="app-topbar__right">
            <form
              onSubmit={handleQuickSearchSubmit}
              role="search"
              aria-label="Search BEYORI catalogue"
              className="app-topbar__search"
            >
              <SearchField
                size="sm"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                onClear={() => setQuickSearch('')}
                placeholder="Search courses…"
              />
            </form>

            {/* Notifications Bell & Popover */}
            <div ref={notifRef} className="app-popover-wrap">
              <div className="app-bell-btn">
                <IconButton
                  variant="ghost"
                  size="sm"
                  aria-label={`Notifications (${unreadNotificationCount} unread)`}
                  aria-expanded={notifOpen}
                  icon={<Bell size={18} strokeWidth={1.75} />}
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setProfileOpen(false);
                  }}
                />
                {unreadNotificationCount > 0 && (
                  <span className="app-bell-dot" aria-hidden="true">
                    {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                  </span>
                )}
              </div>

              {notifOpen && (
                <div className="app-notif-popover" role="region" aria-label="Recent notifications">
                  <div className="app-notif-popover__head">
                    <strong className="by-type-small">Notifications</strong>
                    {unreadNotificationCount > 0 && (
                      <Button variant="ghost" size="sm" onClick={markAllNotificationsRead}>
                        Mark all read
                      </Button>
                    )}
                  </div>

                  <div className="app-notif-popover__list">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 5).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`app-notif-row ${
                            !item.read ? 'app-notif-row--unread' : ''
                          }`.trim()}
                          onClick={() => {
                            markNotificationRead(item.id);
                            setNotifOpen(false);
                            if (item.destination) navigate(item.destination);
                          }}
                        >
                          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '2px', flex: 1 }}>
                            <strong className="by-type-caption" style={{ color: 'var(--by-text-primary)' }}>
                              {item.title}
                            </strong>
                            <span className="by-type-caption by-text-muted">{item.message}</span>
                            <span className="by-type-caption by-text-muted">
                              {formatRelativeDate(item.createdAt)}
                            </span>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div style={{ padding: '24px 16px', textAlign: 'center' }}>
                        <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                          No notifications yet. Enrolments and milestones will appear here.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="app-notif-popover__foot">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/app/notifications');
                      }}
                    >
                      Open Notification Centre
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile / Avatar Dropdown */}
            <div ref={profileRef} className="app-popover-wrap">
              <button
                type="button"
                className="app-avatar-btn"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
              >
                <span className={`app-avatar-circle app-avatar-circle--${avatarTone}`}>
                  {initials}
                </span>
                <span className="app-avatar-name">{learnerName}</span>
              </button>

              {profileOpen && (
                <div role="menu" className="app-profile-menu">
                  <div style={{ padding: '8px 10px' }}>
                    <strong className="by-type-small" style={{ display: 'block' }}>
                      {profile?.fullName || learnerName}
                    </strong>
                    <span className="by-type-caption by-text-muted">
                      {isDemoAccount ? 'Demo Learner Account' : 'BEYORI Learner'}
                    </span>
                  </div>
                  <hr className="by-dropdown__divider" />
                  <button
                    type="button"
                    role="menuitem"
                    className="by-dropdown__item"
                    onClick={() => navigate('/app/settings')}
                  >
                    <Settings size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>Profile &amp; Settings</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="by-dropdown__item"
                    onClick={() => navigate('/app/notifications')}
                  >
                    <Bell size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>Notifications</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="by-dropdown__item"
                    onClick={() => navigate('/')}
                  >
                    <Globe size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>Public Homepage</span>
                  </button>
                  <hr className="by-dropdown__divider" />
                  <button
                    type="button"
                    role="menuitem"
                    className="by-dropdown__item by-dropdown__item--danger"
                    onClick={handleSignOut}
                  >
                    <LogOut size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="learner-main" className="app-content">
          {children}
        </main>
      </div>

      {/* Discreet Contextual AI Companion Entry Point */}
      {currentPath !== '/app/companion' && (
        <button
          type="button"
          className="app-companion-fab"
          aria-label="Open AI Learning Companion"
          onClick={() => navigate('/app/companion')}
        >
          <span className="app-companion-fab__dot" aria-hidden="true" />
          <Sparkles size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>AI Companion</span>
        </button>
      )}
    </div>
  );
};
