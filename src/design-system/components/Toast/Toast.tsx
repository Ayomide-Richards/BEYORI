import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { Button, IconButton } from '../Button/Button';
import './Toast.css';

export type ToastTone = 'neutral' | 'success' | 'warning' | 'error' | 'info';

export interface ToastInput {
  title: string;
  message?: string;
  tone?: ToastTone;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
}

export interface ToastItem extends ToastInput {
  id: string;
  tone: ToastTone;
}

interface ToastContextValue {
  pushToast: (toast: ToastInput) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};

const ToastIcon: React.FC<{ tone: ToastTone }> = ({ tone }) => {
  switch (tone) {
    case 'success':
      return <CheckCircle2 size={18} strokeWidth={1.75} />;
    case 'warning':
      return <AlertTriangle size={18} strokeWidth={1.75} />;
    case 'error':
      return <AlertCircle size={18} strokeWidth={1.75} />;
    default:
      return <Info size={18} strokeWidth={1.75} />;
  }
};

export interface ToastCardProps {
  toast: ToastItem;
  onDismiss?: (id: string) => void;
}

export const Toast: React.FC<ToastCardProps> = ({ toast, onDismiss }) => {
  const pausedRef = useRef(false);

  useEffect(() => {
    if (!onDismiss || toast.durationMs === 0) return;
    const ms = toast.durationMs ?? 5000;
    const timer = window.setInterval(() => {
      if (!pausedRef.current) {
        onDismiss(toast.id);
      }
    }, ms);
    return () => window.clearInterval(timer);
  }, [onDismiss, toast.durationMs, toast.id]);

  return (
    <div
      role={toast.tone === 'error' ? 'alert' : 'status'}
      aria-live={toast.tone === 'error' ? 'assertive' : 'polite'}
      className={`by-toast by-toast--${toast.tone}`}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      onFocus={() => {
        pausedRef.current = true;
      }}
      onBlur={() => {
        pausedRef.current = false;
      }}
    >
      <span className="by-toast__icon" aria-hidden="true">
        <ToastIcon tone={toast.tone} />
      </span>

      <div className="by-toast__content">
        <p className="by-toast__title">{toast.title}</p>
        {toast.message && <p className="by-toast__message">{toast.message}</p>}
        {toast.actionLabel && toast.onAction && (
          <div className="by-toast__action">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                toast.onAction?.();
                onDismiss?.(toast.id);
              }}
            >
              {toast.actionLabel}
            </Button>
          </div>
        )}
      </div>

      {onDismiss && (
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={`Dismiss ${toast.title}`}
          icon={<X size={16} strokeWidth={1.75} />}
          onClick={() => onDismiss(toast.id)}
        />
      )}
    </div>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((input: ToastInput) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const next: ToastItem = {
      ...input,
      id,
      tone: input.tone ?? 'info',
    };
    setToasts((prev) => [...prev.slice(-3), next]);
    return id;
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast, dismissToast }}>
      {children}
      <div className="by-toast-region" aria-label="Notifications">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};
