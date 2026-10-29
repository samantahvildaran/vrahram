import { api } from "@/api/client";

export type OrderItem = {
  id: number; product_name: string; product_sku: string;
  quantity: number; unit_price: number; line_total: number;
};
export type Order = {
  id: number; order_number: string; status: string; payment_status: string;
  created_at: string; paid_at: string | null; subtotal: number; total: number;
  recipient_name: string; recipient_mobile: string;
  shipping_province: string; shipping_city: string; shipping_address: string;
  shipping_plaque: string; shipping_unit: string | null; shipping_postal_code: string;
  notes: string | null; items: OrderItem[];
  payments?: { id: number; status: string; amount: number; created_at: string; sale_reference_id: string | null }[];
};
export const orderStatuses: Record<string, string> = {
  pending: "در انتظار پرداخت", processing: "در حال پردازش", shipped: "ارسال‌شده",
  completed: "تکمیل‌شده", cancelled: "لغوشده",
};
export const paymentStatuses: Record<string, string> = {
  paid: "پرداخت‌شده", unpaid: "پرداخت‌نشده", failed: "ناموفق", refunded: "مستردشده",
  initiated: "آغاز پرداخت", redirect: "انتقال به درگاه", redirected: "انتقال به درگاه",
  verification_failed: "تأییدنشده",
};
export const canPayOrder = (order: Order) => order.status === "pending" && ["unpaid", "failed"].includes(order.payment_status);

export async function payOrder(id: number): Promise<"paid" | "redirect"> {
  const payment = await api<{ status: string; gateway_url?: string; ref_id?: string }>(`/app/orders/${id}/pay`, { method: "POST", body: "{}" });
  if (payment.status === "paid") return "paid";
  if (payment.status !== "redirect" || !payment.gateway_url || !payment.ref_id) {
    throw new Error("پاسخ درگاه معتبر نیست. دوباره تلاش کنید.");
  }
  const form = document.createElement("form");
  form.method = "POST";
  form.action = payment.gateway_url;
  const ref = document.createElement("input");
  ref.type = "hidden";
  ref.name = "RefId";
  ref.value = payment.ref_id;
  form.appendChild(ref);
  document.body.appendChild(form);
  form.submit();
  form.remove();
  return "redirect";
}
