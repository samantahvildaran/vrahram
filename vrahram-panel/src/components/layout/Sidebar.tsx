// src/components/layout/Sidebar.tsx

import { useEffect, useMemo, useState } from "react";
import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { getUser, isAgencyContext } from "@/api/auth.api";

import {
  AlertTriangle,
  BarChart3,
  Building2,
  CreditCard,
  CheckCircle,
  Clock,
  FileText,
  Headphones,
  Home,
  ImagePlus,
  Layers,
  List,
  Lock,
  Package,
  Plus,
  Printer,
  QrCode,
  Settings,
  ShieldCheck,
  Tags,
  UserCog,
  Users,
  X,
} from "lucide-react";

/**
 * لوگوی اصلی ورهرام در این مسیر قرار دارد:
 * public/icon/vrahram-logo.jpg
 */
const VrahramLogo = "/icon/vrahram-logo.jpg";

const BRAND_GOLD = "#D9B541";
const BRAND_DARK = "#4A220E";

type NavIcon = ComponentType<LucideProps>;

type NavItem = {
  label: string;
  href: string;
  icon?: NavIcon;
  permKey?: string;
};

type Category = {
  id: string;
  label: string;
  icon: NavIcon;
  permKey?: string;
  items: NavItem[];
};

const allCategories: Category[] = [
  {
    id: "main",
    label: "اصلی",
    icon: Home,
    permKey: "dashboard",
    items: [
      {
        label: "داشبورد",
        href: "/",
        icon: Home,
        permKey: "dashboard",
      },
      {
        label: "اسلایدهای صفحه اصلی",
        href: "/content/homepage",
        icon: ImagePlus,
        permKey: "settings.general",
      },
      {
        label: "درباره ما",
        href: "/content/about",
        icon: FileText,
        permKey: "settings.general",
      },
      {
        label: "تماس با ما",
        href: "/content/contact",
        icon: FileText,
        permKey: "settings.general",
      },
    ],
  },

  { id: "orders", label: "سفارش‌ها", icon: Package, permKey: "orders", items: [{ label: "مدیریت سفارش‌ها", href: "/orders", icon: Package, permKey: "orders.view" }] },
  {
    id: "products",
    label: "محصولات",
    icon: Package,
    permKey: "products",
    items: [
      {
        label: "لیست محصولات",
        href: "/products/list",
        icon: List,
        permKey: "products.view",
      },
      {
        label: "افزودن محصول",
        href: "/products/new",
        icon: Plus,
        permKey: "products.create",
      },
      {
        label: "دسته‌بندی‌ها",
        href: "/products/categories/list",
        icon: Tags,
        permKey: "products.categories",
      },
      {
        label: "افزودن دسته‌بندی",
        href: "/products/categories/new",
        icon: Plus,
        permKey: "products.categories",
      },
      {
        label: "ویژگی‌های محصولات",
        href: "/products/features/list",
        icon: Tags,
        permKey: "products.categories",
      },
      {
        label: "افزودن ویژگی",
        href: "/products/features/new",
        icon: Plus,
        permKey: "products.categories",
      },
      {
        label: "کارگاه‌ها",
        href: "/products/workshops/list",
        icon: Building2,
        permKey: "products.categories",
      },
      {
        label: "افزودن کارگاه",
        href: "/products/workshops/new",
        icon: Plus,
        permKey: "products.categories",
      },
    ],
  },

  {
    id: "production",
    label: "تولید و سریال",
    icon: QrCode,
    permKey: "production",
    items: [
      {
        label: "سری‌های تولید",
        href: "/production/batches",
        icon: Layers,
        permKey: "batches.view",
      },
      {
        label: "سریال‌ها",
        href: "/production/serials",
        icon: List,
        permKey: "serials.view",
      },
      {
        label: "تولید سریال و QR",
        href: "/production/generate",
        icon: QrCode,
        permKey: "serials.generate",
      },
      {
        label: "خروجی چاپ",
        href: "/production/print",
        icon: Printer,
        permKey: "serials.print",
      },
    ],
  },

  {
    id: "verifications",
    label: "استعلام‌ها",
    icon: ShieldCheck,
    permKey: "verifications",
    items: [
      {
        label: "همه استعلام‌ها",
        href: "/verifications",
        icon: ShieldCheck,
        permKey: "verifications.view",
      },
      {
        label: "موارد مشکوک",
        href: "/verifications/suspicious",
        icon: AlertTriangle,
        permKey: "verifications.suspicious",
      },
    ],
  },

  {
    id: "agencies",
    label: "نمایندگی‌ها",
    icon: Building2,
    permKey: "agencies",
    items: [
      {
        label: "لیست نمایندگی‌ها",
        href: "/agencies",
        icon: List,
        permKey: "agencies.view",
      },
      {
        label: "افزودن نمایندگی",
        href: "/agencies/new",
        icon: Plus,
        permKey: "agencies.create",
      },
      {
        label: "کاربران نمایندگی",
        href: "/agencies/users",
        icon: Users,
        permKey: "agencies.users",
      },
    ],
  },

  {
    id: "customers",
    label: "مشتریان",
    icon: Users,
    permKey: "customers",
    items: [
      {
        label: "لیست مشتریان",
        href: "/customers",
        icon: Users,
        permKey: "customers.view",
      },
    ],
  },

  {
    id: "support",
    label: "پشتیبانی",
    icon: Headphones,
    permKey: "support",
    items: [
      {
        label: "درخواست‌های پشتیبانی",
        href: "/support/requests",
        icon: Headphones,
        permKey: "support.view",
      },
      {
        label: "در حال پیگیری",
        href: "/support/in-progress",
        icon: Clock,
        permKey: "support.in_progress",
      },
      {
        label: "بسته‌شده",
        href: "/support/closed",
        icon: CheckCircle,
        permKey: "support.closed",
      },
    ],
  },

  {
    id: "reports",
    label: "گزارش‌ها",
    icon: BarChart3,
    permKey: "reports",
    items: [
      {
        label: "گزارش تولید",
        href: "/reports/production",
        icon: BarChart3,
        permKey: "reports.production",
      },
      {
        label: "گزارش استعلام",
        href: "/reports/verifications",
        icon: ShieldCheck,
        permKey: "reports.verifications",
      },
      {
        label: "گزارش نمایندگی‌ها",
        href: "/reports/agencies",
        icon: Building2,
        permKey: "reports.agencies",
      },
    ],
  },

  {
    id: "access",
    label: "مدیریت دسترسی",
    icon: UserCog,
    permKey: "access",
    items: [
      {
        label: "کاربران پنل",
        href: "/access/users",
        icon: Users,
        permKey: "access.users",
      },
      {
        label: "نقش‌ها",
        href: "/access/roles",
        icon: UserCog,
        permKey: "access.roles",
      },
      {
        label: "سطوح دسترسی",
        href: "/access/permissions",
        icon: Lock,
        permKey: "access.permissions",
      },
    ],
  },

  {
    id: "settings",
    label: "تنظیمات",
    icon: Settings,
    permKey: "settings",
    items: [
      {
        label: "تنظیمات عمومی",
        href: "/settings/general",
        icon: Settings,
        permKey: "settings.general",
      },
      {
        label: "تنظیمات پیامک",
        href: "/settings/sms",
        icon: FileText,
        permKey: "settings.sms",
      },
      {
        label: "تنظیمات امنیت",
        href: "/settings/security",
        icon: Lock,
        permKey: "settings.security",
      },
      {
        label: "درگاه بانک ملت",
        href: "/settings/payment",
        icon: CreditCard,
        permKey: "settings.general",
      },
      {
        label: "لاگ فعالیت‌ها",
        href: "/settings/activity-logs",
        icon: FileText,
        permKey: "settings.activity_logs",
      },
    ],
  },
];

