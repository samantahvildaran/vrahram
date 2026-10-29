import { useState } from "react";
import type { ReactNode } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  X,
} from "lucide-react";

type ModalType = "info" | "success" | "warning" | "error";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  type?: ModalType;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  showButtons?: boolean;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  isLoading?: boolean;
}

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  type = "info",
  confirmText = "تایید",
  cancelText = "انصراف",
  onConfirm,
  onCancel,
  showButtons = true,
  size = "md",
  disabled = false,
  isLoading = false,
}: ModalProps) => {
  const [isAnimating, setIsAnimating] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    if (disabled || isLoading) return;

    setIsAnimating(true);
    setTimeout(() => {
      onClose();
      setIsAnimating(false);
    }, 200);
  };

  const handleConfirm = () => {
    if (disabled || isLoading) return;
    if (onConfirm) onConfirm();
    else handleClose();
  };

  const handleCancel = () => {
    if (disabled || isLoading) return;
    if (onCancel) onCancel();
    handleClose();
  };

  const getIcon = () => {
    if (isLoading) {
      return <Loader2 className="h-8 w-8 animate-spin text-[#B68A20]" />;
    }

    switch (type) {
      case "success":
        return <CheckCircle2 className="h-8 w-8 text-green-500" />;
      case "warning":
        return <AlertTriangle className="h-8 w-8 text-yellow-500" />;
      case "error":
        return <AlertCircle className="h-8 w-8 text-red-500" />;
      default:
        return <Info className="h-8 w-8 text-[#B68A20]" />;
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case "sm":
        return "max-w-md";
      case "lg":
        return "max-w-2xl";
      default:
        return "max-w-lg";
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity duration-200 ${
        isAnimating ? "opacity-0" : "opacity-100"
      }`}
      onClick={handleClose}
    >
      <div
        className={`relative mx-4 w-full ${getSizeClass()} rounded-xl border border-gray-200 bg-white shadow-xl dark:border-[#1e1e1e]/50 dark:bg-[#161616] transition-transform duration-200 ${
          isAnimating ? "scale-95" : "scale-100"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-[#1e1e1e]/50">
          <div className="flex items-center gap-3">
            {getIcon()}
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {title}
            </h2>
          </div>

          {!disabled && !isLoading && (
            <button
              onClick={handleClose}
              className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-[#1e1e1e] dark:hover:text-gray-300"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className="px-6 py-4">{children}</div>

        {showButtons && (
          <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-[#1e1e1e]/50">
            <button
              onClick={handleConfirm}
              disabled={disabled || isLoading}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                disabled || isLoading ? "cursor-not-allowed opacity-50" : ""
              } ${
                type === "success"
                  ? "bg-green-500 text-white hover:bg-green-600"
                  : type === "warning"
                    ? "bg-yellow-500 text-white hover:bg-yellow-600"
                    : type === "error"
                      ? "bg-red-500 text-white hover:bg-red-600"
                      : "bg-[#8A641B] text-white hover:bg-[#6F5016]"
              }`}
            >
              {isLoading && <Loader2 size={16} className="animate-spin" />}
              {confirmText}
            </button>
            <button
              onClick={handleCancel}
              disabled={disabled || isLoading}
              className={`rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:border-[#1e1e1e]/50 dark:bg-[#1e1e1e]/30 dark:text-gray-400 dark:hover:bg-[#1e1e1e] dark:hover:text-gray-200 ${
                disabled || isLoading ? "cursor-not-allowed opacity-50" : ""
              }`}
            >
              {cancelText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
