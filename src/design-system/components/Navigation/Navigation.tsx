import React, { useState } from 'react';
import { ChevronRight, Menu, X } from 'lucide-react';
import { BeyoriLogo } from '../../brand/BeyoriLogo';
import { IconButton } from '../Button/Button';
import './Navigation.css';

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  active?: boolean;
  icon?: React.ReactNode;
  badge?: string | number;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export interface TopNavProps {
  links: NavLinkItem[];
  actions?: React.ReactNode;
  surface?: 'light' | 'dark';
  brandHref?: string;
  sticky?: boolean;
  ariaLabel?: string;
}

export const TopNav: React.FC<TopNavProps> = ({
  links,
  actions,
  surface = 'light',
  brandHref = '#top',
  sticky = true,
  ariaLabel = 'Primary navigation',
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      data-surface={surface}
      className={[
        'by-topnav',
        surface === 'dark' ? 'by-topnav--dark by-surface-dark' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={sticky ? undefined : { position: 'relative' }}
    >
      <div className="by-container by-topnav__inner">
        <a href={brandHref} className="by-topnav__brand" aria-label="BEYORI home">
          <BeyoriLogo
            variant={surface === 'dark' ? 'primary-light' : 'primary-dark'}
            size="sm"
          />
        </a>

        <nav aria-label={ariaLabel}>
          <ul className="by-topnav__links">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  aria-current={link.active ? 'page' : undefined}
                  className="by-topnav__link"
                  onClick={link.onClick}
                >
                  {link.icon && <span aria-hidden="true">{link.icon}</span>}
                  <span>{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {actions && <div className="by-topnav__actions">{actions}</div>}

        <div className="by-topnav__mobile-toggle">
          <IconButton
            variant="ghost"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            icon={
              mobileOpen ? (
                <X size={20} strokeWidth={1.75} />
              ) : (
                <Menu size={20} strokeWidth={1.75} />
              )
            }
            onClick={() => setMobileOpen((prev) => !prev)}
          />
        </div>
      </div>

      {mobileOpen && (
        <div className="by-topnav__mobile-menu">
          <nav aria-label={`${ariaLabel} (mobile)`}>
            <ul className="by-topnav__mobile-list">
              {links.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    aria-current={link.active ? 'page' : undefined}
                    className="by-topnav__link"
                    onClick={(e) => {
                      link.onClick?.(e);
                      setMobileOpen(false);
                    }}
                  >
                    {link.icon && <span aria-hidden="true">{link.icon}</span>}
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {actions && <div className="by-cluster">{actions}</div>}
        </div>
      )}
    </header>
  );
};

export interface SideNavGroup {
  id: string;
  label: string;
  items: NavLinkItem[];
}

export interface SideNavProps {
  groups: SideNavGroup[];
  ariaLabel?: string;
  className?: string;
}

export const SideNav: React.FC<SideNavProps> = ({
  groups,
  ariaLabel = 'Workspace navigation',
  className = '',
}) => {
  return (
    <nav aria-label={ariaLabel} className={`by-sidenav ${className}`.trim()}>
      {groups.map((group) => (
        <div key={group.id} className="by-sidenav__group">
          <span className="by-sidenav__group-label">{group.label}</span>
          <ul className="by-sidenav__list">
            {group.items.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className="by-sidenav__item"
                  onClick={item.onClick}
                >
                  <span className="by-sidenav__item-left">
                    {item.icon && (
                      <span aria-hidden="true" style={{ display: 'inline-flex' }}>
                        {item.icon}
                      </span>
                    )}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="by-sidenav__item-badge">{item.badge}</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
};

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="by-breadcrumbs__list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="by-breadcrumbs__item">
              {isLast || !item.href ? (
                <span
                  className="by-breadcrumbs__current"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  className="by-breadcrumbs__link"
                  onClick={item.onClick}
                >
                  {item.label}
                </a>
              )}
              {!isLast && (
                <span className="by-breadcrumbs__sep" aria-hidden="true">
                  <ChevronRight size={14} strokeWidth={1.75} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
