import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Info,
  Landmark,
  Layers,
  MessageSquare,
  PenTool,
  PlayCircle,
  Search,
  Sparkles,
  TrendingUp,
  UserPlus,
  Wrench,
} from 'lucide-react';
import { Badge, BeyoriMark, Button, OptimizedImage, SearchField } from '../design-system';
import {
  CATEGORIES,
  COURSES,
  LEARNING_PATHS,
  getCoursesByCategory,
} from '../data/catalog';
import type { CategoryItem } from '../data/catalog';
import { CourseCard } from '../components/CourseCard';
import { Link, useRouter } from '../router/Router';
import './HomePage.css';

const CATEGORY_ICON_MAP: Record<CategoryItem['iconName'], React.ReactNode> = {
  code: <Code2 size={20} strokeWidth={1.75} />,
  briefcase: <Briefcase size={20} strokeWidth={1.75} />,
  'pen-tool': <PenTool size={20} strokeWidth={1.75} />,
  'bar-chart': <BarChart3 size={20} strokeWidth={1.75} />,
  landmark: <Landmark size={20} strokeWidth={1.75} />,
  'message-square': <MessageSquare size={20} strokeWidth={1.75} />,
  compass: <Compass size={20} strokeWidth={1.75} />,
};

const HOW_IT_WORKS = [
  {
    number: '01',
    title: 'Discover',
    description: 'Explore courses and learning paths that match your interests.',
    icon: <Search size={19} strokeWidth={1.75} />,
  },
  {
    number: '02',
    title: 'Enrol',
    description: 'Join courses for free.',
    icon: <UserPlus size={19} strokeWidth={1.75} />,
  },
  {
    number: '03',
    title: 'Learn',
    description: 'Complete lessons and activities at your own pace.',
    icon: <PlayCircle size={19} strokeWidth={1.75} />,
  },
  {
    number: '04',
    title: 'Progress',
    description: 'Track your learning and celebrate completed milestones.',
    icon: <TrendingUp size={19} strokeWidth={1.75} />,
    highlight: true,
  },
];

const WHY_BEYORI_PILLARS = [
  {
    title: 'Free access to learning opportunities',
    description:
      'Open courses and guided paths without paywalls, making practical skill-building accessible to students and professionals alike.',
    icon: <Sparkles size={18} strokeWidth={1.75} />,
  },
  {
    title: 'Flexible self-paced learning',
    description:
      'Study on your schedule—between university lectures, alongside full-time work, or during dedicated weekend sessions.',
    icon: <Clock size={18} strokeWidth={1.75} />,
  },
  {
    title: 'Structured learning paths',
    description:
      'Follow organised multi-course sequences when you want direction, or choose individual courses independently.',
    icon: <Layers size={18} strokeWidth={1.75} />,
  },
  {
    title: 'Progress tracking',
    description:
      'Monitor completed lessons, module progress, and milestones clearly so you always know what comes next.',
    icon: <CheckCircle2 size={18} strokeWidth={1.75} />,
  },
  {
    title: 'Practical skill development',
    description:
      'Focused modules built around real-world workflows—engineering, design, analytics, finance, and clear communication.',
    icon: <Wrench size={18} strokeWidth={1.75} />,
  },
  {
    title: 'Certificates and achievements where offered',
    description:
      'Earn completion certificates and milestone recognition on eligible courses as a record of your work.',
    icon: <Award size={18} strokeWidth={1.75} />,
  },
];

