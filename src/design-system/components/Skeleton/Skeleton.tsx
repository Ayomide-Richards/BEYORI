import React from 'react';
import './Skeleton.css';

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  variant?: 'text' | 'rounded' | 'circle';
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  variant = 'text',
  className = '',
}) => {
  return (
    <span
      aria-hidden="true"
      className={[
        'by-skeleton',
        variant !== 'text' ? `by-skeleton--${variant}` : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
      }}
    />
  );
};

export const SkeletonText: React.FC<{ lines?: number; className?: string }> = ({
  lines = 3,
  className = '',
}) => (
  <div
    className={`by-stack ${className}`.trim()}
    style={{ ['--by-stack-gap' as string]: '10px' }}
    aria-busy="true"
    aria-label="Loading text"
  >
    {Array.from({ length: lines }).map((_, idx) => (
      <Skeleton
        key={idx}
        height={14}
        width={idx === lines - 1 ? '68%' : '100%'}
      />
    ))}
  </div>
);

export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`by-skeleton-card ${className}`.trim()}
    role="status"
    aria-busy="true"
    aria-label="Loading content"
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Skeleton variant="circle" width={40} height={40} />
      <div className="by-stack" style={{ flex: 1, ['--by-stack-gap' as string]: '8px' }}>
        <Skeleton width="55%" height={15} />
        <Skeleton width="35%" height={12} />
      </div>
    </div>
    <Skeleton variant="rounded" height={10} width="100%" />
    <SkeletonText lines={2} />
    <div style={{ display: 'flex', gap: 8 }}>
      <Skeleton variant="rounded" width={96} height={36} />
      <Skeleton variant="rounded" width={76} height={36} />
    </div>
    <span className="by-sr-only">Loading content…</span>
  </div>
);
