import React, { useState } from 'react';
import { ArrowUpRight, Bell, CheckCheck, Settings } from 'lucide-react';
import { Badge, Button, Card, CardBody, EmptyState } from '../../design-system';
import { useLearning } from '../../context/LearningContext';
import { formatRelativeDate } from '../../utils/learningMetrics';
import { useRouter } from '../../router/Router';

export const NotificationsPage: React.FC = () => {
  const { navigate } = useRouter();
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useLearning();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const visible =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '24px' }}>
      <div className="by-cluster" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
          <h2 className="by-type-h1">Notifications</h2>
          <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
            Updates from your course enrolments, learning paths, certificates, and unlocked
            milestones.
          </p>
        </div>

        <div className="by-cluster">
          {unreadNotificationCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<CheckCheck size={15} strokeWidth={1.75} />}
              onClick={markAllNotificationsRead}
            >
              Mark all as read
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Settings size={15} strokeWidth={1.75} />}
            onClick={() => navigate('/app/settings?tab=notifications')}
          >
            Preferences
          </Button>
        </div>
      </div>

      <div className="by-cluster">
        <button
          type="button"
          className="page-pill"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          <span>All</span>
          <span className="page-pill__count">{notifications.length}</span>
        </button>
        <button
          type="button"
          className="page-pill"
          aria-pressed={filter === 'unread'}
          onClick={() => setFilter('unread')}
        >
          <span>Unread</span>
          <span className="page-pill__count">{unreadNotificationCount}</span>
        </button>
      </div>

      {visible.length > 0 ? (
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
          {visible.map((item) => (
            <Card
              key={item.id}
              padding="md"
              variant={item.read ? 'default' : 'elevated'}
              style={
                !item.read
                  ? { borderLeft: '4px solid var(--by-brand-deep-forest)' }
                  : undefined
              }
            >
              <CardBody>
                <div
                  className="by-cluster"
                  style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
                >
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px', flex: 1 }}>
                    <div className="by-cluster">
                      {!item.read && <Badge variant="lime">Unread</Badge>}
                      <Badge variant="neutral">
                        {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                      </Badge>
                      <span className="by-type-caption by-text-muted">
                        {formatRelativeDate(item.createdAt)}
                      </span>
                    </div>
                    <strong className="by-type-h4">{item.title}</strong>
                    <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                      {item.message}
                    </p>
                  </div>

                  <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                    {!item.read && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markNotificationRead(item.id)}
                      >
                        Mark read
                      </Button>
                    )}
                    {item.destination && (
                      <Button
                        variant="secondary"
                        size="sm"
                        rightIcon={<ArrowUpRight size={14} strokeWidth={1.75} />}
                        onClick={() => {
                          markNotificationRead(item.id);
                          navigate(item.destination!);
                        }}
                      >
                        Open
                      </Button>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Bell size={24} strokeWidth={1.75} />}
          title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
          description={
            filter === 'unread'
              ? 'You are all caught up on your BEYORI updates.'
              : 'When you enrol in a course, join a path, or earn a certificate, notifications will appear here.'
          }
          primaryAction={
            filter === 'unread' ? (
              <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
                View All Notifications
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={() => navigate('/app/discover')}>
                Discover Courses
              </Button>
            )
          }
        />
      )}
    </div>
  );
};
