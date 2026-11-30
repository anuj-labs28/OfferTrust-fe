import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X, Clock } from 'lucide-react';
import { onRateLimit } from '@/shared/api/client';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

interface ToastContextValue {
  showToast: (type: ToastType, title: string, description?: string) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [rateLimitBanner, setRateLimitBanner] = useState<{
    seconds: number;
    message: string;
  } | null>(null);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, title: string, description?: string) => {
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${performance.now()}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => removeToast(id), 4500);
    },
    [removeToast]
  );

  useEffect(() => {
    onRateLimit((seconds, message) => {
      setRateLimitBanner({ seconds, message });
      showToast('warning', 'Rate Limit Reached (429)', `${message} (Retry after ${seconds}s)`);
    });
  }, [showToast]);

  useEffect(() => {
    if (!rateLimitBanner) return;
    if (rateLimitBanner.seconds <= 0) {
      setRateLimitBanner(null);
      return;
    }
    const timer = setTimeout(() => {
      setRateLimitBanner((prev) => (prev ? { ...prev, seconds: prev.seconds - 1 } : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [rateLimitBanner]);

  const value: ToastContextValue = {
    showToast,
    success: (t, d) => showToast('success', t, d),
    error: (t, d) => showToast('error', t, d),
    warning: (t, d) => showToast('warning', t, d),
    info: (t, d) => showToast('info', t, d),
  };

  return (
    <ToastContext.Provider value={value}>
      {rateLimitBanner && (
        <div
          role="alert"
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] max-w-lg w-[92%] bg-amber-50 border border-amber-300 text-amber-950 rounded-xl shadow-lg px-4 py-3 flex items-center gap-3"
        >
          <Clock className="w-5 h-5 text-amber-600 shrink-0 animate-pulse" />
          <div className="flex-1 text-sm">
            <p className="font-semibold">Rate Limit Active (429 Too Many Requests)</p>
            <p className="text-amber-800 text-xs mt-0.5">
              {rateLimitBanner.message} — Retry available in <strong>{rateLimitBanner.seconds}s</strong>.
            </p>
          </div>
          <button
            onClick={() => setRateLimitBanner(null)}
            className="text-amber-600 hover:text-amber-900 p-1"
            aria-label="Dismiss rate limit alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {children}

      <div
        role="region"
        aria-live="polite"
        aria-label="Toast notifications"
        className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const styles: Record<ToastType, { bg: string; icon: React.ReactNode }> = {
            success: {
              bg: 'bg-white border-emerald-200 text-slate-900',
              icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
            },
            error: {
              bg: 'bg-white border-rose-200 text-slate-900',
              icon: <XCircle className="w-5 h-5 text-rose-600 shrink-0" />,
            },
            warning: {
              bg: 'bg-white border-amber-200 text-slate-900',
              icon: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
            },
            info: {
              bg: 'bg-white border-indigo-200 text-slate-900',
              icon: <Info className="w-5 h-5 text-indigo-600 shrink-0" />,
            },
          };

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg transition-all ${styles[toast.type].bg}`}
            >
              <div className="mt-0.5">{styles[toast.type].icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-slate-600 mt-0.5 break-words">{toast.description}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-700 p-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
