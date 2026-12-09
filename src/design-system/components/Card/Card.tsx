import React from 'react';
import './Card.css';

export type CardVariant = 'default' | 'elevated' | 'subtle' | 'dark';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  interactive?: boolean;
  as?: 'div' | 'article' | 'section';
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  interactive = false,
  as: Component = 'div',
  className = '',
  children,
  ...rest
}) => {
  return (
    <Component
      data-surface={variant === 'dark' ? 'dark' : undefined}
      className={[
        'by-card',
        variant !== 'default' ? `by-card--${variant}` : '',
        variant === 'dark' ? 'by-surface-dark' : '',
        `by-card--pad-${padding}`,
        interactive ? 'by-card--interactive' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      tabIndex={interactive ? 0 : rest.tabIndex}
      {...rest}
    >
      {children}
    </Component>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  ...rest
}) => <div className={`by-card__header ${className}`.trim()} {...rest} />;

export const CardBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  ...rest
}) => <div className={`by-card__body ${className}`.trim()} {...rest} />;

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  ...rest
}) => <div className={`by-card__footer ${className}`.trim()} {...rest} />;
