import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { orderStatuses, type Order } from "@/services/orders/orders.service";
import { api } from "@/api/client";
import { card, shimmer } from "@/components/ui/ui.styles";
import { rial } from "@/utils/formatPrice";

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>();
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ data: Order[] }>("/app/orders").then((value) => setOrders(value.data || [])).catch(reason => setError((reason as Error).message));
  }, []);
  return (
    <section className={`${card} mx-auto max-w-3xl`}>
      <h1 className="mb-5 text-2xl font-black">سفارش‌های من</h1>
      {error ? <p role="alert" className="py-6 text-sm text-rose-600">{error}</p> : orders === undefined ? (
        <div className={`${shimmer} h-32 w-full`} />
      ) : orders.length ? (
        orders.map((order) => (
          <article
            key={order.id}
            className="mb-3 rounded-2xl border border-[#E8DCCB] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong>{order.order_number}</strong>
                <small className="mt-1 block text-[#796957]">
                  {new Date(order.created_at).toLocaleString("fa-IR")}
                </small>
              </div>
              <span className="rounded-full bg-[#F7F0E5] px-3 py-1 text-xs font-bold text-[#8A641B]">
                {orderStatuses[order.status] || order.status}
              </span>
            </div>
            <div className="mt-3 flex justify-between text-sm">
              <span>{order.items?.length || 0} قلم</span>
              <strong>{rial(order.total)}</strong>
            </div>
            <Link to={`/orders/${order.id}`} className="mt-4 flex min-h-11 items-center justify-center rounded-xl border border-[#D8C8B4] text-sm font-bold text-[#8A641B]">مشاهده جزئیات سفارش</Link>
          </article>
        ))
      ) : (
        <p className="py-10 text-center text-[#796957]">
          هنوز سفارشی ثبت نشده است.
        </p>
      )}
    </section>
  );
}
