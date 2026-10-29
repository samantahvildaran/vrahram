import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, CreditCard, MapPin, Package } from "lucide-react";
import { api } from "@/api/client";
import { btn, shimmer } from "@/components/ui/ui.styles";
import { rial } from "@/utils/formatPrice";
import { canPayOrder, orderStatuses, paymentStatuses, payOrder, type Order } from "@/services/orders/orders.service";

export function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order>();
  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const paying = useRef(false);
  useEffect(() => {
    let active = true;
    api<Order>(`/app/orders/${id}`).then(value => { if (active) setOrder(value); })
      .catch(reason => { if (active) setError((reason as Error).message); });
    return () => { active = false; };
  }, [id, attempt]);
  const pay = async () => {
    if (!order || !canPayOrder(order) || paying.current) return;
    paying.current = true;
    setBusy(true);
    setPaymentError("");
    try {
      if (await payOrder(order.id) === "paid") navigate(`/payment/result?status=paid&order=${order.id}`);
    } catch (reason) {
      setPaymentError((reason as Error).message);
      // Refresh status in case the server completed payment before the connection failed.
      setAttempt(value => value + 1);
    } finally {
      paying.current = false;
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/orders" className="checkout-back"><ArrowRight size={18} />بازگشت به سفارش‌های من</Link>
      {error ? <section className="checkout-panel"><p role="alert">{error}</p><button type="button" className={`${btn} mt-4`} onClick={() => { setError(""); setAttempt(value => value + 1); }}>تلاش دوباره</button></section>
      : !order ? <div aria-label="در حال دریافت جزئیات سفارش" className={`${shimmer} h-64`} /> : <>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-xl font-black sm:text-2xl">جزئیات سفارش <bdi className="break-all">{order.order_number}</bdi></h1><p className="mt-3 text-xs text-[#796957]">ثبت‌شده در {new Date(order.created_at).toLocaleString("fa-IR")}</p></div>
          <span className="rounded-xl bg-[#F1E7D7] px-4 py-2 text-xs font-bold">{orderStatuses[order.status] || order.status}</span>
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-5">
            <section className="checkout-panel">
              <h2 className="mb-4 flex items-center gap-2 font-bold"><Package size={20} />کالاهای سفارش</h2>
              {order.items.map(item => <article key={item.id} className="border-t border-[#E9E3DA] py-4">
                <h3 className="break-words text-sm font-bold leading-7">{item.product_name}</h3>
                <p className="mt-1 text-xs text-[#796957]">کد کالا: <bdi>{item.product_sku}</bdi></p>
                <div className="mt-3 flex flex-wrap justify-between gap-3 text-xs leading-6"><span>{item.quantity.toLocaleString("fa-IR")} عدد × {rial(item.unit_price)}</span><strong>{rial(item.line_total)}</strong></div>
              </article>)}
            </section>
            <section className="checkout-panel text-sm leading-8">
              <h2 className="mb-4 flex items-center gap-2 font-bold"><MapPin size={20} />اطلاعات تحویل</h2>
              <p className="font-bold">{order.recipient_name} · <bdi>{order.recipient_mobile}</bdi></p>
              <p className="break-words text-[#796957]">{order.shipping_province}، {order.shipping_city}، {order.shipping_address}{order.shipping_plaque && `، پلاک ${order.shipping_plaque}`}{order.shipping_unit && `، واحد ${order.shipping_unit}`}</p>
              <p>کد پستی: <bdi>{order.shipping_postal_code}</bdi></p>
              {order.notes && <p className="mt-3 break-words border-t pt-3">توضیحات: {order.notes}</p>}
            </section>
            {!!order.payments?.length && <section className="checkout-panel"><h2 className="mb-4 font-bold">سوابق پرداخت</h2>{order.payments.map(payment => <div key={payment.id} className="space-y-2 border-t border-[#E9E3DA] py-4 text-xs leading-6"><div className="flex flex-wrap justify-between gap-2"><span>{paymentStatuses[payment.status] || payment.status}</span><strong>{rial(payment.amount)}</strong></div><p className="text-[#796957]">{new Date(payment.created_at).toLocaleString("fa-IR")}</p>{payment.sale_reference_id && <p>شماره پیگیری: <bdi className="break-all">{payment.sale_reference_id}</bdi></p>}</div>)}</section>}
          </div>
          <aside className="checkout-panel lg:sticky lg:top-24">
            <h2 className="flex items-center gap-2 font-bold"><CreditCard size={20} />وضعیت پرداخت</h2>
            <p className={`mt-4 text-sm font-bold ${order.payment_status === "paid" ? "text-emerald-700" : "text-[#8A641B]"}`}>{paymentStatuses[order.payment_status] || order.payment_status}</p>
            <div className="checkout-total"><span>مبلغ سفارش</span><strong>{rial(order.total)}</strong></div>
            {order.paid_at && <p className="checkout-caption">تاریخ پرداخت: {new Date(order.paid_at).toLocaleString("fa-IR")}</p>}
            {canPayOrder(order) && <><button type="button" disabled={busy} onClick={pay} className={`${btn} mt-6 w-full`}>{busy ? "در حال اتصال به درگاه…" : "پرداخت سفارش"}</button><p className="checkout-caption">پرداخت همین سفارش از طریق بانک ملت انجام می‌شود.</p></>}
            {paymentError && <p role="alert" className="mt-4 text-sm leading-7 text-rose-600">{paymentError}</p>}
          </aside>
        </div>
      </>}
    </div>
  );
}
