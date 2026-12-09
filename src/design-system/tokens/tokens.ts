/**
 * BEYORI Design System — Strongly Typed Token Registry
 * Mirrors CSS custom properties in tokens.css for TypeScript tooling,
 * documentation, charts, email/PDF exports, and automated accessibility checks.
 */

export const brand = {
  name: 'BEYORI',
  tagline: 'Become more. Go further.',
  personality: [
    'Bold',
    'Confident',
    'Contemporary',
    'Intelligent',
    'Inclusive',
    'Energetic yet professional',
  ] as const,
} as const;

export const colors = {
  brand: {
    deepForest: '#151D1A',
    electricLime: '#D8F36A',
    softChalk: '#F7F7F2',
    sage: '#8DAD9B',
    warmTangerine: '#F2A65A',
    mist: '#E8EBE5',
    white: '#FFFFFF',
  },
  interface: {
    appBackground: '#F7F7F2',
    mainText: '#151D1A',
    primaryButtonBg: '#151D1A',
    primaryButtonText: '#F7F7F2',
    accentButtonBg: '#D8F36A',
    accentButtonText: '#151D1A',
    cardSurface: '#FFFFFF',
    secondarySurface: '#E8EBE5',
    border: '#D9DED7',
    borderStrong: '#9AA59C',
    mutedText: '#647067',
    mutedTextOnMist: '#4F5B53',
  },
  functional: {
    success: {
      base: '#207A52',
      surface: '#EAF6F0',
      border: '#B5DFCA',
    },
    warning: {
      base: '#8A5600',
      surface: '#FCF4E6',
      border: '#EDD09D',
    },
    error: {
      base: '#B42318',
      surface: '#FDEEEC',
      border: '#F2C0BB',
    },
    info: {
      base: '#176B87',
      surface: '#EAF4F8',
      border: '#B2D6E3',
    },
  },
} as const;

export const typography = {
  families: {
    display: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    mono: "ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace",
  },
  scale: {
    display: {
      token: 'display',
      font: 'Space Grotesk',
      size: 'clamp(2.25rem, 4.2vw, 3.5rem)',
      rangePx: '36px – 56px',
      lineHeight: 1.08,
      weight: 700,
      letterSpacing: '-0.03em',
    },
    h1: {
      token: 'h1',
      font: 'Space Grotesk',
      size: 'clamp(1.875rem, 3.1vw, 2.75rem)',
      rangePx: '30px – 44px',
      lineHeight: 1.14,
      weight: 700,
      letterSpacing: '-0.025em',
    },
    h2: {
      token: 'h2',
      font: 'Space Grotesk',
      size: 'clamp(1.5rem, 2.2vw, 2rem)',
      rangePx: '24px – 32px',
      lineHeight: 1.2,
      weight: 600,
      letterSpacing: '-0.02em',
    },
    h3: {
      token: 'h3',
      font: 'Space Grotesk',
      size: 'clamp(1.25rem, 1.6vw, 1.5rem)',
      rangePx: '20px – 24px',
      lineHeight: 1.28,
      weight: 600,
      letterSpacing: '-0.015em',
    },
    h4: {
      token: 'h4',
      font: 'Space Grotesk',
      size: 'clamp(1.0625rem, 1.2vw, 1.1875rem)',
      rangePx: '17px – 19px',
      lineHeight: 1.35,
      weight: 600,
      letterSpacing: '-0.01em',
    },
    bodyLg: {
      token: 'body-lg',
      font: 'Inter',
      size: 'clamp(1.0625rem, 1.1vw, 1.125rem)',
      rangePx: '17px – 18px',
      lineHeight: 1.6,
      weight: 400,
      letterSpacing: '0',
    },
    body: {
      token: 'body',
      font: 'Inter',
      size: '1rem',
      rangePx: '16px',
      lineHeight: 1.6,
      weight: 400,
      letterSpacing: '0',
    },
    small: {
      token: 'small',
      font: 'Inter',
      size: '0.875rem',
      rangePx: '14px',
      lineHeight: 1.5,
      weight: 400,
      letterSpacing: '0',
    },
    caption: {
      token: 'caption',
      font: 'Inter',
      size: '0.75rem',
      rangePx: '12px',
      lineHeight: 1.4,
      weight: 500,
      letterSpacing: '0.01em',
    },
  },
} as const;

export const spacing = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  9: '36px',
  10: '40px',
  12: '48px',
  14: '56px',
  16: '64px',
  18: '72px',
  20: '80px',
} as const;

export const layout = {
  maxWidth: '1280px',
  grid: {
    mobile: { columns: 4, gutter: '16px', padding: '16px – 20px', breakpoint: '< 640px' },
    tablet: { columns: 8, gutter: '20px', padding: '24px – 32px', breakpoint: '640px – 1023px' },
    desktop: { columns: 12, gutter: '24px', padding: '40px – 64px', breakpoint: '>= 1024px' },
  },
} as const;

export const radii = {
  sm: '6px',
  md: '10px',
  lg: '16px',
  xl: '24px',
  pill: '999px',
} as const;

export const shadows = {
  xs: '0 1px 2px rgba(21, 29, 26, 0.05)',
  sm: '0 2px 6px rgba(21, 29, 26, 0.06), 0 1px 2px rgba(21, 29, 26, 0.04)',
  md: '0 8px 20px rgba(21, 29, 26, 0.08), 0 2px 6px rgba(21, 29, 26, 0.04)',
  lg: '0 18px 40px rgba(21, 29, 26, 0.14), 0 4px 12px rgba(21, 29, 26, 0.06)',
} as const;

export const tokens = {
  brand,
  colors,
  typography,
  spacing,
  layout,
  radii,
  shadows,
} as const;
