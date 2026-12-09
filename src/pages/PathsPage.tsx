import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Clock, Info, Layers, X } from 'lucide-react';
import {
  Badge,
  Breadcrumbs,
  Button,
  EmptyState,
  SearchField,
  Select,
} from '../design-system';
import {
  ALL_LEARNING_PATHS,
  CATEGORIES,
  DIFFICULTY_FILTERS,
  getCategoryBySlug,
  getCourseBySlug,
} from '../data/catalog';
import type { DifficultyLevel } from '../data/catalog';
import { useLearning } from '../context/LearningContext';
import { Link, useRouter } from '../router/Router';
import './Pages.css';

export const PathsPage: React.FC = () => {
  const { location, navigate } = useRouter();
  const { isPathEnrolled } = useLearning();

  const [query, setQuery] = useState(location.params.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState(
    location.params.get('category') ?? ''
  );
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | ''>(
    (location.params.get('level') as DifficultyLevel) || ''
  );

  useEffect(() => {
    setQuery(location.params.get('q') ?? '');
    setSelectedCategory(location.params.get('category') ?? '');
    setSelectedLevel((location.params.get('level') as DifficultyLevel) || '');
  }, [location.search]);

  const syncUrl = (next: { q?: string; category?: string; level?: string }) => {
    const qVal = next.q !== undefined ? next.q : query;
    const catVal = next.category !== undefined ? next.category : selectedCategory;
    const lvlVal = next.level !== undefined ? next.level : selectedLevel;

    const params = new URLSearchParams();
    if (qVal.trim()) params.set('q', qVal.trim());
    if (catVal) params.set('category', catVal);
    if (lvlVal) params.set('level', lvlVal);

    const qs = params.toString();
    navigate(qs ? `/paths?${qs}` : '/paths', { replace: true, preserveScroll: true });
  };

  const clearFilters = () => {
    setQuery('');
    setSelectedCategory('');
    setSelectedLevel('');
    navigate('/paths', { replace: true, preserveScroll: true });
  };

  const filteredPaths = useMemo(() => {
    const q = query.trim().toLowerCase();

    return ALL_LEARNING_PATHS.filter((path) => {
      if (selectedCategory && !path.categorySlugs.includes(selectedCategory)) return false;
      if (selectedLevel && path.difficultyGroup !== selectedLevel) return false;
      if (!q) return true;

      const courseTitles = path.courses
        .map((c) => getCourseBySlug(c.courseSlug)?.title ?? '')
        .join(' ');

      const haystack = [
        path.title,
        path.description,
        path.accentLabel,
        path.level,
        ...path.skills,
        courseTitles,
      ]
        .join(' ')
        .toLowerCase();

      return q
        .split(/\s+/)
        .filter(Boolean)
        .every((word) => haystack.includes(word));
    });
  }, [query, selectedCategory, selectedLevel]);

  const activeCategoryObj = selectedCategory
    ? getCategoryBySlug(selectedCategory)
    : undefined;

  const hasActiveFilters = Boolean(query.trim() || selectedCategory || selectedLevel);

  return (
    <>
      <section className="page-hero page-hero--dark by-surface-dark" data-surface="dark">
        <div className="by-container by-stack" style={{ ['--by-stack-gap' as string]: '18px' }}>
          <Breadcrumbs
            items={[
              {
                label: 'Home',
                href: '/',
                onClick: (e) => {
                  e.preventDefault();
                  navigate('/');
                },
              },
              { label: 'Learning Paths' },
            ]}
          />

          <div className="by-cluster">
            <span className="by-type-small" style={{ color: 'var(--by-text-inverse-muted)' }}>
              {ALL_LEARNING_PATHS.length} guided sequences available
            </span>
          </div>

          <h1 className="by-type-h1">Learning Paths</h1>
          <p
            className="by-type-body-lg"
            style={{ margin: 0, maxWidth: '64ch', color: 'var(--by-text-inverse-muted)' }}
          >
            Learning paths are guided sequences of related courses designed to help you build
            broader skills and work towards meaningful goals—without losing control over what you
            enrol in and when.
          </p>
        </div>
      </section>

      <section className="by-section">
        <div className="by-container by-stack" style={{ ['--by-stack-gap' as string]: '28px' }}>
          {/* Independent Enrolment Rule Callout */}
          <div className="page-rule-callout">
            <Info
              size={18}
              strokeWidth={1.75}
              style={{ color: 'var(--by-color-info)', flexShrink: 0, marginTop: 2 }}
              aria-hidden="true"
            />
            <span>
              <strong>Flexible enrolment:</strong> Enrolling in a learning path does not
              automatically enrol you in every course within it. You can follow a path as your
              roadmap and independently choose which courses to enrol in.
            </span>
          </div>

          {/* Search & Discovery Controls */}
          <div className="discovery-controls" style={{ marginBottom: 0 }}>
            <div className="discovery-search-row">
              <SearchField
                label="Search learning paths"
                size="lg"
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  syncUrl({ q: val });
                }}
                onClear={() => {
                  setQuery('');
                  syncUrl({ q: '' });
                }}
                placeholder="Search paths, skills, goals, or included courses…"
              />

              <Select
                label="Difficulty level"
                value={selectedLevel}
                onChange={(e) => {
                  const val = e.target.value as DifficultyLevel | '';
                  setSelectedLevel(val);
                  syncUrl({ level: val });
                }}
                options={[
                  { value: '', label: 'All difficulty levels' },
                  ...DIFFICULTY_FILTERS.map((lvl) => ({ value: lvl, label: lvl })),
                ]}
              />
            </div>

            <div
              className="discovery-category-strip"
              role="group"
              aria-label="Filter learning paths by skill area"
            >
              <button
                type="button"
                className="page-pill"
                aria-pressed={selectedCategory === ''}
                onClick={() => {
                  setSelectedCategory('');
                  syncUrl({ category: '' });
                }}
              >
                <span>All Skill Areas</span>
                <span className="page-pill__count">{ALL_LEARNING_PATHS.length}</span>
              </button>
              {CATEGORIES.map((cat) => {
                const count = ALL_LEARNING_PATHS.filter((p) =>
                  p.categorySlugs.includes(cat.slug)
                ).length;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    className="page-pill"
                    aria-pressed={selectedCategory === cat.slug}
                    onClick={() => {
                      setSelectedCategory(cat.slug);
                      syncUrl({ category: cat.slug });
                    }}
                  >
                    <span>{cat.name}</span>
                    <span className="page-pill__count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="discovery-meta-bar">
              <p className="by-type-small" style={{ margin: 0 }} aria-live="polite">
                Showing <strong>{filteredPaths.length}</strong> of{' '}
                <strong>{ALL_LEARNING_PATHS.length}</strong> learning paths
              </p>

              {hasActiveFilters && (
                <div className="discovery-active-filters" aria-label="Active filters">
                  {query.trim() && (
                    <button
                      type="button"
                      className="filter-chip"
                      aria-label={`Remove search filter ${query.trim()}`}
                      onClick={() => {
                        setQuery('');
                        syncUrl({ q: '' });
                      }}
                    >
                      <span>Search: &quot;{query.trim()}&quot;</span>
                      <X size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                  )}
                  {activeCategoryObj && (
                    <button
                      type="button"
                      className="filter-chip"
                      aria-label={`Remove skill area filter ${activeCategoryObj.name}`}
                      onClick={() => {
                        setSelectedCategory('');
                        syncUrl({ category: '' });
                      }}
                    >
                      <span>Skill area: {activeCategoryObj.name}</span>
                      <X size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                  )}
                  {selectedLevel && (
                    <button
                      type="button"
                      className="filter-chip"
                      aria-label={`Remove difficulty filter ${selectedLevel}`}
                      onClick={() => {
                        setSelectedLevel('');
                        syncUrl({ level: '' });
                      }}
                    >
                      <span>Difficulty: {selectedLevel}</span>
                      <X size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                  )}
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Learning Path Cards */}
          {filteredPaths.length > 0 ? (
            <div className="by-grid">
              {filteredPaths.map((path) => {
                const requiredCount = path.courses.filter((c) => c.required).length;
                const optionalCount = path.courses.length - requiredCount;
                const enrolled = isPathEnrolled(path.slug);

                return (
                  <div
                    key={path.slug}
                    className="by-col-span-4 by-md-col-span-8 by-lg-col-span-6"
                  >
                    <Link to={`/paths/${path.slug}`} className="path-catalog-card">
                      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                        <div
                          className="by-cluster"
                          style={{ justifyContent: 'space-between', alignItems: 'center' }}
                        >
                          <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '6px' }}>
                            <Badge variant="forest">{path.level}</Badge>
                            {enrolled && (
                              <Badge
                                variant="success"
                                icon={<CheckCircle2 size={13} strokeWidth={2} />}
                              >
                                Enrolled
                              </Badge>
                            )}
                          </div>
                          <span className="by-type-caption by-text-muted">
                            {path.accentLabel}
                          </span>
                        </div>

                        <h2 className="by-type-h3">{path.title}</h2>
                        <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                          {path.description}
                        </p>

                        <div
                          className="by-cluster"
                          style={{ ['--by-cluster-gap' as string]: '6px' }}
                          aria-label="Skills developed"
                        >
                          {path.skills.map((skill) => (
                            <Badge key={skill} variant="neutral" size="sm">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="path-catalog-card__footer">
                        <div
                          className="by-cluster by-type-caption by-text-muted"
                          style={{ ['--by-cluster-gap' as string]: '14px' }}
                        >
                          <span
                            className="by-cluster"
                            style={{ ['--by-cluster-gap' as string]: '5px' }}
                          >
                            <Layers size={14} strokeWidth={1.75} aria-hidden="true" />
                            <span>
                              {path.courses.length} courses ({requiredCount} required
                              {optionalCount > 0 ? `, ${optionalCount} optional` : ''})
                            </span>
                          </span>
                          <span
                            className="by-cluster"
                            style={{ ['--by-cluster-gap' as string]: '5px' }}
                          >
                            <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                            <span>{path.estimatedDuration}</span>
                          </span>
                        </div>

                        <span
                          className="by-cluster by-type-small"
                          style={{
                            ['--by-cluster-gap' as string]: '4px',
                            fontFamily: 'var(--by-font-display)',
                            fontWeight: 600,
                          }}
                        >
                          <span>View Path</span>
                          <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No learning paths match your current filters"
              description="Try clearing your search or switching back to all skill areas to view every guided learning path."
              primaryAction={
                <Button variant="primary" onClick={clearFilters}>
                  Clear All Filters
                </Button>
              }
              secondaryAction={
                <Button variant="secondary" onClick={() => navigate('/courses')}>
                  Explore Individual Courses
                </Button>
              }
            />
          )}
        </div>
      </section>
    </>
  );
};
