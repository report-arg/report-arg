'use client';

import { AlertCircle, AlertTriangle, Info, RotateCw } from 'lucide-react';

const VARIANT_STYLES = {
  error: {
    container: 'bg-rose-50 border-rose-200 text-rose-700',
    iconClass: 'text-rose-600',
    Icon: AlertCircle,
    role: 'alert',
  },
  warning: {
    container: 'bg-amber-50 border-amber-300 text-amber-900',
    iconClass: 'text-amber-600',
    Icon: AlertTriangle,
    role: 'status',
  },
  info: {
    container: 'bg-primary-subtle border-official-border text-text-secondary',
    iconClass: 'text-primary',
    Icon: Info,
    role: 'status',
  },
};

export default function AuthErrorAlert({
  message,
  variant = 'error',
  icon,
  actionLabel,
  onAction,
  actionLoading = false,
  children,
  className = '',
}) {
  if (!message && !children) return null;

  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.error;
  const DefaultIcon = style.Icon;

  return (
    <div
      role={style.role}
      className={`p-3 rounded-xl border text-xs font-medium space-y-2 ${style.container} ${className}`.trim()}
    >
      {message && (
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <span className={`shrink-0 mt-0.5 ${style.iconClass}`} aria-hidden>
              {icon || <DefaultIcon size={15} />}
            </span>
            <span className="leading-relaxed">{message}</span>
          </div>
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              disabled={actionLoading}
              className="shrink-0 inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:opacity-80 cursor-pointer disabled:opacity-50"
            >
              {actionLoading && <RotateCw size={12} className="animate-spin" aria-hidden />}
              <span>{actionLabel}</span>
            </button>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
