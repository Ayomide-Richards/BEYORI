import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bookmark,
  CheckCircle2,
  Compass,
  FolderOpen,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Mail,
  Plus,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import {
  Badge,
  BeyoriLogo,
  BeyoriMark,
  Breadcrumbs,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  DropdownMenu,
  EmptyState,
  ErrorState,
  IconButton,
  Input,
  Modal,
  ProgressBar,
  SearchField,
  Select,
  SideNav,
  SkeletonCard,
  Tabs,
  Tooltip,
  TopNav,
  brand,
  radii,
  spacing,
  typography,
  useToast,
} from '../design-system';
import './DesignSystemPage.css';
import { useRouter } from '../router/Router';

const BRAND_SWATCHES = [
  {
    name: 'Deep Forest',
    hex: '#151D1A',
    token: '--by-brand-deep-forest',
    role: 'Primary ink, dark surfaces, primary buttons',
    sampleFg: '#F7F7F2',
    contrast: '15.98:1 AAA',
  },
  {
    name: 'Electric Lime',
    hex: '#D8F36A',
    token: '--by-brand-electric-lime',
    role: 'Accent buttons, active highlights (with Deep Forest ink)',
    sampleFg: '#151D1A',
    contrast: '13.86:1 AAA',
  },
  {
    name: 'Soft Chalk',
    hex: '#F7F7F2',
    token: '--by-brand-soft-chalk',
    role: 'Main application canvas, inverse text',
    sampleFg: '#151D1A',
    contrast: '15.98:1 AAA',
  },
  {
    name: 'Sage',
    hex: '#8DAD9B',
    token: '--by-brand-sage',
    role: 'Selective brand accent (Deep Forest text only — never light text)',
    sampleFg: '#151D1A',
    contrast: '7.02:1 AAA',
  },
  {
    name: 'Warm Tangerine',
    hex: '#F2A65A',
    token: '--by-brand-warm-tangerine',
    role: 'Selective brand accent (Deep Forest text only — never light text)',
    sampleFg: '#151D1A',
    contrast: '8.49:1 AAA',
  },
  {
    name: 'Mist',
    hex: '#E8EBE5',
    token: '--by-brand-mist',
    role: 'Secondary surfaces, subtle containers, tracks',
    sampleFg: '#151D1A',
    contrast: '14.27:1 AAA',
  },
];

const FUNCTIONAL_SWATCHES = [
  {
    name: 'Success',
    hex: '#207A52',
    surface: '#EAF6F0',
    token: '--by-color-success',
    contrast: '5.29:1 AA (White) / 4.77:1 AA (Tint)',
  },
  {
    name: 'Warning',
    hex: '#8A5600',
    surface: '#FCF4E6',
    token: '--by-color-warning',
    contrast: '6.16:1 AA (White) / 5.63:1 AA (Tint)',
  },
  {
    name: 'Error',
    hex: '#B42318',
    surface: '#FDEEEC',
    token: '--by-color-error',
    contrast: '6.57:1 AA (White) / 5.83:1 AA (Tint)',
  },
  {
    name: 'Information',
    hex: '#176B87',
    surface: '#EAF4F8',
    token: '--by-color-info',
    contrast: '6.02:1 AA (White) / 5.39:1 AA (Tint)',
  },
];

