import { Link } from "react-router-dom";
import { BadgeCheck, CircleX, ChevronLeft, Package, ArrowRight } from "lucide-react";
import { btn } from "@/components/ui/ui.styles";

export function PaymentResultPage() {
  const params = new URLSearchParams(window.location.search);
  const paid = params.get("status") === "paid";
  const order = params.get("order");
  return (
    <section className="checkout-panel mx-auto my-6 max-w-xl !px-5 !py-10 text-center sm:!p-12">
      <div className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${paid ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
        {paid ? <BadgeCheck size={42} strokeWidth={1.5} /> : <CircleX size={42} strokeWidth={1.5} />}
      </div>
      <p className="checkout-eyebrow mt-6">{paid ? "از همراهی شما سپاسگزاریم" : "پرداخت تکمیل نشد"}</p>
      <h1 className="mt-3 text-xl font-black sm:text-2xl">{paid ? "پرداخت با موفقیت انجام شد" : "پرداخت ناموفق بود"}</h1>
      <p className="mt-4 text-sm leading-8 text-[#796957]">
        {paid ? "وضعیت سفارش و جزئیات خرید را در بخش سفارش‌های من دنبال کنید." : "پرداخت این سفارش تأیید نشده است. برای بررسی وضعیت و ادامه پرداخت به سفارش‌های من بروید."}
      </p>
      {order && <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E9E3DA] bg-[#FAF8F4] p-4 text-sm"><span>شماره سفارش</span><bdi className="break-all font-bold">{order}</bdi></div>}
      <div className="mt-8 flex flex-col gap-3">
        <Link to={order ? `/orders/${encodeURIComponent(order)}` : "/orders"} className={btn}><Package size={18} />{order ? "مشاهده جزئیات سفارش" : "مشاهده سفارش‌های من"}<ChevronLeft size={17} /></Link>
        <Link to={paid ? "/products" : "/cart"} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#E9E3DA] text-sm font-bold"><ArrowRight size={17} />{paid ? "ادامه خرید" : "بازگشت به سبد خرید"}</Link>
      </div>
    </section>
  );
}
