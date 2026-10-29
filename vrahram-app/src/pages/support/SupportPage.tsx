import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { api } from "@/api/client";
import { btn, card, field } from "@/components/ui/ui.styles";
import { useToast } from "@/components/ui/toast/ToastProvider";

export function SupportPage() {
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>();
  const [reply, setReply] = useState("");
  const [f, setF] = useState({ subject: "", body: "" });
  const statusLabels: Record<string, string> = {
    open: "باز",
    in_progress: "در حال پیگیری",
    closed: "بسته‌شده",
  };
  const load = () =>
    api<any>("/app/support").then((x) => {
      setItems(x.data || []);
      if (selected) {
        const fresh = (x.data || []).find((t: any) => t.id === selected.id);
        if (fresh) setSelected(fresh);
      }
    });
  useEffect(() => {
    void load();
  }, []);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api("/app/support", { method: "POST", body: JSON.stringify(f) });
      toast.success("درخواست پشتیبانی ثبت شد.");
      setF({ subject: "", body: "" });
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };
  const sendReply = async () => {
    if (!selected || !reply.trim()) return;
    try {
      await api(`/app/support/${selected.id}/reply`, {
        method: "POST",
        body: JSON.stringify({ body: reply }),
      });
      toast.success("پاسخ ارسال شد.");
      setReply("");
      await load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-5">
        <form className={`${card} space-y-4`} onSubmit={send}>
          <h1 className="text-2xl font-black">پشتیبانی آنلاین</h1>
          <input
            className={field}
            placeholder="موضوع درخواست"
            value={f.subject}
            onChange={(e) => setF({ ...f, subject: e.target.value })}
          />
          <textarea
            className={`${field} min-h-32`}
            placeholder="شرح درخواست"
            value={f.body}
            onChange={(e) => setF({ ...f, body: e.target.value })}
          />
          <button className={`${btn} w-full`}>
            <Send size={18} />
            ارسال درخواست
          </button>
        </form>
        <section className={card}>
          <h2 className="mb-4 font-bold">درخواست‌های من</h2>
          {items.map((x) => (
            <button
              onClick={() => setSelected(x)}
              className="mb-3 block w-full rounded-2xl bg-[#F7F0E5] p-4 text-right"
              key={x.id}
            >
              <b>{x.subject}</b>
              <p className="mt-2 line-clamp-2 text-sm text-[#796957]">
                {x.body}
              </p>
              <small className="mt-2 block text-[#8A641B]">
                {statusLabels[x.status] ?? "نامشخص"}
              </small>
            </button>
          ))}
        </section>
      </div>
      {selected && (
        <section className={card}>
          <h2 className="text-xl font-black">{selected.subject}</h2>
          <div className="mt-5 space-y-3">
            <div className="rounded-2xl bg-[#F7F0E5] p-4 text-sm leading-7">
              {selected.body}
            </div>
            {selected.messages?.map((m: any) => (
              <div
                key={m.id}
                className={`rounded-2xl p-4 text-sm leading-7 ${m.customer_id ? "mr-6 bg-[#4A220E] text-white" : "ml-6 bg-[#FFF1C8]"}`}
              >
                {m.body}
                <small className="mt-2 block opacity-60">
                  {new Date(m.sent_at).toLocaleString("fa-IR")}
                </small>
              </div>
            ))}
          </div>
          {selected.status !== "closed" && (
            <div className="mt-5">
              <textarea
                className={`${field} min-h-28`}
                placeholder="پاسخ شما..."
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <button className={`${btn} mt-3 w-full`} onClick={sendReply}>
                <Send size={17} />
                ارسال پاسخ
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