export const HomePage: React.FC = () => {
  const { navigate } = useRouter();
  const [heroSearch, setHeroSearch] = useState('');

  const featuredCourses = COURSES.filter((course) => course.featured);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = heroSearch.trim();
    navigate(trimmed ? `/courses?q=${encodeURIComponent(trimmed)}` : '/courses');
  };

  return (
    <>
      {/* ====================================================================
          Section A — Hero (Left copy & CTAs, Right boardroom photograph)
         ==================================================================== */}
      <section className="home-hero" aria-labelledby="hero-heading">
        <div className="by-container">
          <div className="home-hero__split">
            <div className="home-hero__content">
              <h1 id="hero-heading" className="home-hero__headline">
                Your next chapter{' '}
                <span className="home-hero__accent-word">starts here.</span>
              </h1>

              <p className="by-type-body-lg home-hero__lead">
                Discover free learning opportunities, build practical skills and take meaningful
                steps towards the future you want.
              </p>

              <div className="by-cluster">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/paths')}
                >
                  Find Your Path
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight size={18} strokeWidth={1.75} />}
                  onClick={() => navigate('/courses')}
                >
                  Explore Learning
                </Button>
              </div>
            </div>

            <div className="home-hero__photo-frame">
              <OptimizedImage
                src="/images/hero-editorial.jpg"
                alt="Diverse group of young professionals and learners collaborating with laptops around a studio table"
                aspectRatio="16 / 10"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          Search Band (Moved directly below Hero)
         ==================================================================== */}
      <section className="home-search-band" aria-label="Search courses">
        <div className="by-container">
          <div className="home-search-band__inner">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Search BEYORI courses"
              className="home-search-band__form"
            >
              <SearchField
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                onClear={() => setHeroSearch('')}
                placeholder="Search skills, courses, or topics…"
              />
              <Button type="submit" variant="primary" size="md">
                Search
              </Button>
            </form>

            <div className="home-search-band__topics" aria-label="Quick topic shortcuts">
              <span className="by-type-caption by-text-muted">Try:</span>
              <Link to="/courses?q=Frontend" className="home-search-band__topic-chip">
                Frontend
              </Link>
              <Link to="/courses?q=Design+Systems" className="home-search-band__topic-chip">
                Design Systems
              </Link>
              <Link to="/courses?q=SQL" className="home-search-band__topic-chip">
                SQL &amp; Data
              </Link>
              <Link to="/courses?category=finance" className="home-search-band__topic-chip">
                Finance
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          Section B — Learning Opportunities (7 Interactive Categories)
         ==================================================================== */}
      <section className="by-section" aria-labelledby="categories-heading">
        <div className="by-container">
          <div className="home-section-head">
            <div className="home-section-head__copy">
              <h2 id="categories-heading" className="by-type-h1">
                Explore skills across seven disciplines
              </h2>
              <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                Select a subject area to jump straight into matching free courses.
              </p>
            </div>
          </div>

          <div className="category-grid">
            {CATEGORIES.map((category) => {
              const count = getCoursesByCategory(category.slug).length;
              return (
                <Link
                  key={category.slug}
                  to={`/courses?category=${category.slug}`}
                  className="category-tile"
                >
                  <div>
                    <div className="category-tile__top">
                      <span className="category-tile__icon" aria-hidden="true">
                        {CATEGORY_ICON_MAP[category.iconName]}
                      </span>
                      <ArrowUpRight size={17} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <h3 className="by-type-h4" style={{ marginTop: 18 }}>
                      {category.name}
                    </h3>
                    <p className="category-tile__desc">{category.shortDescription}</p>
                  </div>
                  <div className="category-tile__foot">
                    <span>
                      {count} {count === 1 ? 'course' : 'courses'} available
                    </span>
                    <span>Explore</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <hr className="by-divider" />

      {/* ====================================================================
          Section C — Featured Courses
         ==================================================================== */}
      <section className="by-section" aria-labelledby="featured-courses-heading">
        <div className="by-container">
          <div className="home-section-head home-section-head--split">
            <div className="home-section-head__copy">
              <h2 id="featured-courses-heading" className="by-type-h1">
                Curated courses built for practical momentum
              </h2>
              <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                Start any course independently for free—with clear difficulty levels, structured
                modules, and realistic time estimates.
              </p>
            </div>
            <Button
              variant="primary"
              rightIcon={<ArrowRight size={16} strokeWidth={1.75} />}
              onClick={() => navigate('/courses')}
            >
              Explore All Courses
            </Button>
          </div>

          <div className="by-grid">
            {featuredCourses.map((course) => (
              <div
                key={course.slug}
                className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4"
              >
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          Section D — Guided Learning Paths (Deep Forest Band)
         ==================================================================== */}
      <section
        className="home-paths-band by-surface-dark"
        data-surface="dark"
        aria-labelledby="paths-heading"
      >
        <div className="by-container">
          <div className="home-section-head home-section-head--split">
            <div className="home-section-head__copy">
              <h2 id="paths-heading" className="by-type-h1">
                Develop related skills through an organised sequence
              </h2>
              <p
                className="by-type-body"
                style={{ margin: 0, color: 'var(--by-text-inverse-muted)' }}
              >
                Learning paths connect complementary courses in a logical order so you can build
                breadth and depth without guessing what to study next.
              </p>
            </div>
            <Button
              variant="accent"
              rightIcon={<ArrowRight size={16} strokeWidth={1.75} />}
              onClick={() => navigate('/paths')}
            >
              Explore Learning Paths
            </Button>
          </div>

          <div className="home-paths-rule">
            <Info
              size={18}
              strokeWidth={1.75}
              style={{ color: 'var(--by-brand-electric-lime)', flexShrink: 0, marginTop: 2 }}
              aria-hidden="true"
            />
            <span>
              <strong>Your pace, your choice:</strong> Enrolling in a learning path does not
              automatically enrol you in every course within it. You can enrol in a path for
              structure or independently enrol in individual courses whenever you are ready.
            </span>
          </div>

          <div className="by-grid">
            {LEARNING_PATHS.map((path, idx) => (
              <div
                key={path.slug}
                className={`by-col-span-4 ${
                  idx === LEARNING_PATHS.length - 1 ? 'by-md-col-span-8' : 'by-md-col-span-4'
                } by-lg-col-span-4`}
              >
                <Link to={`/paths/${path.slug}`} className="path-card">
                  <div>
                    <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                      <Badge variant="lime" size="sm">
                        {path.level}
                      </Badge>
                      <span
                        className="by-type-caption"
                        style={{ color: 'var(--by-text-inverse-muted)' }}
                      >
                        {path.accentLabel}
                      </span>
                    </div>

                    <h3 className="by-type-h3" style={{ marginTop: 18 }}>
                      {path.title}
                    </h3>
                    <p
                      className="by-type-small"
                      style={{
                        margin: '10px 0 0',
                        color: 'var(--by-text-inverse-muted)',
                      }}
                    >
                      {path.description}
                    </p>

                    <div className="path-card__skills" aria-label="Skills developed">
                      {path.skills.map((skill) => (
                        <span key={skill} className="path-card__skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="path-card__footer">
                    <span className="by-cluster" style={{ ['--by-cluster-gap' as string]: '12px' }}>
                      <span>{path.courseSlugs.length} courses</span>
                      <span>·</span>
                      <span>{path.estimatedDuration}</span>
                    </span>
                    <span className="path-card__cta">
                      <span>View Path</span>
                      <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          Section E — How BEYORI Works
         ==================================================================== */}
      <section className="by-section" aria-labelledby="how-it-works-heading">
        <div className="by-container">
          <div className="home-section-head">
            <div className="home-section-head__copy">
              <h2 id="how-it-works-heading" className="by-type-h1">
                Four clear steps from curiosity to capability
              </h2>
            </div>
          </div>

          <ol className="steps-rail" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {HOW_IT_WORKS.map((step) => (
              <li
                key={step.number}
                className={`step-card ${step.highlight ? 'step-card--highlight' : ''}`.trim()}
              >
                <div className="step-card__head">
                  <span className="step-card__num">{step.number}</span>
                  <span className="step-card__icon" aria-hidden="true">
                    {step.icon}
                  </span>
                </div>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '8px' }}>
                  <h3 className="by-type-h3">{step.title}</h3>
                  <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ====================================================================
          Section F — Why BEYORI
         ==================================================================== */}
      <section className="by-section why-band" aria-labelledby="why-beyori-heading">
        <div className="by-container">
          <div className="why-layout">
            <div className="why-layout__intro by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
              <h2 id="why-beyori-heading" className="by-type-h1">
                Built for focused learning, without barriers.
              </h2>
              <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                No tuition paywalls, no cluttered menus, and no rigid timetables—just structured
                tools that respect your ambition and your time.
              </p>
              <div style={{ paddingTop: 4 }}>
                <Button
                  variant="secondary"
                  rightIcon={<ArrowRight size={16} strokeWidth={1.75} />}
                  onClick={() => navigate('/about')}
                >
                  About BEYORI
                </Button>
              </div>
            </div>

            <div className="why-grid">
              {WHY_BEYORI_PILLARS.map((pillar) => (
                <article key={pillar.title} className="why-item">
                  <span className="why-item__icon" aria-hidden="true">
                    {pillar.icon}
                  </span>
                  <h3 className="by-type-h4">{pillar.title}</h3>
                  <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                    {pillar.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          Section G — Final CTA
         ==================================================================== */}
      <section className="by-section" aria-labelledby="final-cta-heading">
        <div className="by-container">
          <div className="final-cta-card by-surface-dark" data-surface="dark">
            <div className="final-cta-card__inner">
              <Badge variant="lime" style={{ width: 'fit-content' }}>
                Become more. Go further.
              </Badge>
              <h2 id="final-cta-heading" className="by-type-display">
                There&apos;s more you&apos;re capable of.
              </h2>
              <p
                className="by-type-body-lg"
                style={{ margin: 0, color: 'var(--by-text-inverse-muted)' }}
              >
                Take the next step towards the skills, knowledge and opportunities you want.
              </p>
              <div className="by-cluster" style={{ paddingTop: 6 }}>
                <Button
                  variant="accent"
                  size="lg"
                  rightIcon={<ArrowRight size={18} strokeWidth={1.75} />}
                  onClick={() => navigate('/get-started')}
                >
                  Start Learning for Free
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/courses')}
                >
                  Explore Courses
                </Button>
              </div>
            </div>

            <div className="final-cta-card__motif" aria-hidden="true">
              <BeyoriMark variant="monochrome-light" framed={false} size={280} decorative />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
