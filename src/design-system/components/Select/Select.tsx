import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';
import { Button } from '../Button/Button';
import './Select.css';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      hint,
      error,
      options,
      placeholder,
      id,
      required,
      disabled,
      className = '',
      ...rest
    },
    ref
  ) => {
    const autoId = useId();
    const selectId = id ?? autoId;
    const hintId = hint ? `${selectId}-hint` : undefined;
    const errorId = error ? `${selectId}-error` : undefined;
    const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`by-field ${className}`.trim()}>
        {label && (
          <label htmlFor={selectId} className="by-field__label">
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
            'by-select-wrap',
            error ? 'by-select-wrap--error' : '',
            disabled ? 'by-select-wrap--disabled' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <select
            ref={ref}
            id={selectId}
            required={required}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className="by-select"
            {...rest}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="by-select__chevron" aria-hidden="true">
            <ChevronDown size={17} strokeWidth={1.75} />
          </span>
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

Select.displayName = 'Select';

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  dividerBefore?: boolean;
  onSelect?: () => void;
}

export interface DropdownMenuProps {
  triggerLabel: string;
  items: DropdownMenuItem[];
  align?: 'left' | 'right';
  triggerVariant?: 'secondary' | 'primary' | 'ghost';
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  triggerLabel,
  items,
  align = 'left',
  triggerVariant = 'secondary',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const firstEnabledIndex = items.findIndex((i) => !i.disabled);
      if (firstEnabledIndex >= 0) {
        itemRefs.current[firstEnabledIndex]?.focus();
      }
    }
  }, [open, items]);

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const enabledIndices = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);

    if (enabledIndices.length === 0) return;

    const currentIndex = itemRefs.current.findIndex((el) => el === document.activeElement);
    const currentPos = enabledIndices.indexOf(currentIndex);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = enabledIndices[(currentPos + 1) % enabledIndices.length];
      itemRefs.current[next]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev =
        enabledIndices[(currentPos - 1 + enabledIndices.length) % enabledIndices.length];
      itemRefs.current[prev]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      itemRefs.current[enabledIndices[0]]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      itemRefs.current[enabledIndices[enabledIndices.length - 1]]?.focus();
    }
  };

  return (
    <div ref={containerRef} className="by-dropdown">
      <Button
        ref={triggerRef}
        variant={triggerVariant}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        rightIcon={
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            style={{
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 150ms ease',
            }}
          />
        }
        onClick={() => setOpen((prev) => !prev)}
      >
        {triggerLabel}
      </Button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className={`by-dropdown__menu by-dropdown__menu--${align}`}
          onKeyDown={handleMenuKeyDown}
        >
          {items.map((item, idx) => (
            <React.Fragment key={item.id}>
              {item.dividerBefore && <hr className="by-dropdown__divider" />}
              <button
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                className={[
                  'by-dropdown__item',
                  item.danger ? 'by-dropdown__item--danger' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => {
                  item.onSelect?.();
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                {item.icon && (
                  <span className="by-dropdown__item-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span>{item.label}</span>
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};
