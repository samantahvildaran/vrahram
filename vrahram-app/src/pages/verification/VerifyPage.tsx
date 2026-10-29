import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ScanLine } from "lucide-react";
import { api } from "@/api/client";
import { btn, card, field } from "@/components/ui/ui.styles";
import { useToast } from "@/components/ui/toast/ToastProvider";

export function VerifyPage({ tokenFromUrl }: { tokenFromUrl?: boolean }) {
  const params = useParams();
  const toast = useToast();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<any>();
  const [busy, setBusy] = useState(false);
  const verify = async (token?: string) => {
    const v = token || value;
    if (!v) return;
    setBusy(true);
    try {
      setResult(
        await api(token || tokenFromUrl ? "/verify/token" : "/verify/serial", {
          method: "POST",
          body: JSON.stringify(
            token || tokenFromUrl ? { token: v } : { serial_number: v },
          ),
        }),
      );
    } catch (e: any) {
      setResult(e.result);
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    if (params.token) verify(params.token);
  }, [params.token]);
  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-7 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#D9B541]/20 text-[#8A641B]">
          <ScanLine size={32} />
        </div>
        <h1 className="mt-5 text-3xl font-black">استعلام اصالت</h1>
        <p className="mt-2 text-[#796957]">
          شماره سریال درج‌شده روی محصول را وارد کنید.
        </p>
      </div>
      {!params.token && (
        <div className={card}>
          <input
            dir="ltr"
            className={field}
            placeholder="VR-XXXXXXXXXXXXXXXX"
            value={value}
            onChange={(e) => setValue(e.target.value.toUpperCase())}
          />
          <button
            disabled={busy}
            className={`${btn} mt-4 w-full`}
            onClick={() => verify()}
          >
            {busy ? "در حال بررسی..." : "بررسی اصالت"}
          </button>
          <Link
            to="/scanner"
            className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-[#D9B541] p-3 text-sm font-bold"
          >
            <ScanLine size={18} />
            اسکن QR با دوربین
          </Link>
        </div>
      )}
      {result && (
        <article
          className={`${card} mt-5 border-2 text-right ${result.is_valid ? "!border-emerald-400" : "!border-rose-300"}`}
        >
          <h2
            className={`text-xl font-black ${result.is_valid ? "text-emerald-600" : "text-rose-600"}`}
          >
            {result.message}
          </h2>
          {result.product && (
            <div className="mt-5 divide-y divide-[#D9B541]/20 overflow-hidden rounded-2xl border border-[#D9B541]/20 text-sm">
              <div className="flex items-center justify-between gap-5 px-4 py-3">
                <b>محصول</b>
                <span className="min-w-0 text-left text-[#665746]">
                  {result.product.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-5 px-4 py-3">
                <b>کد کالا</b>
                <span
                  dir="ltr"
                  className="min-w-0 text-left font-mono text-[#665746]"
                >
                  {result.product.sku}
                </span>
              </div>
              <div className="flex items-center justify-between gap-5 px-4 py-3">
                <b>سریال</b>
                <span
                  dir="ltr"
                  className="min-w-0 break-all text-left font-mono text-[#665746]"
                >
                  {result.product.serial_number}
                </span>
              </div>
            </div>
          )}
          {result.suspicious && (
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
              تعداد استعلام این کد غیرعادی است؛ لطفاً با پشتیبانی تماس بگیرید.
            </p>
          )}
        </article>
      )}
    </section>
  );
}
