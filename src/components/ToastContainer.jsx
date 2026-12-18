import { Link } from 'react-router-dom';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
              ? Info
              : CheckCircle2;
        const iconColor =
          toast.type === 'error'
            ? 'text-[#AC2629]'
            : toast.type === 'info'
              ? 'text-[#1B4289]'
              : 'text-emerald-600';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-fade-slide bg-white border border-gray-200 rounded-xl shadow-lg p-3.5 flex items-start gap-3"
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              {toast.title && (
                <p className="text-[13px] font-semibold text-gray-900 leading-snug">
                  {toast.title}
                </p>
              )}
              {toast.message && (
                <p className="text-[12.5px] text-gray-600 mt-0.5 leading-snug">
                  {toast.message}
                </p>
              )}
              {toast.actionLabel && toast.actionTo && (
                <Link
                  to={toast.actionTo}
                  onClick={() => removeToast(toast.id)}
                  className="inline-block mt-1.5 text-[12px] font-semibold text-[#1B4289] hover:text-[#AC2629] underline underline-offset-2"
                >
                  {toast.actionLabel}
                </Link>
              )}
              {toast.actionLabel && toast.onAction && !toast.actionTo && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction();
                    removeToast(toast.id);
                  }}
                  className="inline-block mt-1.5 text-[12px] font-semibold text-[#1B4289] hover:text-[#AC2629] underline underline-offset-2 cursor-pointer"
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
              className="text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
