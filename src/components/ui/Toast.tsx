import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';

export type ToastMessage = {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
  className?: string;
};

interface ToastContextType {
  toast: (msg: Omit<ToastMessage, 'id'>) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((msg: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [{ id, ...msg }, ...prev].slice(0, 5));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-50 space-y-3 w-[320px]">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              'particle-burst rounded-md border border-border bg-card p-4 shadow-lg transition-all',
              t.variant === 'destructive' && 'border-destructive text-destructive-foreground',
              t.variant === 'success' && 'border-green-500',
              t.className
            )}
          >
            <div className="font-semibold">{t.title}</div>
            {t.description && (
              <div className="text-sm text-muted-foreground mt-1">{t.description}</div>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}