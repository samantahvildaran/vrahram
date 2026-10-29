import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BadgeCheck, Phone, ShoppingCart, Trash2, Check, ChevronLeft, ArrowRight, MapPin, CreditCard, Package, Plus, Minus } from "lucide-react";
import { api, ApiError, TOKEN } from "@/api/client";
import { OptimizedImage } from "@/components/common/OptimizedImage";
import { AddressDropdown } from "@/components/forms/AddressDropdown";
import {
  btn,
  field,
  formLabel,
  helperText,
  requiredMark,
} from "@/components/ui/ui.styles";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { readCart, writeCart } from "@/services/cart/cart.service";
import type { CartItem } from "@/types/cart.types";
import { digits } from "@/utils/digits";
import { isValidIranianNationalCode } from "@/utils/nationalCode";
import { rial } from "@/utils/formatPrice";
import provinces from "@/data/ostan.json";
import cities from "@/data/shahr.json";

export function CartPage() {
  const [items, setItems] = useState<CartItem[]>(readCart);
  const [step, setStep] = useState(1);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const otpDialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);
  const [form, setForm] = useState({
    recipient_name: "",
    recipient_mobile: "",
    national_code: "",
    shipping_province: "",
    shipping_city: "",
    shipping_postal_code: "",
    shipping_address: "",
    shipping_plaque: "",
    shipping_unit: "",
    notes: "",
  });
  const editedFields = useRef(new Set<keyof typeof form>());
  const [prefillState, setPrefillState] = useState<"idle" | "loaded" | "failed">("idle");
  useEffect(() => {
    if (!localStorage.getItem(TOKEN)) return;
    let active = true;
    api<Partial<typeof form>>("/app/checkout-defaults")
      .then(defaults => {
        if (!active) return;
        setForm(current => {
          const next = { ...current };
          for (const key of Object.keys(current) as (keyof typeof form)[]) {
            if (key === "notes" || editedFields.current.has(key)) continue;
            if (key === "shipping_city" && editedFields.current.has("shipping_province")) continue;
            if (typeof defaults[key] === "string") next[key] = defaults[key];
          }
          return next;
        });
        setPrefillState("loaded");
      })
      .catch(() => { if (active) setPrefillState("failed"); });
    return () => { active = false; };
  }, []);
  const [otpOpen, setOtpOpen] = useState(false);
  useEffect(() => {
    if (otpOpen) {
      otpDialogRef.current?.showModal();
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = previous; };
    }
  }, [otpOpen]);
  const [otpCode, setOtpCode] = useState("");
  const [existingCustomer, setExistingCustomer] = useState(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const updateItems = (next: CartItem[]) => {
    setItems(next);
    writeCart(next);
  };
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const [serverErrors, setServerErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const setValue = (key: keyof typeof form, value: string) => {
    editedFields.current.add(key);
    setForm((current) => ({ ...current, [key]: value }));
    setServerErrors(current => ({ ...current, [key]: undefined }));
  };
  const showRequestError = (error: unknown) => {
    if (error instanceof ApiError) {
      const next: Partial<Record<keyof typeof form, string>> = {};
      const aliases: Record<string, string> = { name: "recipient_name", mobile: "recipient_mobile" };
      for (const [fieldName, messages] of Object.entries(error.fields)) {
        const key = (aliases[fieldName] || fieldName) as keyof typeof form;
        if (key in form && Array.isArray(messages) && messages[0]) next[key] = messages[0];
      }
      if (Object.keys(next).length) {
        setServerErrors(next);
        setSubmitted(true);
        setOtpOpen(false);
        setStep(2);
        return;
      }
    }
    toast.error((error as Error).message);
  };
  const selectedProvince = provinces.find(
    (province) => province.name === form.shipping_province,
  );
  const provinceCities = selectedProvince
    ? cities.filter((city) => city.ostan === selectedProvince.id)
    : [];
  const [submitted, setSubmitted] = useState(false);
  const [otpError, setOtpError] = useState("");
  const errors: Partial<Record<keyof typeof form, string>> = {};
  if (form.recipient_name.trim().length < 3) errors.recipient_name = "نام و نام خانوادگی گیرنده را کامل و حداقل با ۳ حرف وارد کنید.";
  else if (form.recipient_name.length > 255) errors.recipient_name = "نام گیرنده باید حداکثر ۲۵۵ کاراکتر باشد.";
  if (!/^09\d{9}$/.test(digits(form.recipient_mobile))) errors.recipient_mobile = "شماره همراه باید ۱۱ رقم باشد و با ۰۹ شروع شود؛ مانند ۰۹۱۲۳۴۵۶۷۸۹.";
  if (!isValidIranianNationalCode(form.national_code)) errors.national_code = "کد ملی معتبر ۱۰ رقمی را وارد کنید؛ صفر ابتدای کد را حذف نکنید.";
  if (!selectedProvince) errors.shipping_province = "استان محل تحویل سفارش را از فهرست انتخاب کنید.";
  if (!provinceCities.some(city => city.name === form.shipping_city)) errors.shipping_city = "پس از انتخاب استان، شهر محل تحویل را انتخاب کنید.";
  if (form.shipping_address.trim().length < 10) errors.shipping_address = "نشانی را با نام خیابان، کوچه و ساختمان، حداقل در ۱۰ کاراکتر بنویسید.";
  else if (form.shipping_address.length > 3000) errors.shipping_address = "نشانی باید حداکثر ۳۰۰۰ کاراکتر باشد.";
  if (!form.shipping_plaque.trim()) errors.shipping_plaque = "پلاک ساختمان محل تحویل را وارد کنید.";
  if (!/^\d{10}$/.test(digits(form.shipping_postal_code))) errors.shipping_postal_code = "کد پستی نشانی تحویل را دقیقاً با ۱۰ رقم و بدون فاصله یا خط تیره وارد کنید.";
  if (form.notes.length > 3000) errors.notes = "توضیحات سفارش باید حداکثر ۳۰۰۰ کاراکتر باشد.";
  const addressValid = Object.keys(errors).length === 0;
  const visibleError = (key: keyof typeof form) => serverErrors[key] || (submitted ? errors[key] : undefined);
  const fieldProps = (key: keyof typeof form) => ({
    id: `checkout-${key}`,
    "aria-invalid": Boolean(visibleError(key)),
    "aria-describedby": visibleError(key) ? `checkout-${key}-error` : undefined,
  });
  const fieldError = (key: keyof typeof form) => visibleError(key) ? (
    <span id={`checkout-${key}-error`} className="mt-2 block text-xs font-normal leading-6 text-rose-600" aria-live="polite">{visibleError(key)}</span>
  ) : null;
  const goToReview = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!addressValid || Object.values(serverErrors).some(Boolean)) {
      const first = Object.keys({ ...errors, ...Object.fromEntries(Object.entries(serverErrors).filter(([, value]) => value)) })[0];
      document.getElementById(`checkout-${first}`)?.focus();
      return;
    }
    setSubmitted(false);
    setStep(3);
  };
  const placeOrder = async () => {
    setBusy(true);
    try {
      const payload = {
        ...form,
        recipient_mobile: digits(form.recipient_mobile),
        national_code: digits(form.national_code),
        shipping_postal_code: digits(form.shipping_postal_code),
        items: items.map(({ product_id, quantity }) => ({
          product_id,
          quantity,
        })),
      };
      const order = await api<{ id: number }>("/app/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const payment = await api<{ status: string; gateway_url: string; ref_id: string }>(`/app/orders/${order.id}/pay`, {
        method: "POST",
        body: "{}",
      });
      if (payment.status === "paid") {
        writeCart([]);
        navigate(`/payment/result?status=paid&order=${order.id}`);
        return;
      }
      const gatewayForm = document.createElement("form");
      gatewayForm.method = "POST";
      gatewayForm.action = payment.gateway_url;
      const ref = document.createElement("input");
      ref.type = "hidden";
      ref.name = "RefId";
      ref.value = payment.ref_id;
      gatewayForm.appendChild(ref);
      document.body.appendChild(gatewayForm);
      gatewayForm.submit();
    } catch (error) {
      showRequestError(error);
    } finally {
      setBusy(false);
    }
  };
  const requestOtp = async () => {
    setBusy(true);
    try {
      const result = await api<{ existing_customer: boolean }>("/app/checkout-auth/request", {
        method: "POST",
        body: JSON.stringify({
          name: form.recipient_name.trim(),
          mobile: digits(form.recipient_mobile),
          national_code: digits(form.national_code),
        }),
      });
      setExistingCustomer(Boolean(result.existing_customer));
      setOtpCode("");
      setOtpError("");
      setOtpOpen(true);
      toast.success("برای ادامه، کد موقت نمایش‌داده‌شده را وارد کنید.");
    } catch (error) {
      showRequestError(error);
    } finally {
      setBusy(false);
    }
  };
  const checkout = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!addressValid) {
      toast.error("اطلاعات گیرنده و نشانی را کامل کنید.");
      setStep(2);
      return;
    }
    if (!canContinue) {
      toast.error("تعداد کالاها با موجودی مطابقت ندارد. سبد خرید را اصلاح کنید.");
      setStep(1);
      return;
    }
    if (localStorage.getItem(TOKEN)) {
      await placeOrder();
    } else {
      await requestOtp();
    }
  };
  const verifyOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{4}$/.test(digits(otpCode))) {
      setOtpError("کد تأیید را دقیقاً با چهار رقم وارد کنید.");
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ token: string; created: boolean }>("/app/checkout-auth/verify", {
        method: "POST",
        body: JSON.stringify({
          name: form.recipient_name.trim(),
          mobile: digits(form.recipient_mobile),
          national_code: digits(form.national_code),
          code: digits(otpCode),
        }),
      });
      localStorage.setItem(TOKEN, result.token);
      setOtpOpen(false);
      toast.success(
        result.created
          ? "حساب کاربری شما ساخته شد."
          : "ورود با موفقیت انجام شد.",
      );
      await placeOrder();
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fields).some(key => key !== "code")) {
        showRequestError(error);
      } else {
        setOtpError((error as Error).message);
      }
      setBusy(false);
    }
  };
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const canContinue = items.every(item => item.stock > 0 && item.quantity <= item.stock);
  const steps = [
    { label: "سبد خرید", icon: ShoppingCart },
    { label: "اطلاعات ارسال", icon: MapPin },
    { label: "مرور و پرداخت", icon: CreditCard },
  ];
  const openShipping = (event: React.MouseEvent<HTMLButtonElement>) => {
    // Cancel the click's default action before React mounts the shipping form.
    event.preventDefault();
    setSubmitted(false);
    setServerErrors({});
    setStep(2);
  };
  const action = step === 1 ? "ادامه و ثبت نشانی" : step === 2 ? "مرور سفارش" : "تأیید و پرداخت";
  const summary = (
    <aside className="checkout-summary checkout-panel">
      <h2>خلاصه سفارش</h2>
      <div className="checkout-summary-row"><span>تعداد کالاها</span><span>{count.toLocaleString("fa-IR")} عدد</span></div>
      <div className="checkout-summary-row"><span>مبلغ کالاها</span><strong>{rial(total)}</strong></div>
      <div className="checkout-total"><span>جمع سفارش</span><strong>{rial(total)}</strong></div>
      <div className="checkout-desktop-action">
        <button key={`desktop-action-${step}`} type={step === 1 ? "button" : "submit"} form={step === 2 ? "shipping-form" : step === 3 ? "payment-form" : undefined}
          disabled={busy || !canContinue} className={`${btn} w-full`} onClick={step === 1 ? openShipping : undefined}>
          {busy ? "لطفاً منتظر بمانید…" : action}<ChevronLeft size={18} />
        </button>
      </div>
      <p className="checkout-caption">قیمت و موجودی کالاها هنگام ثبت سفارش بررسی می‌شود.</p>
      {step === 3 && !localStorage.getItem(TOKEN) && <p className="checkout-caption">برای ادامه پرداخت، شماره همراه شما با کد پیامکی تأیید می‌شود.</p>}
      <div aria-label="نشان‌های پرداخت" className="mt-5 grid grid-cols-3 items-center gap-3 border-t border-[#F0ECE5] pt-4">
        {[
          { src: "/mellat-low.png", label: "بانک ملت" },
          { src: "/shetab.jpg", label: "شبکه شتاب" },
          { src: "/enamad.webp", label: "اینماد" },
        ].map(({ src, label }) => (
          <div key={src} className="flex h-16 min-w-0 items-center justify-center overflow-hidden">
            <img src={src} alt={label} title={label} className={`h-14 w-full object-contain ${src === "/shetab.jpg" ? "scale-150" : ""}`} />
          </div>
        ))}
      </div>
    </aside>
  );
  if (!items.length) return (
    <section className="checkout-empty checkout-panel">
      <div className="checkout-empty-icon"><ShoppingCart size={42} strokeWidth={1.4} /></div>
      <span className="checkout-eyebrow">یک انتخاب ارزشمند</span>
      <h1>سبد خرید شما خالی است</h1>
      <p>محصول دلخواهتان را انتخاب کنید و خرید خود را از اینجا ادامه دهید.</p>
      <Link to="/products" className={btn}>مشاهده محصولات <ChevronLeft size={18} /></Link>
    </section>
  );
  return (
    <div className="checkout">
      <div className="checkout-heading">
        <div><span className="checkout-eyebrow">خرید از ورهرام</span><h1 ref={titleRef} tabIndex={-1}>{steps[step - 1].label}</h1></div>
        <Link to="/products" className="checkout-text-link">ادامه خرید <ChevronLeft size={16} /></Link>
      </div>
      <nav aria-label="مراحل ثبت سفارش" className="checkout-steps">
        <ol>{steps.map(({ label, icon: Icon }, index) => (
          <li key={label} className={index + 1 <= step ? "is-active" : ""} aria-current={index + 1 === step ? "step" : undefined}>
            <button type="button" disabled={index + 1 > step || busy} onClick={() => setStep(index + 1)}>
              <span className="checkout-step-icon">{index + 1 < step ? <Check size={21} /> : <Icon size={21} />}</span>
              <span>{label}</span>
            </button>
          </li>
        ))}</ol>
      </nav>
      <div className="checkout-grid">
      <div className="checkout-content">
      {step > 1 && <button disabled={busy} type="button" className="checkout-back" onClick={() => setStep(step - 1)}><ArrowRight size={17} />بازگشت به {steps[step - 2].label}</button>}
      {step === 1 && (
        <section className="checkout-panel">
          <div className="checkout-section-title"><h2>کالاهای سبد خرید</h2><span>{count.toLocaleString("fa-IR")} کالا</span></div>
          <div>{items.map(item => (
            <article key={item.product_id} className="checkout-product">
              <div className="checkout-product-image">{item.image ? <OptimizedImage src={item.image} alt={item.name} className="h-full w-full object-contain" /> : <Package size={36} strokeWidth={1.3} />}</div>
              <div className="checkout-product-info"><h3>{item.name}</h3><p>کد محصول: <bdi>{item.sku}</bdi></p><span className={item.stock > 0 ? "checkout-stock" : "text-rose-600"}>{item.stock > 0 ? "موجود در انبار" : "ناموجود"}</span></div>
              <div className="checkout-quantity">
                <button type="button" aria-label={`افزایش تعداد ${item.name}`} disabled={item.quantity >= item.stock} onClick={() => updateItems(items.map(x => x.product_id === item.product_id ? { ...x, quantity: Math.min(x.stock, x.quantity + 1) } : x))}><Plus size={17} /></button>
                <span aria-live="polite">{item.quantity.toLocaleString("fa-IR")}</span>
                <button type="button" aria-label={item.quantity === 1 ? `حذف ${item.name}` : `کاهش تعداد ${item.name}`} onClick={() => updateItems(item.quantity === 1 ? items.filter(x => x.product_id !== item.product_id) : items.map(x => x.product_id === item.product_id ? { ...x, quantity: x.quantity - 1 } : x))}>{item.quantity === 1 ? <Trash2 size={16} /> : <Minus size={17} />}</button>
              </div>
              <div className="checkout-product-price"><strong>{rial(item.price * item.quantity)}</strong>{item.quantity > 1 && <span>هر عدد {rial(item.price)}</span>}</div>
            </article>
          ))}</div>
          {!canContinue && <p role="alert" className="mt-4 text-sm text-rose-600">تعداد کالاها را مطابق موجودی اصلاح کنید یا کالای ناموجود را حذف کنید.</p>}
        </section>
      )}
      {step === 2 && (
        <form
          noValidate id="shipping-form" className="checkout-panel checkout-shipping"
          onSubmit={goToReview}
        >
          <div className="mb-7 border-b border-[#EEE2D2] pb-5">
            <h2 className="text-lg font-black text-[#35170A]">
              مشخصات گیرنده و نشانی
            </h2>
            <p className="mt-2 text-sm leading-7 text-[#796957]">
              اطلاعات لازم برای تحویل سفارش را دقیق وارد کنید.
            </p>
            {prefillState === "loaded" && <p className="mt-2 text-xs leading-6 text-[#557568]">اطلاعات ثبت‌شده شما وارد شده است؛ نشانی و مشخصات گیرنده را بررسی و در صورت نیاز ویرایش کنید.</p>}
            {prefillState === "failed" && <p className="mt-2 text-xs leading-6 text-[#796957]">دریافت اطلاعات قبلی ممکن نشد؛ می‌توانید مشخصات را وارد کنید.</p>}
            <p className={helperText}>
              فیلدهای دارای <span className={requiredMark}>*</span> الزامی
              هستند.
            </p>
          </div>

          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
            <label className={formLabel}>
              نام و نام خانوادگی گیرنده
              <span className={requiredMark}>*</span>
              <input
                required
                minLength={3}
                autoComplete="name"
                className={`${field} mt-2 font-normal`}
                placeholder="مثلاً یوسف طباطبایی"
                {...fieldProps("recipient_name")}
                value={form.recipient_name}
                onChange={(event) =>
                  setValue("recipient_name", event.target.value)
                }
              />
              {fieldError("recipient_name")}
            </label>

            <label className={formLabel}>
              شماره همراه گیرنده
              <span className={requiredMark}>*</span>
              <input
                required
                inputMode="numeric"
                autoComplete="tel"
                maxLength={11}
                pattern="09[0-9۰-۹٠-٩]{9}"
                className={`${field} mt-2 font-normal`}
                placeholder="09123456789"
                dir="ltr"
                {...fieldProps("recipient_mobile")}
                value={form.recipient_mobile}
                onChange={(event) =>
                  setValue(
                    "recipient_mobile",
                    digits(event.target.value).slice(0, 11),
                  )
                }
              />
              {fieldError("recipient_mobile")}
            </label>

            <label className={formLabel}>
              کد ملی
              <span className={requiredMark}>*</span>
              <input
                required
                inputMode="numeric"
                autoComplete="off"
                maxLength={10}
                pattern="[0-9۰-۹٠-٩]{10}"
                className={`${field} mt-2 font-normal`}
                placeholder="کد ملی ۱۰ رقمی"
                dir="ltr"
                {...fieldProps("national_code")}
                value={form.national_code}
                onChange={(event) =>
                  setValue(
                    "national_code",
                    digits(event.target.value).slice(0, 10),
                  )
                }
              />
              {fieldError("national_code")}
            </label>

            <div className="hidden sm:block" aria-hidden="true" />

            <label className={formLabel}>
              استان
              <span className={requiredMark}>*</span>
              <AddressDropdown
                {...fieldProps("shipping_province")}
                value={form.shipping_province}
                options={provinces}
                placeholder="انتخاب استان"
                onChange={(value) => {
                  setValue("shipping_province", value);
                  setValue("shipping_city", "");
                }}
              />
              {fieldError("shipping_province")}
            </label>

            <label className={formLabel}>
              شهر
              <span className={requiredMark}>*</span>
              <AddressDropdown
                {...fieldProps("shipping_city")}
                value={form.shipping_city}
                options={provinceCities}
                placeholder="انتخاب شهر"
                disabled={!selectedProvince}
                disabledText="ابتدا استان را انتخاب کنید"
                onChange={(value) => setValue("shipping_city", value)}
              />
              {fieldError("shipping_city")}
            </label>

            <label className={`${formLabel} sm:col-span-2`}>
              نشانی کامل
              <span className={requiredMark}>*</span>
              <textarea
                required
                minLength={10}
                autoComplete="street-address"
                className={`${field} mt-2 min-h-28 resize-y font-normal leading-7`}
                placeholder="خیابان، کوچه، مجتمع یا ساختمان"
                {...fieldProps("shipping_address")}
                value={form.shipping_address}
                onChange={(event) =>
                  setValue("shipping_address", event.target.value)
                }
              />
              {fieldError("shipping_address")}
            </label>

            <label className={formLabel}>
              پلاک
              <span className={requiredMark}>*</span>
              <input
                required
                className={`${field} mt-2 font-normal`}
                placeholder="مثلاً ۱۲"
                {...fieldProps("shipping_plaque")}
                value={form.shipping_plaque}
                onChange={(event) =>
                  setValue("shipping_plaque", event.target.value.slice(0, 20))
                }
              />
              {fieldError("shipping_plaque")}
            </label>

            <label className={formLabel}>
              واحد
              <span className="mr-1 text-xs font-normal text-[#9B8B7A]">
                اختیاری
              </span>
              <input
                className={`${field} mt-2 font-normal`}
                placeholder="مثلاً ۳"
                {...fieldProps("shipping_unit")}
                value={form.shipping_unit}
                onChange={(event) =>
                  setValue("shipping_unit", event.target.value.slice(0, 20))
                }
              />
              {fieldError("shipping_unit")}
            </label>

            <label className={`${formLabel} sm:col-span-2`}>
              کد پستی ۱۰ رقمی
              <span className={requiredMark}>*</span>
              <input
                required
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={10}
                pattern="[0-9۰-۹٠-٩]{10}"
                className={`${field} mt-2 font-normal`}
                placeholder="بدون خط تیره"
                dir="ltr"
                {...fieldProps("shipping_postal_code")}
                value={form.shipping_postal_code}
                onChange={(event) =>
                  setValue(
                    "shipping_postal_code",
                    digits(event.target.value).slice(0, 10),
                  )
                }
              />
              {fieldError("shipping_postal_code")}
            </label>

            <label className={`${formLabel} sm:col-span-2`}>
              توضیحات سفارش
              <span className="mr-1 text-xs font-normal text-[#9B8B7A]">
                اختیاری
              </span>
              <textarea
                className={`${field} mt-2 min-h-24 resize-y font-normal leading-7`}
                placeholder="زمان مناسب تحویل یا توضیحات تکمیلی"
                {...fieldProps("notes")}
                value={form.notes}
                onChange={(event) => setValue("notes", event.target.value)}
              />
              {fieldError("notes")}
            </label>
          </div>

        </form>
      )}
      {step === 3 && (
        <form
          noValidate id="payment-form" className="space-y-5"
          onSubmit={checkout}
        >
          <section className="checkout-panel space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-black"><MapPin size={20} />نشانی تحویل</h2>
                <button
                  type="button"
                  className="text-sm font-bold text-[#8A641B]"
                  disabled={busy}
                  onClick={() => setStep(2)}
                >
                  ویرایش
                </button>
              </div>
              <p className="mt-4 font-bold">
                {form.recipient_name} ·{" "}
                <span dir="ltr">{form.recipient_mobile}</span>
              </p>
              <p className="mt-2 text-sm text-[#796957]">
                کد ملی:{" "}
                <span dir="ltr" className="font-bold text-[#4A3829]">
                  {form.national_code}
                </span>
              </p>
              <p className="mt-2 text-sm leading-7 text-[#665746]">
                {form.shipping_province}، {form.shipping_city}،{" "}
                {form.shipping_address}، پلاک {form.shipping_plaque}
                {form.shipping_unit && `، واحد ${form.shipping_unit}`}
              </p>
              <p className="mt-1 text-sm text-[#796957]">
                کد پستی: <span dir="ltr">{form.shipping_postal_code}</span>
              </p>
            </div>
            <div className="border-t pt-5">
              <h2 className="font-black">شیوه پرداخت</h2>
              <div className="mt-3 flex items-center justify-between rounded-2xl border-2 border-[#D9B541] bg-[#FFF8E8] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <img src="/mellat-low.png" alt="بانک ملت" className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14" />
                  <div className="min-w-0">
                  <strong className="text-sm sm:text-base">پرداخت اینترنتی بانک ملت</strong>
                  <p className="mt-1 text-xs text-[#796957]">
                    پرداخت امن با کارت‌های عضو شتاب
                  </p>
                  </div>
                </div>
                <BadgeCheck className="mr-2 shrink-0 text-[#8A641B]" />
              </div>

            </div>
          </section>
          <section className="checkout-panel">
            <div className="checkout-section-title"><h2>مرور کالاهای سفارش</h2><button type="button" className="checkout-text-link" disabled={busy} onClick={() => setStep(1)}>ویرایش سبد</button></div>
            {items.map(item => <div key={item.product_id} className="checkout-review-item"><div className="checkout-review-image">{item.image ? <OptimizedImage src={item.image} alt={item.name} className="h-full w-full object-contain" /> : <Package size={24} />}</div><div><h3>{item.name}</h3><span>{item.quantity.toLocaleString("fa-IR")} عدد</span></div><strong>{rial(item.price * item.quantity)}</strong></div>)}
            {form.notes && <p className="checkout-caption">توضیحات سفارش: {form.notes}</p>}
          </section>
        </form>
      )}
      </div>
      {summary}
      </div>
      <div className="checkout-mobile-action">
        <div><span>جمع سفارش</span><strong>{rial(total)}</strong></div>
        <button key={`mobile-action-${step}`} disabled={busy || !canContinue} type={step === 1 ? "button" : "submit"} form={step === 2 ? "shipping-form" : step === 3 ? "payment-form" : undefined} className={btn} onClick={step === 1 ? openShipping : undefined}>{busy ? "در حال پردازش…" : action}<ChevronLeft size={17} /></button>
      </div>
      {otpOpen && (
        <dialog ref={otpDialogRef} onCancel={(event) => { event.preventDefault(); if (!busy) setOtpOpen(false); }}
          className="checkout-otp"
          
          aria-modal="true"
          aria-labelledby="checkout-otp-title"
        >
          <form
            noValidate onSubmit={verifyOtp}
            className="w-full max-w-sm rounded-[28px] border border-[#E8DCCB] bg-white p-6 text-center shadow-2xl"
          >
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#D9B541]/20 text-[#8A641B]">
              <Phone size={26} />
            </div>
            <h2 id="checkout-otp-title" className="mt-4 text-xl font-black">
              تأیید شماره همراه
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#796957]">
              {existingCustomer ? "برای ورود به حساب" : "برای ساخت حساب جدید"}،
              کد تأیید شماره{" "}
              <span dir="ltr" className="font-bold text-[#35170A]">
                {form.recipient_mobile}
              </span>{" "}
              را وارد کنید.
            </p>
            <input
              aria-label="کد تأیید چهار رقمی"
              autoFocus
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              value={otpCode}
              onChange={(e) => { setOtpCode(digits(e.target.value).slice(0, 4)); setOtpError(""); }}
              aria-invalid={Boolean(otpError)}
              aria-describedby={otpError ? "checkout-otp-error" : undefined}
              className={`${field} mt-5 text-center text-2xl font-black tracking-[.5em]`}
              dir="ltr"
              placeholder="••••"
            />
            {otpError && <p id="checkout-otp-error" role="alert" className="mt-2 text-xs leading-6 text-rose-600">{otpError}</p>}
            <p className="mt-3 rounded-xl bg-[#FFF8E8] px-3 py-2 text-xs leading-6 text-[#8A641B]">
              تأیید شماره همراه فعلاً آزمایشی است؛ پیامکی ارسال نمی‌شود.
              کد موقت: <strong dir="ltr">1111</strong>
            </p>
            <button
              disabled={busy}
              className={`${btn} mt-5 w-full`}
            >
              {busy ? "در حال تأیید..." : "تأیید و ادامه پرداخت"}
            </button>
            <div className="mt-4 flex justify-between text-xs font-bold">
              <button
                type="button"
                className="text-[#796957]"
                disabled={busy}
                onClick={() => setOtpOpen(false)}
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={busy}
                className="text-[#8A641B] disabled:opacity-50"
                onClick={requestOtp}
              >
                ارسال دوباره کد
              </button>
            </div>
          </form>
        </dialog>
      )}
    </div>
  );
}
