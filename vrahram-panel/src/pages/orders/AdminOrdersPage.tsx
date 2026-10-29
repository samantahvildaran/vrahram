import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Package, ArrowRight } from "lucide-react";
import { vrahramRequest, type Page } from "@/api/vrahram.api";
import CustomDropdown from "@/components/ui/CustomDropdown";
import FormField from "@/components/ui/FormField";
import { getUser } from "@/api/auth.api";

const panel = "rounded-2xl border border-[#D9B541]/25 bg-white p-4 sm:p-6 dark:bg-[#111] dark:text-gray-100";
const button = "inline-flex min-h-11 items-center justify-center rounded-xl bg-[#4A220E] px-4 py-2 text-sm font-bold text-white disabled:opacity-40";
const statuses: Record<string,string> = {pending:"در انتظار پرداخت",processing:"در حال آماده‌سازی",shipped:"ارسال‌شده",completed:"تحویل‌شده",cancelled:"لغوشده"};
const payments: Record<string,string> = {paid:"پرداخت‌شده",unpaid:"پرداخت‌نشده",failed:"ناموفق",refunded:"مستردشده",initiated:"آغاز پرداخت",redirected:"انتقال به درگاه",verification_failed:"تأییدنشده"};
const money = (amount: number) => `${Number(amount).toLocaleString("fa-IR")} ریال`;
type Order = {
 id:number; order_number:string; status:string; payment_status:string; total:number; created_at:string;
 recipient_name:string; recipient_mobile:string; shipping_province:string; shipping_city:string; shipping_address:string;
 shipping_plaque:string; shipping_unit:string; shipping_postal_code:string; notes:string;
 customer?: {name:string;mobile:string};
 items?: {id:number;product_name:string;product_sku:string;quantity:number;unit_price:number;line_total:number}[];
 payments?: {id:number;status:string;amount:number;created_at:string;sale_reference_id:string|null}[];
};

