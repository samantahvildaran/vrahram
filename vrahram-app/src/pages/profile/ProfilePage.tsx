import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Package, UserRound, Headphones, ScanLine, ChevronLeft, LogOut, Smartphone } from "lucide-react";
import { api, TOKEN } from "@/api/client";
import { useToast } from "@/components/ui/toast/ToastProvider";

const shortcuts = [
  { to: "/orders", title: "سفارش‌های من", description: "جزئیات خرید و پیگیری سفارش", icon: Package },
  { to: "/history", title: "تاریخچه استعلام", description: "مرور استعلام اصالت محصولات", icon: ScanLine },
  { to: "/support", title: "پشتیبانی آنلاین", description: "ارسال درخواست و دریافت پاسخ", icon: Headphones },
  { to: "/notifications", title: "اعلان‌ها", description: "پیام‌ها و اطلاع‌رسانی‌های شما", icon: Bell },
];

export function ProfilePage() {
  const [profile, setProfile] = useState<{ name: string; mobile: string }>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const toast = useToast();
  useEffect(() => {
    let active = true;
    api<{ name: string; mobile: string }>("/app/profile")
      .then(value => { if (active) setProfile(value); })
      .catch(reason => { if (active) setError((reason as Error).message); });
    return () => { active = false; };
  }, []);
  const logout = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await api("/app/logout", { method: "POST" });
    } catch {
      // Local sign-out remains available when the server cannot be reached.
    } finally {
      localStorage.removeItem(TOKEN);
      toast.success("با موفقیت خارج شدید.");
      nav("/");
    }
  };
  return (
    <section className="mx-auto max-w-3xl overflow-hidden rounded-[24px] border border-[#E8DCCB] bg-white shadow-[0_16px_48px_rgba(74,34,14,.04)] sm:rounded-[28px]">
      <header className="relative border-b border-[#EDE4D6] bg-gradient-to-l from-[#F7EFDE] via-[#FCF9F3] to-white px-5 py-7 sm:px-8 sm:py-9">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-[#D9B541]/25 bg-white text-[#9A7328] shadow-sm sm:h-20 sm:w-20 sm:rounded-3xl"><UserRound size={32} strokeWidth={1.5} /></div>
          <div className="min-w-0">
            <p className="mb-2 text-[11px] font-medium text-[#9A7328]">حساب کاربری ورهرام</p>
            <h1 className="break-words text-xl font-black text-[#35170A] sm:text-2xl">{profile?.name || "حساب من"}</h1>
            {profile ? <p className="mt-2 flex items-center gap-1.5 text-sm text-[#796957]"><Smartphone size={14} /><bdi>{profile.mobile}</bdi></p> : <p className="mt-2 text-xs text-[#796957]" role={error ? "alert" : "status"}>{error || "در حال دریافت مشخصات…"}</p>}
          </div>
        </div>
      </header>
      <div className="p-4 sm:p-7">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-bold text-[#4A3829]">دسترسی سریع</h2><span className="text-[10px] text-[#9B8B7A]">همه‌چیز در یک نگاه</span></div>
        <nav aria-label="خدمات حساب کاربری" className="grid gap-3 sm:grid-cols-2">
          {shortcuts.map(({ to, title, description, icon: Icon }) => (
            <Link key={to} to={to} className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[#EDE5DA] bg-white p-4 transition hover:border-[#CDB47D] hover:bg-[#FFFCF6] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D9B541]/25">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#F8F2E7] text-[#956F25] transition group-hover:bg-[#F0E3C9]"><Icon size={23} strokeWidth={1.6} /></span>
              <span className="min-w-0 flex-1"><strong className="block text-sm font-bold text-[#4A220E]">{title}</strong><span className="mt-1.5 block text-[11px] leading-5 text-[#8B7968]">{description}</span></span>
              <ChevronLeft size={16} className="shrink-0 text-[#B8A58B] transition group-hover:-translate-x-0.5 group-hover:text-[#8A641B]" />
            </Link>
          ))}
        </nav>
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#F0E9DE] pt-4">
          <span className="text-[11px] text-[#9B8B7A]">حساب شخصی شما</span>
          <button type="button" disabled={busy} onClick={logout} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-xs font-bold text-[#986251] transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:opacity-50"><LogOut size={17} />{busy ? "در حال خروج…" : "خروج از حساب"}</button>
        </div>
      </div>
    </section>
  );
}
