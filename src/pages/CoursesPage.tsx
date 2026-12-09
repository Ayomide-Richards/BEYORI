import React, { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  Breadcrumbs,
  Button,
  EmptyState,
  SearchField,
  Select,
} from '../design-system';
import {
  CATEGORIES,
  COURSES,
  DIFFICULTY_FILTERS,
  DURATION_FILTERS,
  FORMAT_FILTERS,
  getCategoryBySlug,
  getCoursesByCategory,
} from '../data/catalog';
import type {
  CourseItem,
  DifficultyLevel,
  DurationBucket,
  LearningFormat,
} from '../data/catalog';
import { CourseCard } from '../components/CourseCard';
import { useRouter } from '../router/Router';
import './Pages.css';

type SortOption = 'relevance' | 'newest' | 'popular';

interface ActiveFilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

function computeRelevanceScore(course: CourseItem, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return course.popularityScore;

  let score = 0;
  const title = course.title.toLowerCase();
  const summary = course.summary.toLowerCase();
  const desc = course.description.toLowerCase();
  const instructor = course.instructor.toLowerCase();
  const category = course.categoryLabel.toLowerCase();
  const skills = course.skills.map((s) => s.toLowerCase());

  if (title.includes(q)) score += 60;
  if (skills.some((s) => s.includes(q))) score += 45;
  if (instructor.includes(q)) score += 40;
  if (category.includes(q)) score += 30;
  if (summary.includes(q)) score += 20;
  if (desc.includes(q)) score += 10;

  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  for (const word of words) {
    if (title.includes(word)) score += 15;
    if (skills.some((s) => s.includes(word))) score += 12;
    if (instructor.includes(word)) score += 10;
    if (summary.includes(word) || desc.includes(word)) score += 5;
  }

  return score;
}

