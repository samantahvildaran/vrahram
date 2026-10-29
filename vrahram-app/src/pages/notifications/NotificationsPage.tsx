import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { api } from "@/api/client";
import { card } from "@/components/ui/ui.styles";

export function NotificationsPage() {
  const [x, setX] = useState<any[]>([]);
  const load = () =>
    api<any>("/app/notifications").then((v) => setX(v.data || []));
  useEffect(() => {
    void load();
  }, []);
  const read = async (n: any) => {
    if (n.read_at) return;
    await api(`/app/notifications/${n.id}/read`, { method: "PATCH" });
    setX((items) =>
      items.map((item) =>
        item.id === n.id
          ? { ...item, read_at: new Date().toISOString() }
          : item,
      ),
    );
  };
  return (
    <section className={`${card} mx-auto max-w-3xl`}>
      <div className="mb-5 flex items-center gap-3">
        <Bell className="text-[#8A641B]" />
        <h1 className="text-2xl font-black">اعلان‌های ورهرام</h1>
      </div>
      {x.length ? (
        x.map((n) => (
          <button
            type="button"
            onClick={() => read(n)}
            className={`mb-3 block w-full rounded-2xl border p-4 text-right transition ${n.read_at ? "border-[#E8DCCB] bg-white" : "border-[#D9B541] bg-[#FFF8E8] hover:border-[#B18C2F]"}`}
            key={n.id}
          >
            <span className="font-bold">{n.title}</span>
            <span className="mt-2 block text-sm leading-7 text-[#796957]">
              {n.body}
            </span>
            <small className="mt-2 block">
              {new Date(n.created_at).toLocaleString("fa-IR")}
            </small>
            {!n.read_at && (
              <small className="mt-2 block font-bold text-[#8A641B]">
                برای خواندن لمس کنید
              </small>
            )}
          </button>
        ))
      ) : (
        <p className="text-[#796957]">اعلان جدیدی ندارید.</p>
      )}
    </section>
  );
}