const DesignSystemWorkbench: React.FC = () => {
  const { navigate } = useRouter();
  const { pushToast } = useToast();
  const [activeNav, setActiveNav] = useState('brand');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('product-design');
  const [emailInput, setEmailInput] = useState('ada@university.edu');
  const [buttonLoading, setButtonLoading] = useState(false);
  const [progressValue, setProgressValue] = useState(68);
  const [modalOpen, setModalOpen] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [activeSideNav, setActiveSideNav] = useState('overview');

  const triggerLoadingDemo = () => {
    setButtonLoading(true);
    window.setTimeout(() => {
      setButtonLoading(false);
      pushToast({
        title: 'Action completed',
        message: 'Primary button loading state returned cleanly to idle.',
        tone: 'success',
      });
    }, 1100);
  };

  const triggerRetryDemo = () => {
    setRetrying(true);
    window.setTimeout(() => {
      setRetrying(false);
      pushToast({
        title: 'Connection restored',
        message: 'Retry flow completed and notified assistive technologies.',
        tone: 'success',
      });
    }, 1000);
  };

  const navLinks = [
    { id: 'brand', label: 'Brand & Logo', href: '#brand', active: activeNav === 'brand' },
    { id: 'colors', label: 'Colours', href: '#colors', active: activeNav === 'colors' },
    { id: 'typography', label: 'Typography', href: '#typography', active: activeNav === 'typography' },
    { id: 'layout', label: 'Layout', href: '#layout', active: activeNav === 'layout' },
    { id: 'components', label: 'Components', href: '#components', active: activeNav === 'components' },
  ].map((link) => ({
    ...link,
    onClick: () => setActiveNav(link.id),
  }));

  return (
    <div id="top">
      <a href="#main-content" className="by-skip-link">
        Skip to main content
      </a>

      <TopNav
        brandHref="/"
        links={navLinks}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/')}
            >
              Public Homepage
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setModalOpen(true)}
            >
              Inspect Modal
            </Button>
          </>
        }
      />

      <main id="main-content">
        {/* 1. Brand Direction Hero */}
        <section className="ds-hero by-surface-dark" data-surface="dark">
          <div className="by-container">
            <div className="ds-hero__grid">
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
                <div className="by-cluster">
                  <Badge variant="lime" size="sm">
                    Brand Identity &amp; Design System
                  </Badge>
                  <span className="by-type-caption" style={{ color: 'var(--by-text-inverse-muted)' }}>
                    Public Website + Learner Application Foundation
                  </span>
                </div>

                <h1 className="by-type-display">
                  {brand.tagline}
                </h1>

                <p
                  className="by-type-body-lg"
                  style={{
                    margin: 0,
                    maxWidth: '58ch',
                    color: 'var(--by-text-inverse-muted)',
                  }}
                >
                  BEYORI is a free, modern digital learning and skills-development platform built
                  for university students, young people, and working professionals. This foundation
                  defines the shared visual language, tokens, logo architecture, and accessible UI
                  primitives before product screens are built.
                </p>

                <div className="by-cluster" style={{ paddingTop: '8px' }}>
                  <Button
                    variant="accent"
                    size="lg"
                    rightIcon={<ArrowRight size={18} strokeWidth={1.75} />}
                    onClick={() => {
                      setActiveNav('components');
                      document.getElementById('components')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Explore Components
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() =>
                      pushToast({
                        title: 'WCAG 2.1 AA Verified',
                        message: 'All 27 approved BEYORI colour pairings pass automated contrast checks.',
                        tone: 'info',
                      })
                    }
                  >
                    Run Toast Preview
                  </Button>
                </div>
              </div>

              <div className="ds-hero__meta-card">
                <BeyoriLogo variant="primary-light" size="md" showTagline />
                <div className="ds-hero__traits" aria-label="Brand personality">
                  {brand.personality.map((trait) => (
                    <span key={trait} className="ds-trait">
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Logo System */}
        <section id="brand" className="by-section">
          <div className="by-container">
            <div className="ds-section-head">
              <span className="by-type-eyebrow ds-section-head__eyebrow">01 / Logo Architecture</span>
              <h2 className="by-type-h1">Geometric B Monogram &amp; Wordmark</h2>
              <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                Constructed on a 48×48 grid without font glyphs or educational clichés. A grounded
                vertical spine separates via intentional 3px negative-space channels from two
                forward-stepping geometric wings — the expanded lower wing expressing growth,
                momentum, and possibility.
              </p>
            </div>

            <div className="by-grid">
              <div className="by-col-span-4 by-lg-col-span-6 ds-logo-tile ds-logo-tile--light">
                <div className="ds-logo-tile__stage">
                  <BeyoriLogo variant="primary-dark" size="lg" showTagline />
                </div>
                <div className="ds-logo-tile__meta">
                  <strong>Primary Dark</strong>
                  <span className="by-text-muted">For Soft Chalk &amp; White surfaces</span>
                </div>
              </div>

              <div className="by-col-span-4 by-lg-col-span-6 ds-logo-tile ds-logo-tile--dark">
                <div className="ds-logo-tile__stage">
                  <BeyoriLogo variant="primary-light" size="lg" showTagline />
                </div>
                <div className="ds-logo-tile__meta">
                  <strong>Primary Light</strong>
                  <span style={{ color: 'var(--by-text-inverse-muted)' }}>
                    For Deep Forest brand surfaces
                  </span>
                </div>
              </div>

              <div className="by-col-span-4 by-lg-col-span-4 ds-logo-tile ds-logo-tile--white">
                <div className="ds-logo-tile__stage">
                  <BeyoriLogo variant="monochrome-dark" framed={false} size="md" />
                </div>
                <div className="ds-logo-tile__meta">
                  <strong>Monochrome Dark</strong>
                  <span className="by-text-muted">Single-ink print / light</span>
                </div>
              </div>

              <div className="by-col-span-4 by-lg-col-span-4 ds-logo-tile ds-logo-tile--dark">
                <div className="ds-logo-tile__stage">
                  <BeyoriLogo variant="monochrome-light" framed={false} size="md" />
                </div>
                <div className="ds-logo-tile__meta">
                  <strong>Monochrome Light</strong>
                  <span style={{ color: 'var(--by-text-inverse-muted)' }}>Single-ink dark</span>
                </div>
              </div>

              <div className="by-col-span-4 by-md-col-span-8 by-lg-col-span-4 ds-logo-tile ds-logo-tile--mist">
                <div className="ds-logo-tile__stage">
                  <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '16px' }}>
                    <BeyoriMark variant="primary-dark" size={48} />
                    <BeyoriMark variant="primary-dark" size={32} />
                    <BeyoriMark variant="primary-dark" size={24} />
                    <BeyoriMark variant="primary-dark" size={16} />
                    <BeyoriMark variant="monochrome-dark" framed={false} size={32} />
                  </div>
                </div>
                <div className="ds-logo-tile__meta">
                  <strong>Standalone Icon</strong>
                  <span className="by-text-muted-on-mist">48 / 32 / 24 / 16px legibility</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <hr className="by-divider" />

        {/* 3. Colour Tokens & WCAG AA Audit */}
        <section id="colors" className="by-section">
          <div className="by-container">
            <div className="ds-section-head">
              <span className="by-type-eyebrow ds-section-head__eyebrow">02 / Colour Tokens</span>
              <h2 className="by-type-h1">Brand Palette &amp; WCAG AA Contrast</h2>
              <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                Exact approved brand, interface, and functional colours. Sage and Warm Tangerine
                are restricted to selective accents paired exclusively with Deep Forest ink.
              </p>
            </div>

            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '32px' }}>
              <div>
                <h3 className="ds-sublabel">Core Brand Colours</h3>
                <div className="by-grid">
                  {BRAND_SWATCHES.map((swatch) => (
                    <div key={swatch.name} className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4 ds-swatch">
                      <div
                        className="ds-swatch__color"
                        style={{ backgroundColor: swatch.hex, color: swatch.sampleFg }}
                      >
                        <span className="by-type-caption" style={{ fontWeight: 600 }}>
                          {swatch.contrast}
                        </span>
                        <span
                          className="by-type-caption"
                          style={{ fontFamily: 'var(--by-font-mono)' }}
                        >
                          {swatch.hex}
                        </span>
                      </div>
                      <div className="ds-swatch__body">
                        <strong className="by-type-h4">{swatch.name}</strong>
                        <span className="ds-swatch__hex">{swatch.token}</span>
                        <span className="by-type-small by-text-muted">{swatch.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="ds-sublabel">Functional Status Colours</h3>
                <div className="by-grid">
                  {FUNCTIONAL_SWATCHES.map((item) => (
                    <div key={item.name} className="by-col-span-4 by-md-col-span-4 by-lg-col-span-3 ds-swatch">
                      <div
                        className="ds-swatch__color"
                        style={{
                          backgroundColor: item.surface,
                          color: item.hex,
                          borderBottomColor: 'var(--by-border)',
                        }}
                      >
                        <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                          {item.name} Text
                        </span>
                        <span
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 6,
                            backgroundColor: item.hex,
                          }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="ds-swatch__body">
                        <strong>{item.name}</strong>
                        <span className="ds-swatch__hex">
                          {item.hex} · {item.token}
                        </span>
                        <span className="by-type-caption by-text-muted">{item.contrast}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Card variant="subtle" padding="md">
                <CardBody>
                  <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '4px' }}>
                      <strong className="by-type-h4">Interface Roles &amp; Contrast Guardrail</strong>
                      <p className="by-type-small by-text-muted-on-mist" style={{ margin: 0 }}>
                        Borders use <code>#D9DED7</code>; muted text uses <code>#647067</code> on
                        White (5.18:1 AA) and Soft Chalk (4.82:1 AA). On Mist surfaces,{' '}
                        <code>--by-text-muted-on-mist (#4F5B53)</code> automatically raises
                        contrast to 5.91:1 AA.
                      </p>
                    </div>
                    <Badge variant="success" icon={<ShieldCheck size={14} strokeWidth={1.75} />}>
                      27/27 Pairings Verified AA
                    </Badge>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        </section>

        <hr className="by-divider" />

        {/* 4. Typography Scale */}
        <section id="typography" className="by-section">
          <div className="by-container">
            <div className="ds-section-head">
              <span className="by-type-eyebrow ds-section-head__eyebrow">03 / Typography</span>
              <h2 className="by-type-h1">Space Grotesk &amp; Inter Type Scale</h2>
              <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                Space Grotesk anchors headings and prominent brand statements with geometric
                authority; Inter powers navigation, forms, and long-form learner readability.
              </p>
            </div>

            <Card padding="none">
              <CardBody>
                {Object.values(typography.scale).map((item) => (
                  <div key={item.token} className="ds-type-row">
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '2px' }}>
                      <code className="by-type-caption" style={{ fontFamily: 'var(--by-font-mono)' }}>
                        .by-type-{item.token}
                      </code>
                      <span className="by-type-caption by-text-muted">
                        {item.font} · {item.weight}
                      </span>
                      <span className="by-type-caption by-text-muted">
                        {item.rangePx} / LH {item.lineHeight}
                      </span>
                    </div>
                    <div className={`by-type-${item.token}`}>
                      {item.token === 'display'
                        ? 'Become more. Go further.'
                        : item.token.startsWith('h')
                          ? 'Structured skills built for ambitious careers.'
                          : 'Free, practical digital learning engineered for clarity across desktop and mobile.'}
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          </div>
        </section>

        <hr className="by-divider" />

        {/* 5. Layout, Spacing, Grid & Radii */}
        <section id="layout" className="by-section">
          <div className="by-container">
            <div className="ds-section-head">
              <span className="by-type-eyebrow ds-section-head__eyebrow">04 / Layout System</span>
              <h2 className="by-type-h1">4px Spacing, Responsive Grid &amp; Radii</h2>
              <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                Max content width 1280px. Desktop uses 12 columns (40–64px padding), Tablet uses 8
                columns (24–32px), and Mobile uses 4 columns (16–20px) without horizontal overflow.
              </p>
            </div>

            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '32px' }}>
              <div>
                <h3 className="ds-sublabel">Live Responsive Column Grid (Resize viewport to test)</h3>
                <div className="by-grid">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="ds-grid-cell">
                      {i + 1}
                    </div>
                  ))}
                </div>
              </div>

              <div className="by-grid">
                <Card className="by-col-span-4 by-md-col-span-8 by-lg-col-span-7" padding="md">
                  <CardHeader>
                    <h3 className="by-type-h4">Spacing Scale (4px – 80px)</h3>
                    <Badge variant="neutral">4px base unit</Badge>
                  </CardHeader>
                  <CardBody>
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                      {Object.entries(spacing).map(([key, px]) => (
                        <div key={key} className="ds-space-row">
                          <code style={{ fontFamily: 'var(--by-font-mono)' }}>--by-space-{key}</code>
                          <span className="by-text-muted">{px}</span>
                          <div className="ds-space-bar" style={{ width: px }} />
                        </div>
                      ))}
                    </div>
                  </CardBody>
                </Card>

                <Card className="by-col-span-4 by-md-col-span-8 by-lg-col-span-5" padding="md">
                  <CardHeader>
                    <h3 className="by-type-h4">Corner Radii</h3>
                    <Badge variant="neutral">Restrained geometry</Badge>
                  </CardHeader>
                  <CardBody>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: '16px',
                      }}
                    >
                      {Object.entries(radii).map(([name, val]) => (
                        <div
                          key={name}
                          className="ds-radius-box"
                          style={{ borderRadius: val }}
                        >
                          {name}: {val}
                        </div>
                      ))}
                    </div>
                  </CardBody>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <hr className="by-divider" />

        {/* 6. Interactive Component Foundations (All 14 categories) */}
        <section id="components" className="by-section">
          <div className="by-container">
            <div className="ds-section-head">
              <span className="by-type-eyebrow ds-section-head__eyebrow">
                05 / Component Foundations
              </span>
              <h2 className="by-type-h1">Reusable Accessible UI Primitives</h2>
              <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                All 14 required component foundations built with semantic HTML, keyboard focus
                management, reduced-motion support, and consistent Lucide outline iconography.
              </p>
            </div>

            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '32px' }}>
              {/* Buttons */}
              <Card padding="md">
                <CardHeader>
                  <div>
                    <h3 className="by-type-h3">Buttons</h3>
                    <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                      Primary, Accent, Secondary, Ghost, Danger, IconButton, sizes, disabled &amp;
                      loading states.
                    </p>
                  </div>
                  <Badge variant="neutral">Interactive</Badge>
                </CardHeader>
                <CardBody>
                  <div className="ds-block">
                    <div>
                      <p className="ds-sublabel">Variants</p>
                      <div className="by-cluster">
                        <Button variant="primary" rightIcon={<ArrowRight size={16} strokeWidth={1.75} />}>
                          Primary Action
                        </Button>
                        <Button variant="accent" leftIcon={<Sparkles size={16} strokeWidth={1.75} />}>
                          Accent Action
                        </Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="danger" leftIcon={<Trash2 size={16} strokeWidth={1.75} />}>
                          Danger
                        </Button>
                        <IconButton
                          variant="secondary"
                          aria-label="Bookmark item"
                          icon={<Bookmark size={18} strokeWidth={1.75} />}
                        />
                      </div>
                    </div>

                    <div>
                      <p className="ds-sublabel">Sizes &amp; States</p>
                      <div className="by-cluster">
                        <Button size="sm" variant="primary">Small</Button>
                        <Button size="md" variant="primary">Medium</Button>
                        <Button size="lg" variant="primary">Large</Button>
                        <Button
                          variant="primary"
                          loading={buttonLoading}
                          loadingText="Saving…"
                          onClick={triggerLoadingDemo}
                        >
                          Test Loading State
                        </Button>
                        <Button variant="primary" disabled>
                          Disabled
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>

              {/* Inputs, Search, Selects & Dropdowns */}
              <div className="by-grid">
                <Card className="by-col-span-4 by-md-col-span-8 by-lg-col-span-6" padding="md">
                  <CardHeader>
                    <h3 className="by-type-h3">Inputs &amp; Search Fields</h3>
                  </CardHeader>
                  <CardBody>
                    <div className="by-stack">
                      <SearchField
                        label="Platform Search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onClear={() => setSearchQuery('')}
                        shortcutHint="/"
                      />
                      <Input
                        label="Email address"
                        required
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        leftIcon={<Mail size={16} strokeWidth={1.75} />}
                        hint="Used for learner progress notifications."
                      />
                      <Input
                        label="Verification code"
                        defaultValue="BEY-12"
                        error="Enter the full 6-character code sent to your inbox."
                      />
                      <Input
                        label="Institution (read-only)"
                        defaultValue="Open Access Learner"
                        disabled
                      />
                    </div>
                  </CardBody>
                </Card>

                <Card className="by-col-span-4 by-md-col-span-8 by-lg-col-span-6" padding="md">
                  <CardHeader>
                    <h3 className="by-type-h3">Selects &amp; Dropdowns</h3>
                  </CardHeader>
                  <CardBody>
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
                      <Select
                        label="Skill Track Focus"
                        value={selectedTrack}
                        onChange={(e) => setSelectedTrack(e.target.value)}
                        hint="Keyboard accessible native select with consistent styling."
                        options={[
                          { value: 'product-design', label: 'Product Design & Systems' },
                          { value: 'frontend-eng', label: 'Frontend Engineering' },
                          { value: 'data-literacy', label: 'Data & Analytical Reasoning' },
                          { value: 'career-ready', label: 'Career Readiness (Coming Soon)', disabled: true },
                        ]}
                      />
                      <Select
                        label="Experience level"
                        error="Select a level to calibrate recommendations."
                        defaultValue=""
                        placeholder="Choose level…"
                        options={[
                          { value: 'foundational', label: 'Foundational' },
                          { value: 'intermediate', label: 'Intermediate' },
                          { value: 'advanced', label: 'Advanced' },
                        ]}
                      />
                      <div>
                        <p className="ds-sublabel">Keyboard-Navigable Dropdown Menu</p>
                        <DropdownMenu
                          triggerLabel="Workspace Actions"
                          items={[
                            {
                              id: 'profile',
                              label: 'Learner Profile',
                              icon: <User size={16} strokeWidth={1.75} />,
                              onSelect: () =>
                                pushToast({ title: 'Selected Learner Profile', tone: 'neutral' }),
                            },
                            {
                              id: 'prefs',
                              label: 'Display Preferences',
                              icon: <SlidersHorizontal size={16} strokeWidth={1.75} />,
                              onSelect: () =>
                                pushToast({ title: 'Opened Display Preferences', tone: 'info' }),
                            },
                            {
                              id: 'archive',
                              label: 'Archive Draft',
                              icon: <FolderOpen size={16} strokeWidth={1.75} />,
                              disabled: true,
                            },
                            {
                              id: 'reset',
                              label: 'Reset Session Data',
                              icon: <Trash2 size={16} strokeWidth={1.75} />,
                              danger: true,
                              dividerBefore: true,
                              onSelect: () =>
                                pushToast({
                                  title: 'Destructive action triggered',
                                  message: 'Confirmation dialogs protect permanent changes.',
                                  tone: 'warning',
                                }),
                            },
                          ]}
                        />
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </div>

              {/* Cards & Badges */}
              <Card padding="md">
                <CardHeader>
                  <h3 className="by-type-h3">Cards &amp; Badges</h3>
                </CardHeader>
                <CardBody>
                  <div className="ds-block">
                    <div>
                      <p className="ds-sublabel">Badge Variants (All WCAG AA Compliant)</p>
                      <div className="by-cluster">
                        <Badge variant="neutral">Neutral</Badge>
                        <Badge variant="forest">Deep Forest</Badge>
                        <Badge variant="lime">Electric Lime</Badge>
                        <Badge variant="sage" dot>Sage Accent</Badge>
                        <Badge variant="tangerine" dot>Warm Tangerine</Badge>
                        <Badge variant="success" icon={<CheckCircle2 size={13} strokeWidth={1.75} />}>
                          Success
                        </Badge>
                        <Badge variant="warning" dot>Warning</Badge>
                        <Badge variant="error" dot>Error</Badge>
                        <Badge variant="info" dot>Information</Badge>
                      </div>
                    </div>

                    <div>
                      <p className="ds-sublabel">Card Surfaces &amp; Elevation</p>
                      <div className="by-grid">
                        <Card className="by-col-span-4 by-lg-col-span-4" variant="default" interactive>
                          <CardBody>
                            <Badge variant="sage" size="sm">Interactive White</Badge>
                            <h4 className="by-type-h4" style={{ marginTop: 12 }}>
                              Default Interactive Card
                            </h4>
                            <p className="by-type-small by-text-muted" style={{ margin: '8px 0 0' }}>
                              Clean 1px border, subtle hover elevation, keyboard focus ring.
                            </p>
                          </CardBody>
                          <CardFooter>
                            <span className="by-type-caption by-text-muted">Restrained border</span>
                            <ArrowRight size={16} strokeWidth={1.75} />
                          </CardFooter>
                        </Card>

                        <Card className="by-col-span-4 by-lg-col-span-4" variant="subtle">
                          <CardBody>
                            <Badge variant="tangerine" size="sm">Mist Surface</Badge>
                            <h4 className="by-type-h4" style={{ marginTop: 12 }}>
                              Secondary Mist Card
                            </h4>
                            <p className="by-type-small by-text-muted" style={{ margin: '8px 0 0' }}>
                              Used for grouped secondary metadata and quiet contextual callouts.
                            </p>
                          </CardBody>
                        </Card>

                        <Card className="by-col-span-4 by-md-col-span-8 by-lg-col-span-4" variant="dark">
                          <CardBody>
                            <Badge variant="lime" size="sm">Brand Surface</Badge>
                            <h4 className="by-type-h4" style={{ marginTop: 12 }}>
                              Deep Forest Feature Card
                            </h4>
                            <p className="by-type-small by-text-muted" style={{ margin: '8px 0 0' }}>
                              High-impact brand highlights with Soft Chalk ink and Electric Lime cues.
                            </p>
                          </CardBody>
                        </Card>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>

              {/* Tabs & Progress Bars */}
              <div className="by-grid">
                <Card className="by-col-span-4 by-md-col-span-8 by-lg-col-span-6" padding="md">
                  <CardHeader>
                    <h3 className="by-type-h3">Tabs</h3>
                  </CardHeader>
                  <CardBody>
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '28px' }}>
                      <Tabs
                        ariaLabel="Course module sections"
                        variant="underline"
                        items={[
                          {
                            id: 'overview',
                            label: 'Overview',
                            content: (
                              <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                                Underline tabs support Left/Right/Home/End keyboard navigation and
                                clear active indicators for structured learner screens.
                              </p>
                            ),
                          },
                          {
                            id: 'modules',
                            label: 'Modules',
                            count: 8,
                            content: (
                              <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                                Tab counters highlight cleanly in Electric Lime when active while
                                retaining 13.86:1 contrast.
                              </p>
                            ),
                          },
                          {
                            id: 'locked',
                            label: 'Capstone',
                            disabled: true,
                            content: null,
                          },
                        ]}
                      />

                      <Tabs
                        ariaLabel="Surface mode switch"
                        variant="pill"
                        items={[
                          {
                            id: 'public',
                            label: 'Public Site',
                            content: (
                              <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                                Pill tabs provide compact view toggles inside cards and dashboards.
                              </p>
                            ),
                          },
                          {
                            id: 'learner',
                            label: 'Learner App',
                            content: (
                              <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                                Shared tokens guarantee seamless continuity from marketing pages
                                into authenticated study sessions.
                              </p>
                            ),
                          },
                        ]}
                      />
                    </div>
                  </CardBody>
                </Card>

                <Card className="by-col-span-4 by-md-col-span-8 by-lg-col-span-6" padding="md">
                  <CardHeader>
                    <h3 className="by-type-h3">Progress Bars</h3>
                    <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setProgressValue((v) => Math.max(0, v - 15))}
                      >
                        -15%
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setProgressValue((v) => Math.min(100, v + 15))}
                      >
                        +15%
                      </Button>
                    </div>
                  </CardHeader>
                  <CardBody>
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
                      <ProgressBar
                        label="Skill Track Completion"
                        value={progressValue}
                        tone="forest"
                        size="md"
                      />
                      <ProgressBar
                        label="Assessment Readiness"
                        value={92}
                        tone="success"
                        size="sm"
                      />
                      <ProgressBar
                        label="Weekly Goal Momentum"
                        value={54}
                        tone="lime"
                        size="lg"
                      />
                      <ProgressBar
                        label="Syncing offline notes…"
                        indeterminate
                        tone="info"
                        size="sm"
                      />
                    </div>
                  </CardBody>
                </Card>
              </div>

              {/* Navigation (SideNav + Breadcrumbs) */}
              <Card padding="md">
                <CardHeader>
                  <div>
                    <h3 className="by-type-h3">Navigation Primitives</h3>
                    <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                      Sticky TopNav (shown above), Breadcrumbs, and Authenticated Learner SideNav.
                    </p>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="by-grid">
                    <div className="by-col-span-4 by-lg-col-span-4">
                      <SideNav
                        ariaLabel="Example learner navigation"
                        groups={[
                          {
                            id: 'learn',
                            label: 'Learn',
                            items: [
                              {
                                id: 'overview',
                                label: 'Overview',
                                href: '#components',
                                active: activeSideNav === 'overview',
                                icon: <LayoutDashboard size={17} strokeWidth={1.75} />,
                                onClick: (e) => {
                                  e.preventDefault();
                                  setActiveSideNav('overview');
                                },
                              },
                              {
                                id: 'tracks',
                                label: 'Skill Tracks',
                                href: '#components',
                                active: activeSideNav === 'tracks',
                                badge: 3,
                                icon: <Compass size={17} strokeWidth={1.75} />,
                                onClick: (e) => {
                                  e.preventDefault();
                                  setActiveSideNav('tracks');
                                },
                              },
                              {
                                id: 'library',
                                label: 'Saved Library',
                                href: '#components',
                                active: activeSideNav === 'library',
                                icon: <Layers size={17} strokeWidth={1.75} />,
                                onClick: (e) => {
                                  e.preventDefault();
                                  setActiveSideNav('library');
                                },
                              },
                            ],
                          },
                          {
                            id: 'account',
                            label: 'Account',
                            items: [
                              {
                                id: 'settings',
                                label: 'Preferences',
                                href: '#components',
                                active: activeSideNav === 'settings',
                                icon: <Settings size={17} strokeWidth={1.75} />,
                                onClick: (e) => {
                                  e.preventDefault();
                                  setActiveSideNav('settings');
                                },
                              },
                            ],
                          },
                        ]}
                      />
                    </div>

                    <div className="by-col-span-4 by-lg-col-span-8">
                      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
                        <div>
                          <p className="ds-sublabel">Breadcrumbs</p>
                          <Breadcrumbs
                            items={[
                              { label: 'BEYORI', href: '#top' },
                              { label: 'Design System', href: '#components' },
                              { label: 'Navigation Primitives' },
                            ]}
                          />
                        </div>

                        <div>
                          <p className="ds-sublabel">Modals, Toasts &amp; Tooltips</p>
                          <div className="by-cluster">
                            <Button variant="primary" onClick={() => setModalOpen(true)}>
                              Open Accessible Modal
                            </Button>

                            <Button
                              variant="secondary"
                              leftIcon={<Bell size={16} strokeWidth={1.75} />}
                              onClick={() =>
                                pushToast({
                                  title: 'Progress saved',
                                  message: 'Your module checkpoint synced cleanly.',
                                  tone: 'success',
                                })
                              }
                            >
                              Success Toast
                            </Button>

                            <Button
                              variant="secondary"
                              onClick={() =>
                                pushToast({
                                  title: 'Low-bandwidth mode active',
                                  message: 'Media assets will defer until requested.',
                                  tone: 'warning',
                                  actionLabel: 'Undo',
                                  onAction: () => {},
                                })
                              }
                            >
                              Warning Toast
                            </Button>

                            <Tooltip
                              content="Tooltips open on hover and keyboard focus, and close with Escape."
                              placement="top"
                            >
                              <Button
                                variant="ghost"
                                leftIcon={<HelpCircle size={16} strokeWidth={1.75} />}
                              >
                                Hover or Focus Tooltip
                              </Button>
                            </Tooltip>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>

              {/* Empty States, Loading Skeletons & Error / Retry States */}
              <div className="by-grid">
                <div className="by-col-span-4 by-lg-col-span-4">
                  <p className="ds-sublabel">Empty State</p>
                  <EmptyState
                    compact
                    title="No saved tracks yet"
                    description="Bookmark pathways you want to revisit. Saved tracks stay lightweight and ready across devices."
                    primaryAction={
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<Plus size={15} strokeWidth={1.75} />}
                        onClick={() =>
                          pushToast({
                            title: 'Ready for track catalog',
                            message: 'Empty state CTA verified.',
                            tone: 'info',
                          })
                        }
                      >
                        Browse Tracks
                      </Button>
                    }
                  />
                </div>

                <div className="by-col-span-4 by-lg-col-span-4">
                  <p className="ds-sublabel">Loading Skeleton</p>
                  <SkeletonCard />
                </div>

                <div className="by-col-span-4 by-md-col-span-8 by-lg-col-span-4">
                  <p className="ds-sublabel">Error &amp; Retry State</p>
                  <ErrorState
                    variant="panel"
                    title="Could not sync progress"
                    description="Your connection dropped briefly. Retry to fetch the latest module status."
                    errorCode="NET_TIMEOUT_504"
                    retrying={retrying}
                    onRetry={triggerRetryDemo}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="ds-footer">
        <div className="by-container">
          <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
            <BeyoriLogo variant="primary-dark" size="sm" showTagline />
            <p className="by-type-caption by-text-muted" style={{ margin: 0 }}>
              BEYORI Brand Identity &amp; Design System Foundation — Ready for review prior to
              product page implementation.
            </p>
          </div>
        </div>
      </footer>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Accessible Modal Foundation"
        description="Includes focus trap, Escape key dismissal, backdrop click, scroll locking, and focus return."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              onClick={() => {
                setModalOpen(false);
                pushToast({
                  title: 'Modal confirmed',
                  message: 'Focus returned to the triggering control.',
                  tone: 'success',
                });
              }}
            >
              Confirm Action
            </Button>
          </>
        }
      >
        <div className="by-stack">
          <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
            Modals in BEYORI use restrained borders, crisp Space Grotesk titles, and clear primary
            versus secondary button hierarchy so learners can confirm decisions rapidly on both
            desktop and mobile.
          </p>
          <Input
            label="Quick note"
            placeholder="Try pressing Tab or Escape…"
            hint="Keyboard focus stays trapped within this dialog while open."
          />
        </div>
      </Modal>
    </div>
  );
};

export const DesignSystemPage: React.FC = () => {
  return <DesignSystemWorkbench />;
};
