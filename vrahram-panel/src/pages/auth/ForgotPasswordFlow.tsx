import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react";
import { ArrowRight, KeyRound, Pencil } from "lucide-react";
import { forgotPassword, resetPassword, verifyResetOtp } from "@/api";

type Step = "mobile" | "otp" | "password";
type StoredCooldown = { mobile: string; endsAt: number };
type Timing = {
  retry_after?: number;
  resend_at?: number;
  server_time?: number;
};

const STORAGE_KEY = "vrahram.password-reset-cooldown";
const inputClass =
  "w-full rounded-xl border border-[#B68A20]/25 bg-[#FFFDF8] px-4 py-3 text-sm outline-none transition focus:border-[#B68A20] focus:ring-4 focus:ring-[#D9B541]/15 dark:border-[#3A3A3A] dark:bg-[#0A0A0A] dark:text-white";

function readCooldown(): StoredCooldown | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return value?.mobile && value?.endsAt > Date.now() ? value : null;
  } catch {
    return null;
  }
}

function localEndTime(timing?: Timing): number {
  if (timing?.resend_at && timing?.server_time) {
    return (
      Date.now() + Math.max(0, timing.resend_at - timing.server_time) * 1000
    );
  }
  return Date.now() + Math.max(0, timing?.retry_after || 180) * 1000;
}

