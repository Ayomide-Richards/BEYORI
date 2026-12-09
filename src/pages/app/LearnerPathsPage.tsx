import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Info,
  Layers,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  ProgressBar,
  SearchField,
  Tabs,
  useToast,
} from '../../design-system';
import { ALL_LEARNING_PATHS, getPathBySlug } from '../../data/catalog';
import { useLearning } from '../../context/LearningContext';
import { getPathProgressMetrics } from '../../utils/learningMetrics';
import { Link, useRouter } from '../../router/Router';

export const LearnerPathsPage: React.FC = () => {
  const { navigate } = useRouter();
  const { pushToast } = useToast();
  const { pathEnrolments, courseEnrolments, isPathEnrolled, enrolPathOnly } = useLearning();

  const [discoverQuery, setDiscoverQuery] = useState('');

  const joinedPaths = useMemo(() => {
    return pathEnrolments
      .map((enrolment) => {
        const path = getPathBySlug(enrolment.pathSlug);
        if (!path) return null;
        return {
          path,
          enrolment,
          metrics: getPathProgressMetrics(path, courseEnrolments),
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [pathEnrolments, courseEnrolments]);

  const filteredDiscoverPaths = useMemo(() => {
    const q = discoverQuery.trim().toLowerCase();
    if (!q) return ALL_LEARNING_PATHS;
    return ALL_LEARNING_PATHS.filter((path) =>
      [path.title, path.description, path.level, ...path.skills]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [discoverQuery]);

  const handleJoinPath = (slug: string, title: string) => {
    const joined = enrolPathOnly(slug);
    if (joined) {
      pushToast({
        title: 'Learning path joined',
        message: `Joined "${title}". Individual courses inside remain independently selectable.`,
        tone: 'success',
      });
    }
  };

  const myPathsPanel = (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
      <div className="page-rule-callout">
        <Info
          size={18}
          strokeWidth={1.75}
          style={{ color: 'var(--by-color-info)', flexShrink: 0, marginTop: 2 }}
          aria-hidden="true"
        />
        <span>
          <strong>Path progress rule:</strong> Progress below reflects completion of each path’s{' '}
          <strong>required courses</strong>. Enrolling in a path does not automatically enrol you
          in its individual courses.
        </span>
      </div>

      {joinedPaths.length > 0 ? (
        <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
          {joinedPaths.map(({ path, metrics }) => (
            <Card key={path.slug} padding="md">
              <CardBody>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
                  <div className="by-cluster" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px', flex: 1 }}>
                      <div className="by-cluster">
                        <Badge variant="forest">{path.level}</Badge>
                        <Badge variant="neutral">
                          {metrics.requiredCourses} required
                          {metrics.optionalCourses > 0 ? ` · ${metrics.optionalCourses} optional` : ''}
                        </Badge>
                        {metrics.isCompleted && (
                          <Badge
                            variant="success"
                            icon={<CheckCircle2 size={13} strokeWidth={2} />}
                          >
                            Path Completed
                          </Badge>
                        )}
                      </div>
                      <h3 className="by-type-h3">{path.title}</h3>
                      <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                        {path.description}
                      </p>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      rightIcon={<ArrowUpRight size={15} strokeWidth={1.75} />}
                      onClick={() => navigate(`/paths/${path.slug}`)}
                    >
                      View Path
                    </Button>
                  </div>

                  <ProgressBar
                    label={`Required courses completed (${metrics.completedRequired}/${metrics.requiredCourses})`}
                    value={metrics.percentage}
                    tone={metrics.isCompleted ? 'success' : 'forest'}
                  />

                  <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                    <span className="by-type-caption by-text-muted">
                      Total courses completed: {metrics.completedTotal} of {metrics.totalCourses} ·{' '}
                      {metrics.enrolledInPathCourses} independently enrolled
                    </span>
                    {metrics.nextRecommendedCourse && (
                      <span className="by-type-caption">
                        Next recommended:{' '}
                        <Link
                          to={`/courses/${metrics.nextRecommendedCourse.slug}`}
                          style={{ fontWeight: 600 }}
                        >
                          {metrics.nextRecommendedCourse.title}
                        </Link>
                      </span>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Layers size={24} strokeWidth={1.75} />}
          title="You have not joined a learning path yet"
          description="Switch to Discover Paths to explore guided course sequences tailored to broader career skills."
        />
      )}
    </div>
  );

  const discoverPathsPanel = (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
      <div style={{ maxWidth: 460 }}>
        <SearchField
          value={discoverQuery}
          onChange={(e) => setDiscoverQuery(e.target.value)}
          onClear={() => setDiscoverQuery('')}
          placeholder="Search learning paths or skills…"
        />
      </div>

      {filteredDiscoverPaths.length > 0 ? (
        <div className="by-grid">
          {filteredDiscoverPaths.map((path) => {
            const enrolled = isPathEnrolled(path.slug);
            const requiredCount = path.courses.filter((c) => c.required).length;
            const optionalCount = path.courses.length - requiredCount;

            return (
              <div
                key={path.slug}
                className="by-col-span-4 by-md-col-span-8 by-lg-col-span-6"
              >
                <div className="path-catalog-card" style={{ cursor: 'default' }}>
                  <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                    <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                      <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '6px' }}>
                        <Badge variant="forest">{path.level}</Badge>
                        {enrolled && <Badge variant="success">Joined</Badge>}
                      </div>
                      <span className="by-type-caption by-text-muted">{path.accentLabel}</span>
                    </div>

                    <h3 className="by-type-h3">
                      <Link to={`/paths/${path.slug}`} style={{ textDecoration: 'none' }}>
                        {path.title}
                      </Link>
                    </h3>
                    <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                      {path.description}
                    </p>

                    <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '6px' }}>
                      {path.skills.map((s) => (
                        <Badge key={s} variant="neutral" size="sm">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="path-catalog-card__footer">
                    <span className="by-cluster by-type-caption by-text-muted">
                      <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {requiredCount} required
                        {optionalCount > 0 ? `, ${optionalCount} optional` : ''} ·{' '}
                        {path.estimatedDuration}
                      </span>
                    </span>

                    <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/paths/${path.slug}`)}
                      >
                        View Path
                      </Button>
                      {!enrolled && (
                        <Button
                          variant="primary"
                          size="sm"
                          rightIcon={<ArrowRight size={14} strokeWidth={1.75} />}
                          onClick={() => handleJoinPath(path.slug, path.title)}
                        >
                          Join Path
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No learning paths found"
          description="Try clearing your search term to see all available learning paths."
          primaryAction={
            <Button variant="primary" size="sm" onClick={() => setDiscoverQuery('')}>
              Reset Search
            </Button>
          }
        />
      )}
    </div>
  );

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '24px' }}>
      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
        <h2 className="by-type-h1">Learning paths</h2>
        <p className="by-type-body by-text-muted" style={{ margin: 0, maxWidth: '64ch' }}>
          Track your joined paths or discover new multi-course sequences. Courses inside any path
          always remain independently selectable.
        </p>
      </div>

      <Tabs
        ariaLabel="Learning paths views"
        defaultTabId={joinedPaths.length > 0 ? 'my-paths' : 'discover-paths'}
        items={[
          {
            id: 'my-paths',
            label: 'My Learning Paths',
            count: joinedPaths.length,
            content: myPathsPanel,
          },
          {
            id: 'discover-paths',
            label: 'Discover Paths',
            count: ALL_LEARNING_PATHS.length,
            content: discoverPathsPanel,
          },
        ]}
      />
    </div>
  );
};
