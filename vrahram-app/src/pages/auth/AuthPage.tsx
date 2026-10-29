import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { api, TOKEN } from "@/api/client";
import { btn, card, field } from "@/components/ui/ui.styles";
import { useToast } from "@/components/ui/toast/ToastProvider";

export function AuthPage() {
  const toast = useToast();
  const nav = useNavigate();
  const [register, setRegister] = useState(false);
  const [f, setF] = useState<any>({});
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const x: any = await api(`/app/${register ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(f),
      });
      localStorage.setItem(TOKEN, x.token);
      toast.success("ورود موفق بود.");
      nav("/profile");
    } catch (e: any) {
      toast.error(e.message);
    }
  };
  return (
    <form className={`${card} mx-auto max-w-md space-y-4`} onSubmit={submit}>
      <LogIn className="text-[#8A641B]" />
      <h1 className="text-2xl font-black">
        {register ? "ساخت حساب ورهرام" : "ورود مشتری"}
      </h1>
      {register && (
        <input
          className={field}
          placeholder="نام و نام خانوادگی"
          onChange={(e) => setF({ ...f, name: e.target.value })}
        />
      )}
      <input
        dir="ltr"
        className={field}
        placeholder="شماره موبایل"
        onChange={(e) => setF({ ...f, mobile: e.target.value })}
      />
      <input
        dir="ltr"
        type="password"
        className={field}
        placeholder="رمز عبور"
        onChange={(e) => setF({ ...f, password: e.target.value })}
      />
      <button className={`${btn} w-full`}>
        {register ? "ثبت‌نام" : "ورود"}
      </button>
      <button
        type="button"
        className="w-full text-sm text-[#8A641B]"
        onClick={() => setRegister(!register)}
      >
        {register ? "حساب دارم" : "ساخت حساب جدید"}
      </button>
    </form>
  );
}