export function AdminOrdersPage() {
 const [params,setParams] = useSearchParams();
 const [statusFilter,setStatusFilter] = useState(params.get("status")||"");
 const [paymentFilter,setPaymentFilter] = useState(params.get("payment_status")||"");
 const [data,setData] = useState<Page<Order>>();
 const [error,setError] = useState("");
 const [loading,setLoading] = useState(true);
 const [reload,setReload] = useState(0);
 const query = params.toString();
 useEffect(() => {
  let active=true;
  vrahramRequest<Page<Order>>(`/orders?${query}`).then(value=>{if(active){setData(value);setError("");}}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
  return ()=>{active=false;};
 },[query,reload]);
 const changePage = (page:number) => {setLoading(true);const next=new URLSearchParams(params);next.set("page",String(page));setParams(next);};
 return <section className={panel}>
  <h1 className="mb-6 flex items-center gap-2 text-xl font-bold"><Package size={23}/>مدیریت سفارش‌ها</h1>
  <form className="mb-5 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]" onSubmit={event=>{event.preventDefault();const values=new FormData(event.currentTarget);setLoading(true);setParams({search:String(values.get("search")||""),status:statusFilter,payment_status:paymentFilter,page:"1"});setReload(value=>value+1);}}>
   <FormField label="جست‌وجوی سفارش" name="search" placeholder="شماره سفارش، نام گیرنده یا موبایل" defaultValue={params.get("search")||""} />
   <CustomDropdown label="وضعیت سفارش" value={statusFilter} onChange={setStatusFilter} options={[{value:"",label:"همه وضعیت‌ها"},...Object.entries(statuses).map(([value,label])=>({value,label}))]} />
   <CustomDropdown label="وضعیت پرداخت" value={paymentFilter} onChange={setPaymentFilter} options={[{value:"",label:"همه پرداخت‌ها"},...["paid","unpaid","failed","refunded"].map(value=>({value,label:payments[value]}))]} />
   <button className={button}>جست‌وجو</button>
  </form>
  {error ? <div role="alert" className="py-5 text-red-600">{error}<button className={`${button} mx-3`} onClick={()=>{setLoading(true);setReload(value=>value+1);}}>تلاش دوباره</button></div> : loading ? <p className="py-10 text-center">در حال دریافت سفارش‌ها…</p> : <>
   <p className="mb-4 text-sm text-gray-500">{data?.total.toLocaleString("fa-IR")} سفارش</p>
   {!data?.data.length ? <p className="py-12 text-center text-gray-500">سفارشی با این مشخصات پیدا نشد.</p> : <div className="space-y-3">{data.data.map(order=><article key={order.id} className="grid items-center gap-4 rounded-xl border border-[#D9B541]/20 p-4 sm:grid-cols-2 xl:grid-cols-5">
    <div><bdi className="font-bold">{order.order_number}</bdi><p className="mt-2 text-xs text-gray-500">{new Date(order.created_at).toLocaleString("fa-IR")}</p></div>
    <div className="text-sm"><p>{order.recipient_name}</p><bdi className="text-xs text-gray-500">{order.recipient_mobile}</bdi></div>
    <div className="text-xs leading-7"><p>{statuses[order.status]||order.status}</p><p className={order.payment_status==="paid"?"text-emerald-600":"text-amber-600"}>{payments[order.payment_status]||order.payment_status}</p></div>
    <strong className="text-sm">{money(order.total)}</strong><Link className={button} to={`/admin/orders/${order.id}`}>جزئیات و مدیریت</Link>
   </article>)}</div>}
   <div className="mt-6 flex items-center justify-center gap-4 text-sm"><button className={button} disabled={!data||data.current_page<=1} onClick={()=>changePage((data?.current_page||1)-1)}>قبلی</button><span>صفحه {data?.current_page.toLocaleString("fa-IR")} از {data?.last_page.toLocaleString("fa-IR")}</span><button className={button} disabled={!data||data.current_page>=data.last_page} onClick={()=>changePage((data?.current_page||1)+1)}>بعدی</button></div>
  </>}
 </section>;
}

export function AdminOrderDetailPage() {
 const {id}=useParams();const [order,setOrder]=useState<Order>();const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [reload,setReload]=useState(0);
 const user=getUser();const canEdit=user?.is_super_admin||user?.permissions?.includes("orders.update");
 useEffect(()=>{let active=true;vrahramRequest<Order>(`/orders/${id}`).then(value=>{if(active){setOrder(value);setError("");}}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[id,reload]);
 const next = order?.status==="pending"&&["unpaid","failed"].includes(order.payment_status)?"cancelled":order?.payment_status==="paid"&&order.status==="processing"?"shipped":order?.payment_status==="paid"&&order.status==="shipped"?"completed":null;
 const update = async()=>{if(!order||!next||busy)return;setBusy(true);setMessage("");try{setOrder(await vrahramRequest<Order>(`/orders/${id}/status`,{method:"PATCH",body:JSON.stringify({status:next,expected_status:order.status})}));setMessage("وضعیت سفارش با موفقیت به‌روز شد.");}catch(e){setMessage((e as Error).message);}finally{setBusy(false);}};
 return <div className="space-y-5"><Link className="inline-flex min-h-11 items-center gap-2 text-sm" to="/admin/orders"><ArrowRight size={18}/>بازگشت به سفارش‌ها</Link>
 {error?<section className={panel}><p role="alert">{error}</p><button className={`${button} mt-3`} onClick={()=>setReload(value=>value+1)}>تلاش دوباره</button></section>:!order?<p>در حال دریافت جزئیات…</p>:<>
 <section className={panel}><h1 className="text-xl font-bold">سفارش <bdi>{order.order_number}</bdi></h1><p className="mt-3 text-sm text-gray-500">{new Date(order.created_at).toLocaleString("fa-IR")}</p><div className="mt-4 flex flex-wrap gap-5 text-sm"><span>وضعیت: {statuses[order.status]||order.status}</span><span>پرداخت: {payments[order.payment_status]||order.payment_status}</span><strong>{money(order.total)}</strong></div>
 {canEdit&&next&&<div className="mt-5 border-t border-[#D9B541]/20 pt-4"><p className="mb-3 text-xs leading-6 text-gray-500">{next==="cancelled"?"با لغو سفارش پرداخت‌نشده، امکان پرداخت آن بسته می‌شود.":next==="shipped"?"پس از تحویل مرسوله به مسئول ارسال، وضعیت را ثبت کنید.":"پس از تأیید تحویل به گیرنده، سفارش را تکمیل کنید."}</p><button disabled={busy} className={button} onClick={update}>{busy?"در حال ثبت…":`ثبت وضعیت «${statuses[next]}»`}</button></div>}{message&&<p role="status" className="mt-4 text-sm">{message}</p>}</section>
 <div className="grid gap-5 lg:grid-cols-2"><section className={panel}><h2 className="mb-4 font-bold">گیرنده و نشانی</h2><div className="space-y-3 text-sm leading-7"><p>{order.recipient_name} · <bdi>{order.recipient_mobile}</bdi></p><p className="break-words">{order.shipping_province}، {order.shipping_city}، {order.shipping_address}، پلاک {order.shipping_plaque}{order.shipping_unit&&`، واحد ${order.shipping_unit}`}</p><p>کد پستی: <bdi>{order.shipping_postal_code}</bdi></p>{order.customer&&<p>حساب خریدار: {order.customer.name} · <bdi>{order.customer.mobile}</bdi></p>}{order.notes&&<p className="break-words">توضیحات: {order.notes}</p>}</div></section>
 <section className={panel}><h2 className="mb-4 font-bold">کالاهای سفارش</h2>{order.items?.map(item=><div key={item.id} className="space-y-2 border-t border-[#D9B541]/20 py-3 text-sm"><strong>{item.product_name}</strong><p className="text-xs text-gray-500">کد: <bdi>{item.product_sku}</bdi></p><div className="flex flex-wrap justify-between gap-2 text-xs"><span>{item.quantity.toLocaleString("fa-IR")} عدد × {money(item.unit_price)}</span><strong>{money(item.line_total)}</strong></div></div>)}</section></div>
 <section className={panel}><h2 className="mb-4 font-bold">تراکنش‌های پرداخت</h2>{!order.payments?.length?<p className="text-sm text-gray-500">تراکنشی ثبت نشده است.</p>:order.payments.map(payment=><article key={payment.id} className="flex flex-wrap justify-between gap-4 border-t border-[#D9B541]/20 py-4 text-sm"><span>{payments[payment.status]||payment.status}</span><span>{money(payment.amount)}</span><span>{new Date(payment.created_at).toLocaleString("fa-IR")}</span><span>پیگیری: <bdi>{payment.sale_reference_id||"—"}</bdi></span></article>)}</section>
 </>}
 </div>;
}