export default function ForgotPasswordFlow({
  onClose,
}: {
  onClose: () => void;
}) {
  const restored = useRef(readCooldown()).current;
  const [step, setStep] = useState<Step>(restored ? "otp" : "mobile");
  const [mobile, setMobile] = useState(restored?.mobile || "");
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [endsAt, setEndsAt] = useState(restored?.endsAt || 0);
  const [seconds, setSeconds] = useState(() =>
    Math.max(0, Math.ceil(((restored?.endsAt || 0) - Date.now()) / 1000)),
  );
  const [testCode, setTestCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!endsAt) return;
    const update = () =>
      setSeconds(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  const rememberTiming = (phone: string, timing?: Timing) => {
    const nextEndsAt = localEndTime(timing);
    setEndsAt(nextEndsAt);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ mobile: phone, endsAt: nextEndsAt }),
    );
  };

  const sendCode = async () => {
    if (!/^09\d{9}$/.test(mobile))
      throw new Error("شماره موبایل معتبر وارد کنید.");
    const response = await forgotPassword(mobile);
    if (response.data?.retry_after || response.data?.resend_at) {
      rememberTiming(mobile, response.data);
      setStep("otp");
    }
    if (!response.success) throw new Error(response.message);
    setTestCode(response.data?.test_code || "");
    setMessage(response.message);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      if (step === "mobile") {
        await sendCode();
      } else if (step === "otp") {
        const otp = digits.join("");
        if (otp.length !== 6) throw new Error("کد شش‌رقمی را کامل وارد کنید.");
        const response = await verifyResetOtp(mobile, otp);
        if (!response.success || !response.data?.reset_token)
          throw new Error(response.message);
        setResetToken(response.data.reset_token);
        setStep("password");
      } else {
        if (password.length < 8)
          throw new Error("رمز جدید باید حداقل ۸ کاراکتر باشد.");
        if (password !== confirmation)
          throw new Error("تکرار رمز عبور مطابقت ندارد.");
        const response = await resetPassword(mobile, resetToken, password);
        if (!response.success) throw new Error(response.message);
        localStorage.removeItem(STORAGE_KEY);
        setMessage(response.message);
        window.setTimeout(onClose, 1000);
      }
    } catch (exception) {
      setError(
        exception instanceof Error ? exception.message : "عملیات انجام نشد.",
      );
    } finally {
      setBusy(false);
    }
  };

  const setOtpDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setDigits((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? digit : item)),
    );
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKey = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace" && !digits[index] && index > 0)
      otpRefs.current[index - 1]?.focus();
  };

  const pasteOtp = (event: ClipboardEvent<HTMLDivElement>) => {
    const value = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!value) return;
    event.preventDefault();
    setDigits(Array.from({ length: 6 }, (_, index) => value[index] || ""));
    otpRefs.current[Math.min(value.length, 6) - 1]?.focus();
  };

  const editMobile = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStep("mobile");
    setDigits(Array(6).fill(""));
    setError("");
    setMessage("");
  };

  const resend = async () => {
    if (busy || seconds > 0) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await sendCode();
    } catch (exception) {
      setError(
        exception instanceof Error ? exception.message : "ارسال کد انجام نشد.",
      );
    } finally {
      setBusy(false);
    }
  };

  const formatTime = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <form onSubmit={submit} className="space-y-5">
      <button
        type="button"
        onClick={onClose}
        className="inline-flex items-center gap-1 text-sm text-gray-500"
      >
        <ArrowRight size={17} /> بازگشت به ورود
      </button>
      <div>
        <KeyRound className="text-[#B68A20]" />
        <h1 className="mt-3 text-2xl font-bold">بازیابی رمز عبور</h1>
        <p className="mt-2 text-sm leading-6 text-gray-500">
          {step === "mobile"
            ? "شماره موبایل ثبت‌شده در پنل را وارد کنید."
            : step === "otp"
              ? "کد شش‌رقمی ارسال‌شده را وارد کنید."
              : "رمز عبور جدید را تعیین کنید."}
        </p>
      </div>

      {step === "mobile" && (
        <div>
          <label className="mb-2 block text-sm font-medium">شماره موبایل</label>
          <input
            autoFocus
            dir="ltr"
            inputMode="numeric"
            className={inputClass}
            value={mobile}
            maxLength={11}
            placeholder="09xxxxxxxxx"
            onChange={(event) =>
              setMobile(event.target.value.replace(/\D/g, ""))
            }
          />
        </div>
      )}

      {step === "otp" && (
        <>
          <div className="flex items-center justify-between rounded-xl bg-[#D9B541]/10 px-3 py-2 text-sm">
            <span dir="ltr">{mobile}</span>
            <button
              type="button"
              onClick={editMobile}
              className="inline-flex items-center gap-1 font-bold text-[#8A641B]"
            >
              <Pencil size={14} /> ویرایش
            </button>
          </div>
          <div dir="ltr" onPaste={pasteOtp} className="grid grid-cols-6 gap-2">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  otpRefs.current[index] = element;
                }}
                aria-label={`رقم ${index + 1} کد تأیید`}
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                onChange={(event) => setOtpDigit(index, event.target.value)}
                onKeyDown={(event) => handleOtpKey(index, event)}
                className="aspect-square min-w-0 rounded-xl border border-[#B68A20]/30 bg-[#FFFDF8] text-center text-xl font-bold outline-none focus:border-[#B68A20] focus:ring-4 focus:ring-[#D9B541]/15 dark:border-[#3A3A3A] dark:bg-[#090909]"
              />
            ))}
          </div>
          {testCode && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              حالت تست — کد تأیید: <b dir="ltr">{testCode}</b>
            </p>
          )}
          <div className="text-center text-sm text-gray-500">
            {seconds > 0 ? (
              <>
                ارسال مجدد تا <b dir="ltr">{formatTime}</b>
              </>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => void resend()}
                className="font-bold text-[#8A641B] disabled:opacity-50"
              >
                ارسال مجدد کد
              </button>
            )}
          </div>
        </>
      )}

      {step === "password" && (
        <div className="space-y-3">
          <input
            autoFocus
            dir="ltr"
            type="password"
            autoComplete="new-password"
            className={inputClass}
            value={password}
            placeholder="رمز جدید؛ حداقل ۸ کاراکتر"
            onChange={(event) => setPassword(event.target.value)}
          />
          <input
            dir="ltr"
            type="password"
            autoComplete="new-password"
            className={inputClass}
            value={confirmation}
            placeholder="تکرار رمز جدید"
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </div>
      )}

      {message && (
        <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
          {message}
        </p>
      )}
      {error && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>
      )}
      <button
        disabled={busy}
        className="w-full rounded-xl bg-[#4A220E] py-3.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy
          ? "در حال انجام..."
          : step === "mobile"
            ? "ارسال کد"
            : step === "otp"
              ? "تأیید کد"
              : "ثبت رمز جدید"}
      </button>
    </form>
  );
}
