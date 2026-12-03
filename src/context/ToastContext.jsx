import React, { createContext, useCallback, useContext, useState } from 'react';
import { Check, AlertCircle, Bookmark, Heart, X } from 'lucide-react';

const ToastContext = createContext({
  showToast: () => {},
});

const ICON_MAP = {
  success: Check,
  save: Bookmark,
  like: Heart,
  error: AlertCircle,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, variant = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Notebook Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
        >
          {toasts.map((toast) => {
            const Icon = ICON_MAP[toast.variant] || Check;
            const isError = toast.variant === 'error';
            return (
              <div
                key={toast.id}
                className={`pointer-events-auto flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border shadow-[0_4px_14px_rgba(24,24,27,0.1)] text-xs font-medium transition-all ${
                  isError
                    ? 'bg-rose-50 dark:bg-rose-950/95 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`p-1 rounded-md shrink-0 ${
                      isError
                        ? 'bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300'
                        : 'bg-orange-50 dark:bg-orange-950/70 text-orange-700 dark:text-orange-400'
                    }`}
                  >
                    <Icon size={13} aria-hidden="true" />
                  </span>
                  <span className="truncate">{toast.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Tutup notifikasi"
                  className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer shrink-0"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
