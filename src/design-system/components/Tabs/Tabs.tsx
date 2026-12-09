import React, { useId, useRef, useState } from 'react';
import './Tabs.css';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
  disabled?: boolean;
  content: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  activeTabId?: string;
  onChange?: (tabId: string) => void;
  variant?: 'underline' | 'pill';
  ariaLabel: string;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  defaultTabId,
  activeTabId,
  onChange,
  variant = 'underline',
  ariaLabel,
  className = '',
}) => {
  const baseId = useId();
  const [internalId, setInternalId] = useState(
    defaultTabId ?? items.find((i) => !i.disabled)?.id ?? items[0]?.id
  );
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedId = activeTabId ?? internalId;
  const activeItem = items.find((item) => item.id === selectedId) ?? items[0];

  const selectTab = (id: string) => {
    if (activeTabId === undefined) {
      setInternalId(id);
    }
    onChange?.(id);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const enabledIndices = items
      .map((item, index) => (item.disabled ? -1 : index))
      .filter((index) => index >= 0);

    if (enabledIndices.length === 0) return;

    const currentIndex = items.findIndex((i) => i.id === selectedId);
    const currentPos = enabledIndices.indexOf(currentIndex);

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (event.key === 'ArrowLeft') {
      nextIndex =
        enabledIndices[(currentPos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (event.key === 'Home') {
      nextIndex = enabledIndices[0];
    } else if (event.key === 'End') {
      nextIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = items[nextIndex];
      selectTab(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className={`by-tabs ${className}`.trim()}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={`by-tabs__list by-tabs__list--${variant}`}
        onKeyDown={handleKeyDown}
      >
        {items.map((item, idx) => {
          const isSelected = item.id === selectedId;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              className="by-tabs__tab"
              onClick={() => selectTab(item.id)}
            >
              {item.icon && (
                <span aria-hidden="true" style={{ display: 'inline-flex' }}>
                  {item.icon}
                </span>
              )}
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="by-tabs__count">{item.count}</span>
              )}
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className="by-tabs__panel"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
};
