import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface DropdownOption {
  value: string;
  label: string;
  icon?: LucideIcon;
}

interface CustomDropdownProps {
  label?: string;
  placeholder?: string;
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
  searchable?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  disabled?: boolean;
}

export default function CustomDropdown({
  label,
  placeholder = "انتخاب کنید",
  options,
  value,
  onChange,
  required = false,
  className = "",
  searchable = false,
  searchValue = "",
  onSearchChange,
  disabled = false,
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchValue);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((option) => option.value === value);

  const filteredOptions =
    searchable && localSearch
      ? options.filter((option) =>
          option.label.toLowerCase().includes(localSearch.toLowerCase()),
        )
      : options;

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newSearch = e.target.value;
    setLocalSearch(newSearch);
    onSearchChange?.(newSearch);
  };

  useEffect(() => {
    setLocalSearch(searchValue);
  }, [searchValue]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && (
        <label className="mb-1.5 block text-right text-xs font-medium text-gray-700 dark:text-gray-400">
          {label}
          {required && <span className="mr-1 text-red-500">*</span>}
        </label>
      )}

      <button
        type="button"
        onClick={toggleDropdown}
        disabled={disabled}
        className={`flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-right text-sm text-gray-900 outline-none transition-all duration-200 focus:border-[#B68A20] focus:ring-4 focus:ring-[#D9B541]/10 dark:border-[#343434] dark:bg-[#121212] dark:text-white ${
          disabled
            ? "cursor-not-allowed opacity-60 bg-gray-100 dark:bg-[#1a1a1a] border-gray-300 dark:border-gray-700"
            : `hover:border-[#B68A20]/60 ${isOpen ? "border-[#D9B541] ring-4 ring-[#D9B541]/10" : ""}`
        }`}
      >
        {selectedOption ? (
          <div className="flex items-center gap-2">
            {selectedOption.icon && (
            <selectedOption.icon size={16} className="text-[#B18C2F]" />
            )}
            <span>{selectedOption.label}</span>
          </div>
        ) : (
          <span className="text-gray-400 dark:text-gray-600">
            {placeholder}
          </span>
        )}
        <ChevronDown
          className={`h-4 w-4 text-gray-400 transition-transform duration-300 ease-in-out ${
            isOpen ? "rotate-180 text-[#D9B541]" : ""
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-2 w-full rounded-xl border border-[#D9B541]/25 bg-white/95 p-1 shadow-xl shadow-[#8A641B]/15 backdrop-blur-xl animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 dark:border-[#D9B541]/25 dark:bg-[#121212]/95">
          {searchable && (
            <div className="border-b border-gray-100 p-2 dark:border-[#1e1e1e]/50">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={handleSearchChange}
                  placeholder="جستجو..."
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 pr-10 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#B18C2F] focus:ring-1 focus:ring-[#D9B541]/20 dark:border-[#343434] dark:bg-[#171717] dark:text-white dark:placeholder:text-gray-500"
                />
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-gray-200 dark:scrollbar-thumb-[#1e1e1e]">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-right text-sm transition-all duration-200 ${
                    value === option.value
                          ? "bg-[#D9B541]/10 text-[#8A641B] dark:text-[#D9B541] font-medium"
                      : "text-gray-700 hover:bg-gray-50 hover:pl-4 dark:text-gray-300 dark:hover:bg-[#1e1e1e]"
                  }`}
                >
                  {option.icon && (
                    <option.icon
                      size={18}
                      className={`transition-colors ${
                        value === option.value
                          ? "text-[#B68A20]"
                          : "text-gray-400 group-hover:text-gray-600 dark:text-gray-500"
                      }`}
                    />
                  )}
                  <span>{option.label}</span>
                </button>
              ))
            ) : (
              <div className="px-3 py-8 text-center text-xs text-gray-500">
                گزینه‌ای یافت نشد
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
