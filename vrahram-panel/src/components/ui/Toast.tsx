import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

const toastIcons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const toastTitles: Record<ToastType, string> = {
  success: "موفقیت",
  error: "خطا",
  info: "اطلاع",
  warning: "هشدار",
};

const toastThemes: Record<
  ToastType,
  {
    card: string;
    accent: string;
    iconWrap: string;
    title: string;
    bar: string;
  }
> = {
  success: {
    card: "border-gray-200 bg-white dark:border-[#353535] dark:bg-[#232323]",
    accent: "bg-emerald-500",
    iconWrap:
      "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    title: "text-emerald-700 dark:text-emerald-400",
    bar: "bg-emerald-500",
  },
  error: {
    card: "border-gray-200 bg-white dark:border-[#353535] dark:bg-[#232323]",
    accent: "bg-red-500",
    iconWrap: "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400",
    title: "text-red-700 dark:text-red-400",
    bar: "bg-red-500",
  },
  info: {
    card: "border-gray-200 bg-white dark:border-[#353535] dark:bg-[#232323]",
    accent: "bg-[#B68A20]",
    iconWrap:
      "bg-[#D9B541]/15 text-[#8A641B] dark:bg-[#D9B541]/15 dark:text-[#E6C85E]",
    title: "text-[#8A641B] dark:text-[#E6C85E]",
    bar: "bg-[#B68A20]",
  },
  warning: {
    card: "border-gray-200 bg-white dark:border-[#353535] dark:bg-[#232323]",
    accent: "bg-amber-500",
    iconWrap:
      "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    title: "text-amber-700 dark:text-amber-400",
    bar: "bg-amber-500",
  },
};

function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed left-4 right-4 top-4 z-[9999] flex flex-col items-center gap-2 sm:left-auto sm:right-4 sm:items-end">
      <style>{`
        @keyframes toast-slide-in {
          from { opacity: 0; transform: translateX(24px) scale(0.97); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes toast-progress {
          from { width: 100%; }
          to { width: 0%; }
        }
        @media (prefers-reduced-motion: reduce) {
          .toast-card, .toast-progress { animation: none !important; }
        }
      `}</style>

      {toasts.map((toast) => {
        const Icon = toastIcons[toast.type];
        const theme = toastThemes[toast.type];
        const duration = toast.duration ?? 4000;

        return (
          <div
            key={toast.id}
            dir="rtl"
            className={`toast-card relative w-full max-w-md overflow-hidden rounded-xl border p-4 pr-5 shadow-xl shadow-black/10 transition-shadow hover:shadow-2xl dark:shadow-black/40 ${theme.card}`}
            style={{
              animation:
                "toast-slide-in 0.3s cubic-bezier(0.21, 1.02, 0.73, 1) both",
            }}
          >
            <span
              className={`absolute inset-y-0 right-0 w-1 ${theme.accent}`}
            />

            <div className="flex items-start gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${theme.iconWrap}`}
              >
                <Icon size={19} />
              </span>

              <div className="min-w-0 flex-1 pt-0.5">
                <p className={`text-xs font-bold ${theme.title}`}>
                  {toastTitles[toast.type]}
                </p>
                <p className="mt-0.5 break-words text-sm font-medium leading-6 text-gray-800 dark:text-gray-100">
                  {toast.message}
                </p>
              </div>

              <button
                onClick={() => onRemove(toast.id)}
                aria-label="بستن"
                className="shrink-0 rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-white/10 dark:hover:text-gray-200"
              >
                <X size={16} />
              </button>
            </div>

            {duration > 0 && (
              <span
                className={`toast-progress absolute bottom-0 right-0 h-[3px] opacity-60 ${theme.bar}`}
                style={{
                  animation: `toast-progress ${duration}ms linear forwards`,
                }}
              />
            )}
          </div>
        );
      })}
    </div>,
    document.body,
  );
}

let toastListeners: ((toasts: Toast[]) => void)[] = [];
let toastId = 0;
let currentToasts: Toast[] = [];

function notifyListeners() {
  toastListeners.forEach((listener) => listener(currentToasts));
}

export function toast(
  message: string,
  type: ToastType = "info",
  duration: number = 4000,
) {
  const id = `toast-${Date.now()}-${++toastId}`;
  const newToast: Toast = { id, message, type, duration };

  currentToasts = [...currentToasts, newToast];
  notifyListeners();

  if (duration > 0) {
    setTimeout(() => {
      removeToast(id);
    }, duration);
  }

  return id;
}

export function removeToast(id: string) {
  currentToasts = currentToasts.filter((t) => t.id !== id);
  notifyListeners();
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>(currentToasts);

  useEffect(() => {
    const listener = (newToasts: Toast[]) => {
      setToasts([...newToasts]);
    };

    toastListeners.push(listener);

    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener);
    };
  }, []);

  return {
    toasts,
    removeToast,
    toast,
  };
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const { toasts, removeToast } = useToast();

  return (
    <>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

/** فقط ناحیه نمایش Toast — برای mount در ریشه‌ی برنامه کنار سایر providerها */
export function ToastViewport() {
  const { toasts, removeToast } = useToast();
  return <ToastContainer toasts={toasts} onRemove={removeToast} />;
}

export const toastSuccess = (message: string, duration?: number) =>
  toast(message, "success", duration);

export const toastError = (message: string, duration?: number) =>
  toast(message, "error", duration);

export const toastInfo = (message: string, duration?: number) =>
  toast(message, "info", duration);

export const toastWarning = (message: string, duration?: number) =>
  toast(message, "warning", duration);
