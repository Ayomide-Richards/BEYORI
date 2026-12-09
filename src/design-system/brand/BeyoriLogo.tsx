import React from 'react';
import './logo.css';

export type BeyoriLogoVariant =
  | 'primary-dark'
  | 'primary-light'
  | 'monochrome-dark'
  | 'monochrome-light';

export type BeyoriLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface BeyoriMarkProps {
  /** Colour variant of the geometric B monogram */
  variant?: BeyoriLogoVariant;
  /** Render inside the signature Deep Forest geometric tile (default true for primary-dark) */
  framed?: boolean;
  /** Pixel width/height of the square symbol */
  size?: number;
  /** Accessible title (set decorative=true if paired with visible wordmark) */
  decorative?: boolean;
  className?: string;
}

/**
 * Custom geometric B monogram for BEYORI.
 * Constructed on a 48x48 architectural grid:
 * - Solid vertical anchor spine (x: 6..15)
 * - Intentional 3px negative-space channels (openness & possibility)
 * - Upper progressive wing (x: 18..36) + expanded lower wing (x: 18..42)
 *   communicating growth and forward movement ("Become more. Go further.")
 */
export const BeyoriMark: React.FC<BeyoriMarkProps> = ({
  variant = 'primary-dark',
  framed,
  size = 36,
  decorative = false,
  className = '',
}) => {
  const isFramed = framed ?? variant === 'primary-dark';

  const getColors = () => {
    if (isFramed) {
      switch (variant) {
        case 'primary-dark':
          return { bg: '#151D1A', spine: '#F7F7F2', upper: '#D8F36A', lower: '#F7F7F2' };
        case 'primary-light':
          return { bg: '#1E2925', spine: '#F7F7F2', upper: '#D8F36A', lower: '#F7F7F2' };
        case 'monochrome-dark':
          return { bg: '#151D1A', spine: '#F7F7F2', upper: '#F7F7F2', lower: '#F7F7F2' };
        case 'monochrome-light':
          return { bg: '#F7F7F2', spine: '#151D1A', upper: '#151D1A', lower: '#151D1A' };
      }
    }

    switch (variant) {
      case 'primary-dark':
        return { bg: 'none', spine: '#151D1A', upper: '#151D1A', lower: '#151D1A' };
      case 'primary-light':
        return { bg: 'none', spine: '#F7F7F2', upper: '#D8F36A', lower: '#F7F7F2' };
      case 'monochrome-dark':
        return { bg: 'none', spine: '#151D1A', upper: '#151D1A', lower: '#151D1A' };
      case 'monochrome-light':
        return { bg: 'none', spine: '#F7F7F2', upper: '#F7F7F2', lower: '#F7F7F2' };
    }
  };

  const palette = getColors();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={`by-logo__mark ${className}`.trim()}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : 'BEYORI monogram'}
    >
      {!decorative && <title>BEYORI</title>}
      {isFramed && <rect width="48" height="48" rx="10" fill={palette.bg} />}
      <g transform={isFramed ? 'translate(4.8 4.8) scale(0.8)' : undefined}>
        {/* Anchored vertical spine */}
        <path
          d="M8 6H15V42H8C6.895 42 6 41.105 6 40V8C6 6.895 6.895 6 8 6Z"
          fill={palette.spine}
        />
        {/* Upper progressive wing */}
        <path
          d="M18 6H28C32.418 6 36 9.582 36 14C36 18.418 32.418 22 28 22H18V16.5H27.5C28.881 16.5 30 15.381 30 14C30 12.619 28.881 11.5 27.5 11.5H18V6Z"
          fill={palette.upper}
        />
        {/* Expanded lower forward wing */}
        <path
          d="M18 25H33.5C38.194 25 42 28.806 42 33.5C42 38.194 38.194 42 33.5 42H18V36.5H33C34.657 36.5 36 35.157 36 33.5C36 31.843 34.657 30.5 33 30.5H18V25Z"
          fill={palette.lower}
        />
      </g>
    </svg>
  );
};

const MARK_SIZE_MAP: Record<BeyoriLogoSize, number> = {
  xs: 24,
  sm: 30,
  md: 36,
  lg: 46,
  xl: 56,
};

export interface BeyoriLogoProps {
  variant?: BeyoriLogoVariant;
  layout?: 'lockup' | 'mark' | 'stacked';
  size?: BeyoriLogoSize;
  framed?: boolean;
  showTagline?: boolean;
  className?: string;
}

export const BeyoriLogo: React.FC<BeyoriLogoProps> = ({
  variant = 'primary-dark',
  layout = 'lockup',
  size = 'md',
  framed,
  showTagline = false,
  className = '',
}) => {
  const markSize = MARK_SIZE_MAP[size];

  if (layout === 'mark') {
    return (
      <BeyoriMark
        variant={variant}
        framed={framed}
        size={markSize}
        className={className}
      />
    );
  }

  return (
    <span
      className={[
        'by-logo',
        `by-logo--${variant}`,
        `by-logo--${size}`,
        layout === 'stacked' ? 'by-logo--stacked' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <BeyoriMark variant={variant} framed={framed} size={markSize} decorative />
      <span className="by-logo__text-group">
        <span className="by-logo__wordmark">BEYORI</span>
        {showTagline && (
          <span className="by-logo__tagline">Become more. Go further.</span>
        )}
      </span>
    </span>
  );
};
