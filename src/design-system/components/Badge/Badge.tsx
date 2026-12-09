import React from 'react';
import './Badge.css';

export type BadgeVariant =
  | 'neutral'
  | 'forest'
  | 'lime'
  | 'sage'
  | 'tangerine'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  size = 'sm',
  dot = false,
  icon,
  className = '',
  children,
  ...rest
}) => {
  return (
    <span
      className={['by-badge', `by-badge--${variant}`, `by-badge--${size}`, className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {dot && <span className="by-badge__dot" aria-hidden="true" />}
      {icon && (
        <span aria-hidden="true" style={{ display: 'inline-flex' }}>
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
};
