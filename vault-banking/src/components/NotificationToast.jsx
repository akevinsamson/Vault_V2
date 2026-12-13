import React from 'react';
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import useToast from '../hooks/useToast';

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    border: 'border-emerald-500/40',
    iconColor: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/15',
  },
  error: {
    icon: AlertCircle,
    border: 'border-rose-500/40',
    iconColor: 'text-rose-400',
    badgeBg: 'bg-rose-500/15',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-500/40',
    iconColor: 'text-amber-400',
    badgeBg: 'bg-amber-500/15',
  },
  info: {
    icon: Info,
    border: 'border-sky-500/40',
    iconColor: 'text-sky-400',
    badgeBg: 'bg-sky-500/15',
  },
};

export default function NotificationToast() {
  const { toasts, dismissToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div
      className="fixed top-4 right-4 z-[60] flex flex-col gap-2.5 w-[calc(100%-2rem)] sm:w-96 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-[#151F32] border ${style.border} shadow-elevated transition-all duration-200`}
            role="alert"
          >
            <div className={`h-8 w-8 rounded-lg ${style.badgeBg} flex items-center justify-center shrink-0`}>
              <Icon className={`h-4 w-4 ${style.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              {toast.title && (
                <p className="text-sm font-semibold text-white leading-snug">
                  {toast.title}
                </p>
              )}
              {toast.message && (
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
