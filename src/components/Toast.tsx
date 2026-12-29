import { useEffect } from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: string;
  text: string;
  type: ToastType;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 3200);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const styles = {
    success: 'bg-navy-900 text-white border-navy-800',
    info: 'bg-white text-slate-900 border-slate-200',
    error: 'bg-red-600 text-white border-red-700',
  };

  const Icon =
    toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? AlertCircle : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 animate-slide-in-right no-print"
    >
      <div
        className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium shadow-elevated ${styles[toast.type]}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{toast.text}</span>
        <button
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-1 rounded p-0.5 opacity-70 transition hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
