import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CustomCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
  labelClassName?: string;
}

export function CustomCheckbox({
  checked,
  onChange,
  label,
  disabled = false,
  className,
  labelClassName,
}: CustomCheckboxProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-3 transition-all hover:border-[#B68A20] hover:bg-[#D9B541]/10 dark:border-[#343434] dark:hover:bg-[#D9B541]/10",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="hidden"
      />
      <div
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
          checked
            ? "border-[#B68A20] bg-[#B68A20] text-white"
            : "border-gray-300 bg-white dark:border-gray-600 dark:bg-[#1e1e1e]",
        )}
      >
        {checked && <Check size={14} strokeWidth={3} />}
      </div>
      {label && (
        <span
          className={cn(
            "text-sm text-gray-700 dark:text-gray-300",
            labelClassName,
          )}
        >
          {label}
        </span>
      )}
    </label>
  );
}
