import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { removeToast, type ToastItem, type ToastType } from '../store/slices/toastSlice';

const TOAST_STYLES: Record<
  ToastType,
  { border: string; iconBg: string; iconColor: string; progress: string; icon: string; defaultTitle: string }
> = {
  success: {
    border: 'border-success/35',
    iconBg: 'bg-success/12',
    iconColor: 'text-success',
    progress: 'bg-success',
    icon: 'check_circle',
    defaultTitle: 'Success',
  },
  error: {
    border: 'border-light-error/35',
    iconBg: 'bg-light-error/12',
    iconColor: 'text-light-error',
    progress: 'bg-light-error',
    icon: 'error',
    defaultTitle: 'Action failed',
  },
  warning: {
    border: 'border-warning/35',
    iconBg: 'bg-warning/12',
    iconColor: 'text-warning',
    progress: 'bg-warning',
    icon: 'warning',
    defaultTitle: 'Notice',
  },
  info: {
    border: 'border-light-primary/35',
    iconBg: 'bg-light-primary/12',
    iconColor: 'text-light-primary',
    progress: 'bg-light-primary',
    icon: 'info',
    defaultTitle: 'Update',
  },
};

function ToastCard({ toast }: { toast: ToastItem }) {
  const dispatch = useAppDispatch();
  const style = TOAST_STYLES[toast.type];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dispatch(removeToast(toast.id));
    }, toast.duration);
    return () => window.clearTimeout(timer);
  }, [dispatch, toast.duration, toast.id]);

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`qtx-toast-enter pointer-events-auto relative overflow-hidden w-full max-w-sm rounded-xl bg-light-surface-container-lowest/98 backdrop-blur-md border ${style.border} shadow-xl`}
    >
      <div className="p-3.5 pr-3 flex items-start gap-3">
        <span
          className={`inline-flex h-8 w-8 rounded-lg ${style.iconBg} ${style.iconColor} items-center justify-center shrink-0 mt-0.5`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {style.icon}
          </span>
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-label text-label-md text-light-on-surface leading-snug">
            {toast.title || style.defaultTitle}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5 break-words">
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => dispatch(removeToast(toast.id))}
          className="inline-flex h-7 w-7 rounded-md items-center justify-center text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low cursor-pointer shrink-0 transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </div>
      <div
        className={`h-0.5 w-full ${style.progress} qtx-toast-progress`}
        style={{ animationDuration: `${toast.duration}ms` }}
        aria-hidden="true"
      />
    </div>
  );
}

export function ToastContainer() {
  const toasts = useAppSelector((state) => state.toast.toasts);
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed top-20 right-4 sm:right-6 z-[9990] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
