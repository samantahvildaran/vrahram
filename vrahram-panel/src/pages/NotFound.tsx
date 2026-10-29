import { Link } from "react-router-dom";
import { getUser } from "@/api/auth.api";

export default function NotFound() {
  const user = getUser();
  const dashboard = user?.roles?.includes("agency") && !user.is_super_admin ? "/agency/dashboard" : "/admin/dashboard";
  return (
    <main className="flex h-dvh items-center justify-center bg-gray-50 p-4 text-center dark:bg-[#0a0a0a]">
      <div className="flex flex-col gap-4">
        <div className="mb-2 flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            صفحه پیدا نشد
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            لینک ممکن است جابه‌جا شده باشد.
          </p>
        </div>

        <Link
          to={dashboard}
          className="relative overflow-hidden rounded-2xl border border-[#D9B541]/40 bg-[#4A220E] px-6 py-3 font-medium text-white shadow-lg shadow-[#4A220E]/20 transition-all hover:scale-105 hover:border-[#D9B541] hover:bg-[#633116] hover:shadow-xl"
        >
          <span className="relative z-10">بازگشت به داشبورد</span>
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </Link>
      </div>
    </main>
  );
}