export const CoursesPage: React.FC = () => {
  const { location, navigate } = useRouter();

  const [query, setQuery] = useState(location.params.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState(
    location.params.get('category') ?? ''
  );
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | ''>(
    (location.params.get('level') as DifficultyLevel) || ''
  );
  const [selectedDuration, setSelectedDuration] = useState<DurationBucket | ''>(
    (location.params.get('duration') as DurationBucket) || ''
  );
  const [selectedFormat, setSelectedFormat] = useState<LearningFormat | ''>(
    (location.params.get('format') as LearningFormat) || ''
  );
  const [sortBy, setSortBy] = useState<SortOption>(
    (location.params.get('sort') as SortOption) || 'relevance'
  );
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    setQuery(location.params.get('q') ?? '');
    setSelectedCategory(location.params.get('category') ?? '');
    setSelectedLevel((location.params.get('level') as DifficultyLevel) || '');
    setSelectedDuration((location.params.get('duration') as DurationBucket) || '');
    setSelectedFormat((location.params.get('format') as LearningFormat) || '');
    setSortBy((location.params.get('sort') as SortOption) || 'relevance');
  }, [location.search]);

  const syncUrl = (next: {
    q?: string;
    category?: string;
    level?: string;
    duration?: string;
    format?: string;
    sort?: SortOption;
  }) => {
    const qVal = next.q !== undefined ? next.q : query;
    const catVal = next.category !== undefined ? next.category : selectedCategory;
    const lvlVal = next.level !== undefined ? next.level : selectedLevel;
    const durVal = next.duration !== undefined ? next.duration : selectedDuration;
    const fmtVal = next.format !== undefined ? next.format : selectedFormat;
    const sortVal = next.sort !== undefined ? next.sort : sortBy;

    const params = new URLSearchParams();
    if (qVal.trim()) params.set('q', qVal.trim());
    if (catVal) params.set('category', catVal);
    if (lvlVal) params.set('level', lvlVal);
    if (durVal) params.set('duration', durVal);
    if (fmtVal) params.set('format', fmtVal);
    if (sortVal && sortVal !== 'relevance') params.set('sort', sortVal);

    const qs = params.toString();
    navigate(qs ? `/courses?${qs}` : '/courses', { replace: true, preserveScroll: true });
  };

  const clearAllFilters = () => {
    setQuery('');
    setSelectedCategory('');
    setSelectedLevel('');
    setSelectedDuration('');
    setSelectedFormat('');
    setSortBy('relevance');
    navigate('/courses', { replace: true, preserveScroll: true });
  };

  const activeCategoryObj = selectedCategory
    ? getCategoryBySlug(selectedCategory)
    : undefined;

  const filteredAndSortedCourses = useMemo(() => {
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

      const words = q.split(/\s+/).filter(Boolean);
      return words.every((word) => haystack.includes(word));
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      }
      if (sortBy === 'popular') {
        return b.popularityScore - a.popularityScore;
      }
      const scoreDiff = computeRelevanceScore(b, query) - computeRelevanceScore(a, query);
      return scoreDiff !== 0 ? scoreDiff : b.popularityScore - a.popularityScore;
    });
  }, [query, selectedCategory, selectedLevel, selectedDuration, selectedFormat, sortBy]);

  const activeChips: ActiveFilterChip[] = [];

  if (query.trim()) {
    activeChips.push({
      key: 'q',
      label: `Search: "${query.trim()}"`,
      onRemove: () => {
        setQuery('');
        syncUrl({ q: '' });
      },
    });
  }
  if (selectedCategory) {
    activeChips.push({
      key: 'category',
      label: `Category: ${activeCategoryObj ? activeCategoryObj.name : selectedCategory}`,
      onRemove: () => {
        setSelectedCategory('');
        syncUrl({ category: '' });
      },
    });
  }
  if (selectedLevel) {
    activeChips.push({
      key: 'level',
      label: `Difficulty: ${selectedLevel}`,
      onRemove: () => {
        setSelectedLevel('');
        syncUrl({ level: '' });
      },
    });
  }
  if (selectedDuration) {
    const durLabel =
      DURATION_FILTERS.find((d) => d.value === selectedDuration)?.label ?? selectedDuration;
    activeChips.push({
      key: 'duration',
      label: `Duration: ${durLabel}`,
      onRemove: () => {
        setSelectedDuration('');
        syncUrl({ duration: '' });
      },
    });
  }
  if (selectedFormat) {
    activeChips.push({
      key: 'format',
      label: `Format: ${selectedFormat}`,
      onRemove: () => {
        setSelectedFormat('');
        syncUrl({ format: '' });
      },
    });
  }

  return (
    <>
      <section className="page-hero">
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
              { label: 'Explore Courses' },
            ]}
          />

          <div
            className="by-cluster"
            style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}
          >
            <div
              className="by-stack"
              style={{ ['--by-stack-gap' as string]: '10px', maxWidth: '64ch' }}
            >
              <h1 className="by-type-h1">
                {activeCategoryObj ? `${activeCategoryObj.name} Courses` : 'Course Catalogue'}
              </h1>
              <p className="by-type-body-lg by-text-muted" style={{ margin: 0 }}>
                {activeCategoryObj
                  ? activeCategoryObj.shortDescription
                  : 'Explore free, practical courses across seven disciplines. Search by skill, title, or instructor, and enrol independently at your own pace.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="by-section">
        <div className="by-container">
          <div className="discovery-controls">
            {/* Search & Sort Row */}
            <div className="discovery-search-row">
              <SearchField
                label="Search courses"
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
                placeholder="Search titles, skills, descriptions, or instructors…"
              />

              <div className="by-cluster" style={{ alignItems: 'flex-end', flexWrap: 'nowrap' }}>
                <div style={{ flex: 1 }}>
                  <Select
                    label="Sort by"
                    value={sortBy}
                    onChange={(e) => {
                      const val = e.target.value as SortOption;
                      setSortBy(val);
                      syncUrl({ sort: val });
                    }}
                    options={[
                      { value: 'relevance', label: 'Relevance' },
                      { value: 'newest', label: 'Newest' },
                      { value: 'popular', label: 'Most popular' },
                    ]}
                  />
                </div>
                <Button
                  variant={showFilters ? 'primary' : 'secondary'}
                  size="md"
                  aria-expanded={showFilters}
                  aria-controls="course-filter-controls"
                  leftIcon={<SlidersHorizontal size={16} strokeWidth={1.75} />}
                  onClick={() => setShowFilters((prev) => !prev)}
                >
                  Filters
                </Button>
              </div>
            </div>

            {/* Category Navigation */}
            <div
              className="discovery-category-strip"
              role="group"
              aria-label="Filter by course category"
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
                <span>All Categories</span>
                <span className="page-pill__count">{COURSES.length}</span>
              </button>
              {CATEGORIES.map((cat) => (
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
                  <span className="page-pill__count">
                    {getCoursesByCategory(cat.slug).length}
                  </span>
                </button>
              ))}
            </div>

            {/* Combined Filter Controls */}
            {showFilters && (
              <div id="course-filter-controls" className="discovery-filter-panel">
                <Select
                  label="Difficulty"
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

                <Select
                  label="Duration"
                  value={selectedDuration}
                  onChange={(e) => {
                    const val = e.target.value as DurationBucket | '';
                    setSelectedDuration(val);
                    syncUrl({ duration: val });
                  }}
                  options={[
                    { value: '', label: 'Any duration' },
                    ...DURATION_FILTERS.map((d) => ({ value: d.value, label: d.label })),
                  ]}
                />

                <Select
                  label="Learning format"
                  value={selectedFormat}
                  onChange={(e) => {
                    const val = e.target.value as LearningFormat | '';
                    setSelectedFormat(val);
                    syncUrl({ format: val });
                  }}
                  options={[
                    { value: '', label: 'All formats' },
                    ...FORMAT_FILTERS.map((fmt) => ({ value: fmt, label: fmt })),
                  ]}
                />
              </div>
            )}

            {/* Result Count & Individually Removable Active Filters */}
            <div className="discovery-meta-bar">
              <p className="by-type-small" style={{ margin: 0 }} aria-live="polite">
                Showing <strong>{filteredAndSortedCourses.length}</strong> of{' '}
                <strong>{COURSES.length}</strong> free courses
              </p>

              {activeChips.length > 0 && (
                <div className="discovery-active-filters" aria-label="Active filters">
                  {activeChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      className="filter-chip"
                      onClick={chip.onRemove}
                      aria-label={`Remove filter ${chip.label}`}
                    >
                      <span>{chip.label}</span>
                      <X size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                  ))}
                  <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                    Clear all filters
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Course Results or No-Results State */}
          {filteredAndSortedCourses.length > 0 ? (
            <div className="by-grid">
              {filteredAndSortedCourses.map((course) => (
                <div
                  key={course.slug}
                  className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4"
                >
                  <CourseCard course={course} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No courses match those filters"
              description="Try removing one of your active filters, broadening your duration or format selection, or clearing your search query."
              primaryAction={
                <Button variant="primary" onClick={clearAllFilters}>
                  Clear All Filters
                </Button>
              }
              secondaryAction={
                <Button variant="secondary" onClick={() => navigate('/paths')}>
                  Browse Learning Paths
                </Button>
              }
            />
          )}
        </div>
      </section>
    </>
  );
};
