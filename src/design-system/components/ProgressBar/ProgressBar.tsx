import React, { useId } from 'react';
import './ProgressBar.css';

export type ProgressTone = 'forest' | 'lime' | 'success' | 'warning' | 'info';
export type ProgressSize = 'sm' | 'md' | 'lg';

export interface ProgressBarProps {
  /** 0 to 100 for determinate mode; omit when indeterminate=true */
  value?: number;
  indeterminate?: boolean;
  label?: string;
  valueLabel?: string;
  showValue?: boolean;
  tone?: ProgressTone;
  size?: ProgressSize;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value = 0,
  indeterminate = false,
  label,
  valueLabel,
  showValue = true,
  tone = 'forest',
  size = 'md',
  className = '',
}) => {
  const labelId = useId();
  const clamped = Math.min(100, Math.max(0, Math.round(value)));

  return (
    <div className={`by-progress ${className}`.trim()}>
      {(label || (showValue && !indeterminate)) && (
        <div className="by-progress__header">
          {label ? (
            <span id={labelId} className="by-progress__label">
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue && !indeterminate && (
            <span className="by-progress__value">{valueLabel ?? `${clamped}%`}</span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : 'Progress'}
        aria-valuemin={indeterminate ? undefined : 0}
        aria-valuemax={indeterminate ? undefined : 100}
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-valuetext={indeterminate ? 'Loading' : valueLabel ?? `${clamped}%`}
        className={`by-progress__track by-progress__track--${size}`}
      >
        <div
          className={[
            'by-progress__fill',
            `by-progress__fill--${tone}`,
            indeterminate ? 'by-progress__fill--indeterminate' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          style={indeterminate ? undefined : { width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
