import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Eye, EyeOff, Moon, Sun } from "lucide-react";
import { getAuthToken, handleLoginSuccess, login } from "@/api";
import { CustomCheckbox } from "@/components/ui/CustomCheckbox";
import { useTheme } from "@/providers";
import ForgotPasswordFlow from "./ForgotPasswordFlow";

const vrahramLogo = "/icon/vrahram-logo.jpg";

export default function LoginPage() {
  const { resolvedTheme, setTheme } = useTheme();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(0);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = window.setInterval(
      () => setLockSeconds((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [lockSeconds > 0]);

  useEffect(() => {
    const token = getAuthToken();
    const userRaw =
      localStorage.getItem("user") || sessionStorage.getItem("user");

    if (token && userRaw) {
      try {
        const user = JSON.parse(userRaw);

        if (
          user.is_super_admin ||
          user.role === "super_admin" ||
          user.role === "admin" ||
          user.role === "support" ||
          user.role === "agency"
        ) {
          window.location.replace(
            user.roles?.includes("agency") && !user.is_super_admin
              ? "/agency/dashboard"
              : "/admin/dashboard",
          );
          return;
        }
      } catch {}
    }

    setCheckingAuth(false);
  }, []);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (lockSeconds > 0) return;

    if (!username.trim()) {
      setError("نام کاربری الزامی است.");
      return;
    }

    if (!password) {
      setError("رمز عبور الزامی است.");
      return;
    }

    setLoading(true);

    try {
      const response = await login(username.trim(), password, rememberMe);

      if (response.success && response.data?.token && response.data?.user) {
        handleLoginSuccess(response.data, rememberMe);
        return;
      }

      const retryAfter = (response.data as { retry_after?: number } | undefined)
        ?.retry_after;
      if (retryAfter) setLockSeconds(retryAfter);

      setError(response.message || "نام کاربری یا رمز عبور اشتباه است.");
    } catch (err) {
      console.error("Login error:", err);
      setError("خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-[#FFF9EC] dark:bg-[#0A0A0A]" dir="rtl">
        <div className="flex min-h-screen items-center justify-center">
          <svg
            className="h-8 w-8 animate-spin text-[#B68A20]"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </div>
      </main>
    );
  }

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#FFF9EC] font-sans text-[#2E1A0D] transition-colors duration-300 dark:bg-[#0A0A0A] dark:text-white"
      dir="rtl"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(217,181,65,0.16),transparent_34%)] dark:bg-[radial-gradient(circle_at_50%_20%,rgba(217,181,65,0.07),transparent_34%)]" />
      <button
        type="button"
        aria-label={
          resolvedTheme === "dark" ? "فعال‌سازی تم روشن" : "فعال‌سازی تم تیره"
        }
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        className="absolute left-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-xl border border-[#B68A20]/35 bg-white/80 text-[#6A3518] shadow-lg shadow-[#4A220E]/10 backdrop-blur transition hover:border-[#B68A20] dark:bg-[#171717]/90 dark:text-[#D9B541]"
      >
        {resolvedTheme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
      </button>
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-[420px] py-8">
          <div className="rounded-2xl border border-[#B68A20]/30 bg-white/90 px-6 py-8 shadow-2xl shadow-[#4A220E]/10 backdrop-blur-xl dark:border-[#D9B541]/25 dark:bg-[#141414]/95 dark:shadow-black/40 sm:px-8">
            <div className="mb-8 flex flex-col items-center gap-3">
              <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-[#D9B541]/50 bg-[#FFF9EC] p-1 shadow-md dark:bg-[#1B1B1B]">
                <img
                  src={vrahramLogo}
                  alt="لوگوی ورهرام"
                  className="h-[120%] w-[120%] max-w-none object-contain"
                />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                سامانه اصالت‌سنجی ورهرام
              </span>
              <span className="rounded-full bg-[#D9B541]/15 px-3 py-1 text-sm font-medium text-[#4A220E] dark:text-[#D9B541]">
                پنل مدیریت و نمایندگی
              </span>
            </div>

            {forgotOpen ? (
              <ForgotPasswordFlow onClose={() => setForgotOpen(false)} />
            ) : (
              <>
                <div className="mb-8 text-center">
                  <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
                    ورود به پنل مدیریت
                  </h1>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-right text-sm font-medium text-gray-700 dark:text-gray-300">
                      نام کاربری
                    </label>
                    <input
                      type="text"
                      autoComplete="username"
                      placeholder="نام کاربری خود را وارد کنید"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        setError("");
                      }}
                      className="w-full rounded-xl border border-[#B68A20]/25 bg-[#FFFDF8] px-4 py-3 text-sm outline-none transition focus:border-[#B68A20] focus:ring-4 focus:ring-[#D9B541]/15 dark:border-[#3A3A3A] dark:bg-[#0A0A0A] dark:text-white"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-right text-sm font-medium text-gray-700 dark:text-gray-300">
                      رمز عبور
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="رمز عبور خود را وارد کنید"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError("");
                        }}
                        className="w-full rounded-xl border border-[#B68A20]/25 bg-[#FFFDF8] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#B68A20] focus:ring-4 focus:ring-[#D9B541]/15 dark:border-[#3A3A3A] dark:bg-[#0A0A0A] dark:text-white"
                        dir="ltr"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <Eye size={20} />
                        ) : (
                          <EyeOff size={20} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <CustomCheckbox
                      checked={rememberMe}
                      onChange={setRememberMe}
                      label="مرا به خاطر بسپار"
                    />
                    <button
                      type="button"
                      onClick={() => setForgotOpen(true)}
                      className="text-sm font-semibold text-[#8A641B] hover:underline"
                    >
                      رمز عبور را فراموش کرده‌اید؟
                    </button>
                  </div>

                  {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || lockSeconds > 0}
                    className="relative w-full overflow-hidden rounded-xl bg-[#4A220E] py-3.5 text-sm font-medium text-white shadow-lg shadow-[#4A220E]/25 transition-all hover:bg-[#633116] hover:shadow-xl active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading
                      ? "در حال ورود..."
                      : lockSeconds > 0
                        ? "ورود مسدود است"
                        : "ورود به پنل مدیریت"}
                  </button>
                </form>
              </>
            )}
          </div>

          <div className="mt-8 space-y-1 text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              طراحی و توسعه:{" "}
              <a
                href="https://www.zagrosrayan.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#8A641B] hover:underline"
              >
                راهکارهای تحت وب زاگرس رایان
              </a>
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              پشتیبانی:{" "}
              <a
                href="tel:09035559801"
                className="text-[#8A641B] hover:underline"
                dir="ltr"
              >
                09035559801
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
