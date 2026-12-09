import React, { useId } from 'react';
import { AlertCircle, Loader2, Search, X } from 'lucide-react';
import './Input.css';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  size?: InputSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      size = 'md',
      leftIcon,
      rightIcon,
      id,
      required,
      disabled,
      className = '',
      ...rest
    },
    ref
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`by-field ${className}`.trim()}>
        {label && (
          <label htmlFor={inputId} className="by-field__label">
            <span>{label}</span>
            {required && (
              <span className="by-field__required" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div
          className={[
            'by-input-wrap',
            error ? 'by-input-wrap--error' : '',
            disabled ? 'by-input-wrap--disabled' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {leftIcon && (
            <span className="by-input__adornment by-input__adornment--left" aria-hidden="true">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            required={required}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={[
              'by-input',
              size !== 'md' ? `by-input--${size}` : '',
              leftIcon ? 'by-input--has-left' : '',
              rightIcon ? 'by-input--has-right' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            {...rest}
          />

          {rightIcon && (
            <span className="by-input__adornment by-input__adornment--right" aria-hidden="true">
              {rightIcon}
            </span>
          )}
        </div>

        {error && (
          <p id={errorId} className="by-field__error" role="alert">
            <AlertCircle size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        {hint && !error && (
          <p id={hintId} className="by-field__hint">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export interface SearchFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  label?: string;
  size?: InputSize;
  loading?: boolean;
  shortcutHint?: string;
  onClear?: () => void;
}

export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(
  (
    {
      label,
      size = 'md',
      loading = false,
      shortcutHint,
      value,
      onClear,
      disabled,
      id,
      placeholder = 'Search skills, tracks, or resources…',
      className = '',
      ...rest
    },
    ref
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const hasValue = typeof value === 'string' && value.length > 0;

    return (
      <div className={`by-field ${className}`.trim()}>
        {label && (
          <label htmlFor={inputId} className="by-field__label">
            {label}
          </label>
        )}
        <div
          className={[
            'by-input-wrap',
            disabled ? 'by-input-wrap--disabled' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <span className="by-input__adornment by-input__adornment--left" aria-hidden="true">
            {loading ? (
              <Loader2 size={16} strokeWidth={1.75} className="by-btn__spinner" />
            ) : (
              <Search size={16} strokeWidth={1.75} />
            )}
          </span>

          <input
            ref={ref}
            id={inputId}
            type="search"
            value={value}
            disabled={disabled}
            placeholder={placeholder}
            aria-label={label ? undefined : placeholder}
            className={[
              'by-input',
              'by-input--has-left',
              size !== 'md' ? `by-input--${size}` : '',
            ]
              .filter(Boolean)
              .join(' ')}
            {...rest}
          />

          {hasValue && onClear && !disabled && (
            <button
              type="button"
              className="by-input__clear"
              onClick={onClear}
              aria-label="Clear search"
            >
              <X size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}

          {!hasValue && shortcutHint && (
            <kbd className="by-input__kbd" aria-hidden="true">
              {shortcutHint}
            </kbd>
          )}
        </div>
      </div>
    );
  }
);

SearchField.displayName = 'SearchField';
