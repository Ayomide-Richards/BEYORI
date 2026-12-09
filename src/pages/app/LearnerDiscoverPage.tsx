import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  SearchField,
  Select,
  useToast,
} from '../../design-system';
import {
  CATEGORIES,
  COURSES,
  DIFFICULTY_FILTERS,
  DURATION_FILTERS,
  FORMAT_FILTERS,
  getCategoryBySlug,
  getCoursesByCategory,
} from '../../data/catalog';
import type { DifficultyLevel, DurationBucket, LearningFormat } from '../../data/catalog';
import { useLearning } from '../../context/LearningContext';
import { getPersonalizedRecommendations } from '../../utils/recommendations';
import { CourseCard } from '../../components/CourseCard';
import { useRouter } from '../../router/Router';

type SortOption = 'relevance' | 'newest' | 'popular';

export const LearnerDiscoverPage: React.FC = () => {
  const { location, navigate } = useRouter();
  const { pushToast } = useToast();
  const { onboarding, getCourseStatus, enrolCourse } = useLearning();

  const [query, setQuery] = useState(location.params.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState(
    location.params.get('category') ?? ''
  );
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | ''>('');
  const [selectedDuration, setSelectedDuration] = useState<DurationBucket | ''>('');
  const [selectedFormat, setSelectedFormat] = useState<LearningFormat | ''>('');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setQuery(location.params.get('q') ?? '');
    setSelectedCategory(location.params.get('category') ?? '');
  }, [location.search]);

  const recommendations = useMemo(
    () => getPersonalizedRecommendations(onboarding),
    [onboarding]
  );

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matched = COURSES.filter((course) => {
      if (selectedCategory && course.categorySlug !== selectedCategory) return false;
      if (selectedLevel && course.level !== selectedLevel) return false;
      if (selectedDuration && course.durationBucket !== selectedDuration) return false;
      if (selectedFormat && course.format !== selectedFormat) return false;
      if (!q) return true;

      const haystack = [
        course.title,
        course.summary,
        course.description,
        course.instructor,
        course.categoryLabel,
        ...course.skills,
      ]
        .join(' ')
        .toLowerCase();

      return q
        .split(/\s+/)
        .filter(Boolean)
        .every((word) => haystack.includes(word));
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      }
      if (sortBy === 'popular') {
        return b.popularityScore - a.popularityScore;
      }
      const interestBoostA = onboarding.interests.includes(a.categorySlug) ? 20 : 0;
      const interestBoostB = onboarding.interests.includes(b.categorySlug) ? 20 : 0;
      return b.popularityScore + interestBoostB - (a.popularityScore + interestBoostA);
    });
  }, [
    query,
    selectedCategory,
    selectedLevel,
    selectedDuration,
    selectedFormat,
    sortBy,
    onboarding.interests,
  ]);

  const clearFilters = () => {
    setQuery('');
    setSelectedCategory('');
    setSelectedLevel('');
    setSelectedDuration('');
    setSelectedFormat('');
    setSortBy('relevance');
    if (location.search) {
      navigate('/app/discover', { replace: true, preserveScroll: true });
    }
  };

  const handleQuickEnrol = (slug: string, title: string) => {
    const added = enrolCourse(slug);
    if (added) {
      pushToast({
        title: 'Enrolled in course',
        message: `"${title}" has been added to My Learning.`,
        tone: 'success',
      });
    }
  };

  const hasFilters = Boolean(
    query.trim() || selectedCategory || selectedLevel || selectedDuration || selectedFormat
  );

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '28px' }}>
      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
        <h2 className="by-type-h1">Discover courses</h2>
        <p className="by-type-body by-text-muted" style={{ margin: 0, maxWidth: '62ch' }}>
          Search and filter the full BEYORI catalogue. Enrol directly in any free course—your
          current enrolment status is shown on every card.
        </p>
      </div>

      {/* Discovery Controls */}
      <div className="discovery-controls" style={{ marginBottom: 0 }}>
        <div className="discovery-search-row">
          <SearchField
            label="Search catalogue"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery('')}
            placeholder="Search titles, skills, descriptions, or instructors…"
          />

          <div className="by-cluster" style={{ alignItems: 'flex-end', flexWrap: 'nowrap' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Select
                label="Sort by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                options={[
                  { value: 'relevance', label: 'Relevance (Personalised)' },
                  { value: 'newest', label: 'Newest' },
                  { value: 'popular', label: 'Most popular' },
                ]}
              />
            </div>
            <Button
              variant={showFilters ? 'primary' : 'secondary'}
              aria-expanded={showFilters}
              leftIcon={<SlidersHorizontal size={16} strokeWidth={1.75} />}
              onClick={() => setShowFilters((prev) => !prev)}
            >
              Filters
            </Button>
          </div>
        </div>

        <div className="discovery-category-strip" role="group" aria-label="Course categories">
          <button
            type="button"
            className="page-pill"
            aria-pressed={selectedCategory === ''}
            onClick={() => setSelectedCategory('')}
          >
            <span>All</span>
            <span className="page-pill__count">{COURSES.length}</span>
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className="page-pill"
              aria-pressed={selectedCategory === cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
            >
              <span>{cat.name}</span>
              <span className="page-pill__count">{getCoursesByCategory(cat.slug).length}</span>
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="discovery-filter-panel">
            <Select
              label="Difficulty"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as DifficultyLevel | '')}
              options={[
                { value: '', label: 'All levels' },
                ...DIFFICULTY_FILTERS.map((l) => ({ value: l, label: l })),
              ]}
            />
            <Select
              label="Duration"
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value as DurationBucket | '')}
              options={[
                { value: '', label: 'Any duration' },
                ...DURATION_FILTERS.map((d) => ({ value: d.value, label: d.label })),
              ]}
            />
            <Select
              label="Learning format"
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value as LearningFormat | '')}
              options={[
                { value: '', label: 'All formats' },
                ...FORMAT_FILTERS.map((f) => ({ value: f, label: f })),
              ]}
            />
          </div>
        )}

        <div className="discovery-meta-bar">
          <p className="by-type-small" style={{ margin: 0 }} aria-live="polite">
            Showing <strong>{filteredCourses.length}</strong> of{' '}
            <strong>{COURSES.length}</strong> free courses
          </p>

          {hasFilters && (
            <div className="discovery-active-filters" aria-label="Active filters">
              {query.trim() && (
                <button
                  type="button"
                  className="filter-chip"
                  aria-label={`Remove search filter ${query.trim()}`}
                  onClick={() => setQuery('')}
                >
                  <span>Search: &quot;{query.trim()}&quot;</span>
                  <X size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
              {selectedCategory && (
                <button
                  type="button"
                  className="filter-chip"
                  aria-label={`Remove category filter ${getCategoryBySlug(selectedCategory)?.name ?? selectedCategory}`}
                  onClick={() => setSelectedCategory('')}
                >
                  <span>{getCategoryBySlug(selectedCategory)?.name ?? selectedCategory}</span>
                  <X size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
              {selectedLevel && (
                <button
                  type="button"
                  className="filter-chip"
                  aria-label={`Remove difficulty filter ${selectedLevel}`}
                  onClick={() => setSelectedLevel('')}
                >
                  <span>{selectedLevel}</span>
                  <X size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
              {selectedDuration && (
                <button
                  type="button"
                  className="filter-chip"
                  aria-label="Remove duration filter"
                  onClick={() => setSelectedDuration('')}
                >
                  <span>
                    {DURATION_FILTERS.find((d) => d.value === selectedDuration)?.label}
                  </span>
                  <X size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
              {selectedFormat && (
                <button
                  type="button"
                  className="filter-chip"
                  aria-label={`Remove format filter ${selectedFormat}`}
                  onClick={() => setSelectedFormat('')}
                >
                  <span>{selectedFormat}</span>
                  <X size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear all
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Recommendations Highlight when no active search/filter */}
      {!hasFilters && (
        <section className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
          <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
            <Badge variant="lime" icon={<Sparkles size={13} strokeWidth={2} />}>
              Recommended for you
            </Badge>
            <span className="by-type-caption by-text-muted">
              Based on your saved learning preferences
            </span>
          </div>
          <div className="by-grid">
            {recommendations.courses.map(({ course }) => (
              <div
                key={`rec-${course.slug}`}
                className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4"
              >
                <CourseCard course={course} />
              </div>
            ))}
          </div>
          <hr className="by-divider" style={{ marginTop: 12 }} />
        </section>
      )}

      {/* Full Filtered Catalogue with Explicit Enrolment Actions */}
      {filteredCourses.length > 0 ? (
        <div className="by-grid">
          {filteredCourses.map((course) => {
            const status = getCourseStatus(course.slug);
            return (
              <div
                key={course.slug}
                className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4 by-stack"
                style={{ ['--by-stack-gap' as string]: '8px' }}
              >
                <CourseCard course={course} />
                <div>
                  {status === 'completed' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      leftIcon={<CheckCircle2 size={14} strokeWidth={2} />}
                      onClick={() => navigate(`/learn/${course.slug}`)}
                    >
                      Completed · Review Course
                    </Button>
                  ) : status === 'enrolled' ? (
                    <Button
                      variant="accent"
                      size="sm"
                      fullWidth
                      onClick={() => navigate(`/learn/${course.slug}`)}
                    >
                      Continue Learning
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      onClick={() => handleQuickEnrol(course.slug, course.title)}
                    >
                      Enrol for Free
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No matching courses"
          description="Try adjusting your search or removing one of your active filters."
          primaryAction={
            <Button variant="primary" onClick={clearFilters}>
              Clear All Filters
            </Button>
          }
        />
      )}
    </div>
  );
};
