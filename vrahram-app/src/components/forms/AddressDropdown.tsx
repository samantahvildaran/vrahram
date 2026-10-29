import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

export type DropdownOption = {
  id: number;
  name: string;
};

type AddressDropdownProps = {
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  onBlur?: () => void;
  value: string;
  options: DropdownOption[];
  placeholder: string;
  disabled?: boolean;
  disabledText?: string;
  onChange: (value: string) => void;
};

export function AddressDropdown({
  id,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  onBlur,
  value,
  options,
  placeholder,
  disabled = false,
  disabledText,
  onChange,
}: AddressDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim();

    if (!normalizedQuery) {
      return options;
    }

    return options.filter((option) => option.name.includes(normalizedQuery));
  }, [options, query]);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);

    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  const choose = (next: string) => {
    onChange(next);
    setQuery("");
    setOpen(false);
  };

  const visibleLabel = disabled
    ? disabledText || placeholder
    : value || placeholder;

  return (
    <div ref={root} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.(); }} className="relative mt-2 font-normal">
      <button
        id={id}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((current) => !current);
          setQuery("");
        }}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border bg-[#FFFCF7] px-4 py-3 text-right text-sm shadow-[0_1px_0_rgba(74,34,14,.03)] outline-none transition duration-200 focus:outline-none focus-visible:outline-none ${
          open
            ? "border-[#B18C2F] ring-4 ring-[#D9B541]/15"
            : "border-[#DDCDB9] hover:border-[#CDB68F]"
        } ${
          disabled
            ? "cursor-not-allowed bg-[#F5F0E9] text-[#A89989]"
            : "text-[#35170A]"
        }`}
      >
        <span
          className={`min-w-0 truncate ${
            value && !disabled ? "text-[#35170A]" : "text-[#A89989]"
          }`}
        >
          {visibleLabel}
        </span>

        <ChevronDown
          size={18}
          className={`shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-[#8A641B]" : "text-[#9B8B7A]"
          }`}
        />
      </button>

      {open && !disabled && (
        <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-2xl border border-[#E2D3BF] bg-[#FFFEFB] p-2 shadow-[0_18px_45px_rgba(53,23,10,.14)]">
          <div className="flex items-center gap-2 rounded-xl border border-[#E7D9C7] bg-[#F8F2E9] px-3 transition focus-within:border-[#B18C2F] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#D9B541]/12">
            <Search size={16} className="shrink-0 text-[#9B8B7A]" />

            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`جست‌وجوی ${placeholder.replace("انتخاب ", "")}`}
              className="w-full border-0 bg-transparent py-3 text-sm text-[#35170A] outline-none placeholder:text-[#A89989] focus:outline-none focus-visible:outline-none"
            />
          </div>

          <ul
            role="listbox"
            className="mt-2 max-h-56 space-y-1 overflow-y-auto overscroll-contain pl-1"
          >
            {filtered.length ? (
              filtered.map((option) => (
                <li key={option.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={option.name === value}
                    onClick={() => choose(option.name)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-right text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-[#D9B541]/40 ${
                      option.name === value
                        ? "bg-[#4A220E] font-bold text-white"
                        : "text-[#4A3829] hover:bg-[#F7F0E5]"
                    }`}
                  >
                    <span>{option.name}</span>
                    {option.name === value && <Check size={16} />}
                  </button>
                </li>
              ))
            ) : (
              <li className="px-3 py-8 text-center text-sm text-[#9B8B7A]">
                نتیجه‌ای پیدا نشد
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