const agencyCategories: Category[] = [
  {
    id: "main",
    label: "اصلی",
    icon: Home,
    items: [{ label: "داشبورد", href: "/dashboard", icon: Home }],
  },
  {
    id: "products",
    label: "محصولات",
    icon: Package,
    items: [{ label: "لیست محصولات", href: "/products/list", icon: List }],
  },
  {
    id: "production",
    label: "تولید و سریال",
    icon: QrCode,
    items: [
      { label: "سری‌های تولید", href: "/production/batches", icon: Layers },
      { label: "سریال‌ها", href: "/production/serials", icon: List },
      { label: "خروجی چاپ", href: "/production/print", icon: Printer },
    ],
  },
  {
    id: "verifications",
    label: "استعلام‌ها",
    icon: ShieldCheck,
    items: [
      { label: "همه استعلام‌ها", href: "/verifications", icon: ShieldCheck },
      {
        label: "موارد مشکوک",
        href: "/verifications/suspicious",
        icon: AlertTriangle,
      },
    ],
  },
  {
    id: "agency",
    label: "نمایندگی من",
    icon: Building2,
    items: [
      { label: "اطلاعات نمایندگی", href: "/profile", icon: Building2 },
      { label: "کاربران نمایندگی", href: "/users", icon: Users },
    ],
  },
  {
    id: "customers",
    label: "مشتریان",
    icon: Users,
    items: [{ label: "لیست مشتریان", href: "/customers", icon: Users }],
  },
  {
    id: "support",
    label: "پشتیبانی",
    icon: Headphones,
    items: [
      { label: "درخواست‌های پشتیبانی", href: "/support", icon: Headphones },
    ],
  },
  {
    id: "reports",
    label: "گزارش‌ها",
    icon: BarChart3,
    items: [{ label: "گزارش نمایندگی", href: "/reports", icon: BarChart3 }],
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { pathname } = useLocation();

  const user = getUser();
  const contextPrefix = isAgencyContext(user) ? "/agency" : "/admin";
  const isSuperAdmin = user?.is_super_admin ?? false;
  const permissions = user?.permissions ?? [];

  // Rail navigation must always remain usable. Authorization is enforced by
  // route/API guards, not by hiding or locking sidebar categories.
  const categories = useMemo(() => {
    const source =
      contextPrefix === "/agency" ? agencyCategories : allCategories;
    return source
      .map((category) => ({
        ...category,
        items: category.items
          .filter(
            (item) =>
              isSuperAdmin ||
              !item.permKey ||
              permissions.includes(item.permKey),
          )
          .map((item) => ({
            ...item,
            href: `${contextPrefix}${item.href === "/" ? "/dashboard" : item.href}`,
          })),
      }))
      .filter((category) => category.items.length > 0);
  }, [contextPrefix, isSuperAdmin, permissions]);

  const findCategoryByPath = () => {
    for (const category of categories) {
      for (const item of category.items) {
        const isMatch =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(`${item.href}/`));

        if (isMatch) {
          return category.id;
        }
      }
    }

    return categories[0]?.id ?? "main";
  };

  const [activeCategory, setActiveCategory] = useState<string>(() =>
    findCategoryByPath(),
  );

  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [tooltipTop, setTooltipTop] = useState(0);

  /**
   * با تغییر Route، دسته فعال را هم Sync می‌کنیم.
   */
  useEffect(() => {
    const categoryId = findCategoryByPath();

    if (categoryId) {
      setActiveCategory(categoryId);
    }
  }, [pathname]);

  /**
   * جلوگیری از Scroll بدنه هنگام باز بودن Sidebar در موبایل
   */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const currentCategory =
    categories.find((category) => category.id === activeCategory) ??
    categories[0];

  const NavLeafItem = ({ href, label, icon: Icon }: NavItem) => {
    const active = pathname === href;

    return (
      <Link
        to={href}
        onClick={onClose}
        className={cn(
          "group flex items-center justify-between rounded-xl px-3 py-2.5 font-medium transition-all duration-200",
          active
            ? "bg-[#D9B541]/15 text-[#4A220E] dark:text-[#E9C95D]"
            : "text-gray-700 hover:bg-black/[0.04] dark:text-gray-300 dark:hover:bg-white/[0.05]",
        )}
      >
        <div className="flex items-center gap-3">
          {Icon && (
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200",
                active
                  ? "bg-[#D9B541] text-[#4A220E] shadow-sm"
                  : "bg-white text-gray-500 shadow-sm dark:bg-[#171717] dark:text-gray-400",
              )}
            >
              <Icon size={18} />
            </span>
          )}

          <span className="text-[13px]">{label}</span>
        </div>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden"
          onClick={onClose}
        />
      )}

      <div
        className={cn(
          "fixed right-0 top-0 z-50 flex h-full transition-transform duration-300 ease-in-out lg:static lg:translate-x-0",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        {/* Category Rail */}
        <div className="flex h-full w-[72px] shrink-0 flex-col items-center border-l border-gray-200 bg-white py-4 dark:border-white/10 dark:bg-[#0f0f0f]">
          {/* Logo */}
          <Link
            to={`${contextPrefix}/dashboard`}
            onClick={onClose}
            className="mb-7 flex h-12 w-12 items-center justify-center"
          >
            <img
              src={VrahramLogo}
              alt="ورهرام"
              className="h-12 w-12 rounded-full border border-[#D9B541]/45 bg-[#FFF9EC] object-contain p-0.5 shadow-sm transition-transform duration-200 hover:scale-105 dark:bg-[#171717]"
            />
          </Link>

          {/* Categories */}
          <div className="flex flex-1 flex-col items-center gap-2 overflow-y-auto">
            {categories.map((category) => {
              const Icon = category.icon;

              const isActive = currentCategory?.id === category.id;

              return (
                <div
                  key={category.id}
                  className="relative"
                  onMouseEnter={(event) => {
                    setHoveredCategory(category.id);
                    const bounds = event.currentTarget.getBoundingClientRect();
                    setTooltipTop(bounds.top + bounds.height / 2);
                  }}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  <button
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    aria-label={category.label}
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-200",
                      isActive
                        ? "text-[#4A220E]"
                        : "text-gray-400 hover:bg-black/[0.04] hover:text-[#4A220E] dark:text-gray-500 dark:hover:bg-white/[0.05] dark:hover:text-[#D9B541]",
                    )}
                    style={
                      isActive
                        ? {
                            backgroundColor: BRAND_GOLD,
                            boxShadow: "0 8px 22px -10px rgba(217,181,65,0.85)",
                          }
                        : undefined
                    }
                  >
                    <Icon size={21} />
                  </button>
                </div>
              );
            })}
          </div>
          {hoveredCategory &&
            (() => {
              const category = categories.find(
                (item) => item.id === hoveredCategory,
              );
              const Icon = category?.icon;
              return category && Icon ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed right-[84px] z-[100] -translate-y-1/2 transition-all duration-150"
                  style={{ top: tooltipTop }}
                >
                  <div className="relative">
                    <span className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 bg-[#4A220E] dark:bg-[#D9B541]" />
                    <div className="relative flex items-center gap-2 whitespace-nowrap rounded-xl border border-[#D9B541]/30 bg-[#4A220E] px-3 py-2 text-white shadow-xl shadow-black/25 dark:bg-[#D9B541] dark:text-[#4A220E]">
                      <Icon size={15} />
                      <span className="text-xs font-bold">
                        {category.label}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null;
            })()}
        </div>

        {/* Sub Menu Panel */}
        <aside className="flex h-full w-64 shrink-0 flex-col border-l border-gray-200 bg-[#FFF9EC]/55 backdrop-blur-xl dark:border-white/10 dark:bg-[#111]/95">
          {/* Category Header */}
          <div className="flex min-h-[72px] items-center justify-between border-b border-gray-200 px-4 dark:border-white/10">
            <div className="flex min-w-0 items-center gap-3">
              {currentCategory && (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D9B541]/15 text-[#4A220E] dark:text-[#D9B541]">
                  <currentCategory.icon size={20} />
                </span>
              )}

              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-[#4A220E] dark:text-white">
                  {currentCategory?.label ?? "منو"}
                </h1>

                <span className="text-[10px] tracking-[0.18em] text-gray-400">
                  ورهرام
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-black/5 lg:hidden dark:hover:bg-white/5"
            >
              <X size={18} />
            </button>
          </div>

          {/* Category Menu */}
          <nav className="flex-1 overflow-y-auto px-3 py-4">
            <div className="space-y-1">
              {currentCategory?.items.map((item) => (
                <NavLeafItem key={item.href} {...item} />
              ))}
            </div>
          </nav>
        </aside>
      </div>
    </>
  );
}
