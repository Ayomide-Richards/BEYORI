import React from 'react';
import { Inbox } from 'lucide-react';
import './EmptyState.css';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  compact = false,
  className = '',
}) => {
  return (
    <div
      className={[
        'by-empty',
        compact ? 'by-empty--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="by-empty__icon" aria-hidden="true">
        {icon ?? <Inbox size={24} strokeWidth={1.75} />}
      </div>
      <h3 className="by-type-h4 by-empty__title">{title}</h3>
      <p className="by-empty__desc">{description}</p>
      {(primaryAction || secondaryAction) && (
        <div className="by-empty__actions">
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
};
