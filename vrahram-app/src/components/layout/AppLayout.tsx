import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  BadgeCheck,
  Home,
  MapPin,
  Menu,
  PackageSearch,
  Phone,
  ScanLine,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import { api } from "@/api/client";

type AppLayoutProps = {
  children: ReactNode;
};

export function AppLayout({ children }: AppLayoutProps) {
  const { pathname } = useLocation();
  const isCheckout = pathname === "/cart" || pathname === "/payment/result";
  const [footerText, setFooterText] = useState(
    "© ورهرام — سامانه هوشمند اصالت‌سنجی محصولات",
  );
  const [footerUrl, setFooterUrl] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    api<any>("/app/content/footer")
      .then((value) => {
        if (typeof value === "string" && value) {
          setFooterText(value);
          return;
        }

        if (value && typeof value === "object") {
          if (value.text) {
            setFooterText(value.text);
          }

          setFooterUrl(value.url || "");
        }
      })
      .catch(() => undefined);
  }, []);

  const nav = [
    ["/", "خانه", Home],
    ["/products", "محصولات", PackageSearch],
    ["/cart", "سبد خرید", ShoppingCart],
    ["/agencies", "نمایندگان", MapPin],
    ["/about", "درباره ما", BadgeCheck],
    ["/contact", "تماس با ما", Phone],
    ["/profile", "حساب من", UserRound],
  ] as const;

  const mobilePrimary = [
    ["/", "خانه", Home],
    ["/products", "محصولات", PackageSearch],
    ["/verify", "استعلام", ScanLine],
    ["/cart", "سبد خرید", ShoppingCart],
    ["/profile", "حساب من", UserRound],
  ] as const;

  const mobileMore = [
    ["/agencies", "نمایندگان", MapPin],
    ["/about", "درباره ما", BadgeCheck],
    ["/contact", "تماس با ما", Phone],
  ] as const;

  return (
    <div
      dir="rtl"
      className="flex min-h-screen flex-col bg-[#FBF7EF] text-[#35170A]"
    >
      <header className="sticky top-0 z-40 border-b border-[#E8DCCB]/80 bg-[#FBF7EF]/90 backdrop-blur-xl">
        <div className="relative mx-auto flex h-[70px] max-w-6xl items-center px-4 sm:h-20">
          <Link
            to="/"
            className="absolute right-4 flex flex-row items-center gap-2.5"
          >
            <img
              src="/vrahram-logo.jpg"
              className="h-11 w-11 rounded-full object-contain shadow md:h-12 md:w-12 md:rounded-2xl"
              alt="لوگوی ورهرام"
            />

            <div className="text-right">
              <strong className="block text-base leading-5 md:text-lg">
                ورهرام
              </strong>
              <small className="block text-[10px] text-[#8A641B] md:text-xs">
                اصالت، قابل اعتماد
              </small>
            </div>
          </Link>

          <nav className="mx-auto hidden items-center gap-1 md:flex">
            {nav.map(([to, label, Icon]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${
                    isActive ? "bg-[#4A220E] text-white" : "hover:bg-[#F1E7D7]"
                  }`
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="باز کردن منو"
            className="absolute left-4 rounded-2xl bg-[#4A220E] p-2.5 text-white shadow-sm md:hidden"
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-28 sm:py-8 md:pb-10">
        {children}
      </main>

      <footer className="mt-auto hidden border-t border-[#E8DCCB] bg-[#35170A] py-10 text-center text-sm text-[#EADDBF] md:block">
        {footerUrl ? (
          <a
            href={footerUrl}
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-[#D9B541]"
          >
            {footerText}
          </a>
        ) : (
          footerText
        )}
      </footer>

      <div
        className={`fixed inset-0 z-[60] transition-all duration-300 md:hidden ${
          menuOpen ? "visible" : "invisible"
        }`}
        role="dialog"
        aria-modal={menuOpen}
        aria-label="منوی اصلی"
      >
        <button
          type="button"
          tabIndex={menuOpen ? 0 : -1}
          aria-label="بستن منو"
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-[#35170A]/45 backdrop-blur-sm transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <aside
          className={`absolute inset-y-0 right-0 flex w-[min(78vw,292px)] flex-col bg-[#FBF7EF] shadow-2xl transition-transform duration-300 ease-out ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#E8DCCB] px-4 py-4">
            <strong className="text-base">منوی ورهرام</strong>

            <button
              type="button"
              tabIndex={menuOpen ? 0 : -1}
              aria-label="بستن منو"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl bg-[#F1E7D7] p-1.5 text-[#4A220E]"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="space-y-1 p-3">
            {mobileMore.map(([to, label, Icon]) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
                    isActive
                      ? "bg-[#4A220E] text-white"
                      : "text-[#5F4937] hover:bg-[#F1E7D7]"
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto border-t border-[#E8DCCB] p-4">
            <Link
              to="/verify"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#D9B541] px-3 py-2.5 text-xs font-bold text-[#35170A]"
            >
              <ScanLine size={17} />
              استعلام اصالت
            </Link>
          </div>
        </aside>
      </div>

      {!isCheckout && <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E3D5C2] bg-white/95 px-2 pb-[max(.3rem,env(safe-area-inset-bottom))] pt-1 shadow-[0_-10px_24px_rgba(53,23,10,.1)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {mobilePrimary.map(([to, label, Icon]) => (
            <NavLink
              end={to === "/"}
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-w-0 flex-col items-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-bold transition ${
                  isActive ? "bg-[#4A220E] text-white" : "text-[#796957]"
                }`
              }
            >
              <Icon size={19} />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>}
    </div>
  );
}
