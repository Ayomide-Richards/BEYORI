import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '../Button/Button';
import './ErrorState.css';

export interface ErrorStateProps {
  title?: string;
  description: string;
  errorCode?: string;
  variant?: 'inline' | 'panel';
  retrying?: boolean;
  onRetry?: () => void;
  retryLabel?: string;
  secondaryAction?: React.ReactNode;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to load this section',
  description,
  errorCode,
  variant = 'inline',
  retrying = false,
  onRetry,
  retryLabel = 'Try again',
  secondaryAction,
  className = '',
}) => {
  return (
    <div
      role="alert"
      className={[
        'by-error-state',
        variant === 'panel' ? 'by-error-state--panel' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="by-error-state__icon" aria-hidden="true">
        <AlertTriangle size={22} strokeWidth={1.75} />
      </div>

      <div className="by-error-state__body">
        <h3 className="by-type-h4 by-error-state__title">{title}</h3>
        <p className="by-error-state__desc">{description}</p>
        {errorCode && <span className="by-error-state__code">Ref: {errorCode}</span>}
        {(onRetry || secondaryAction) && (
          <div className="by-error-state__actions">
            {onRetry && (
              <Button
                variant="primary"
                size="sm"
                loading={retrying}
                loadingText="Retrying…"
                leftIcon={<RotateCcw size={15} strokeWidth={1.75} />}
                onClick={onRetry}
              >
                {retryLabel}
              </Button>
            )}
            {secondaryAction}
          </div>
        )}
      </div>
    </div>
  );
};
