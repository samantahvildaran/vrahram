import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PackageSearch, ShoppingCart } from "lucide-react";
import { api } from "@/api/client";
import { OptimizedImage } from "@/components/common/OptimizedImage";
import { btn, card, shimmer } from "@/components/ui/ui.styles";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { addCartItem } from "@/services/cart/cart.service";
import { rial } from "@/utils/formatPrice";

export function ProductDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [x, setX] = useState<any>();
  const [selectedImage, setSelectedImage] = useState(0);
  const [detailError, setDetailError] = useState("");
  useEffect(() => {
    let active = true;
    setX(undefined);
    setDetailError("");
    setSelectedImage(0);
    api(`/app/products/${id}`)
      .then((value) => {
        if (active) setX(value);
      })
      .catch((error) => {
        if (active) setDetailError(error.message);
      });
    return () => {
      active = false;
    };
  }, [id]);
  if (detailError)
    return (
      <div
        className={`${card} mx-auto max-w-xl py-14 text-center text-rose-600`}
      >
        {detailError}
      </div>
    );
  if (!x)
    return (
      <div
        className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2"
        aria-busy="true"
      >
        <div className={`${shimmer} aspect-square rounded-[28px]`} />
        <div className={card}>
          <div className={`${shimmer} h-4 w-24`} />
          <div className={`${shimmer} mt-5 h-9 w-3/4`} />
          <div className={`${shimmer} mt-4 h-4 w-32`} />
          <div className={`${shimmer} mt-8 h-4 w-full`} />
          <div className={`${shimmer} mt-3 h-4 w-5/6`} />
          <div className={`${shimmer} mt-8 h-40 w-full`} />
        </div>
      </div>
    );
  const attributeLabels: Record<string, string> = {
    weight: "وزن",
    karat: "عیار",
    purity: "خلوص",
    material: "جنس",
    color: "رنگ",
    size: "اندازه",
    dimensions: "ابعاد",
  };
  const attributeRows = Object.entries(x.attributes || {}).filter(
    ([, value]) => value !== null && value !== undefined && value !== "",
  );
  const workshopRows = [
    ["نام کارگاه", x.workshop?.name],
    ["کد کارگاه", x.workshop?.code],
    ["مدیر کارگاه", x.workshop?.manager_name],
    ["شماره تماس", x.workshop?.contact_phone],
    ["آدرس", x.workshop?.address],
  ].filter(([, value]) => value);
  return (
    <article className="mx-auto max-w-5xl">
      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="flex aspect-square items-center justify-center overflow-hidden rounded-[28px] border border-[#E8DCCB] bg-gradient-to-br from-[#F7EDDA] to-[#E8D09B]">
            {x.images?.[selectedImage]?.url ? (
              <OptimizedImage
                src={x.images[selectedImage].url}
                alt={x.name}
                eager
                className="h-full w-full object-cover"
              />
            ) : (
              <PackageSearch size={72} className="text-[#8A641B]" />
            )}
          </div>
          {x.images?.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {x.images.map((image: any, index: number) => (
                <button
                  key={image.id}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 ${selectedImage === index ? "border-[#D9B541]" : "border-transparent"}`}
                >
                  <OptimizedImage
                    src={image.url}
                    alt={`تصویر ${index + 1} ${x.name}`}
                    eager
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>
        <section className={card}>
          <div className="flex flex-wrap gap-2 text-xs text-[#8A641B]">
            <span>{x.category?.name || "محصول ورهرام"}</span>
            {x.workshop && <span>• {x.workshop.name}</span>}
          </div>
          <h1 className="mt-3 text-2xl font-black sm:text-3xl">{x.name}</h1>
          <code className="mt-3 block text-sm">{x.sku}</code>
          <p className="mt-6 leading-8 text-[#665746]">
            {x.description || "توضیحاتی برای این محصول ثبت نشده است."}
          </p>
          {x.features?.length > 0 && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#E8DCCB]">
              <h2 className="bg-[#F7F0E5] px-4 py-3 font-bold">
                ویژگی‌های محصول
              </h2>
              <dl className="divide-y divide-[#E8DCCB]">
                {x.features.map((feature: any) => (
                  <div
                    key={feature.id}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <dt className="font-bold">{feature.title}</dt>
                    <dd className="text-left text-[#665746]">
                      {feature.pivot.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {attributeRows.length > 0 && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#E8DCCB]">
              <h2 className="bg-[#F7F0E5] px-4 py-3 font-bold">
                مشخصات تکمیلی
              </h2>
              <dl className="divide-y divide-[#E8DCCB]">
                {attributeRows.map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <dt className="font-bold">{attributeLabels[key] || key}</dt>
                    <dd className="text-left text-[#665746]">
                      {typeof value === "object"
                        ? JSON.stringify(value)
                        : String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {workshopRows.length > 0 && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#E8DCCB]">
              <h2 className="bg-[#F7F0E5] px-4 py-3 font-bold">
                اطلاعات کارگاه سازنده
              </h2>
              <dl className="divide-y divide-[#E8DCCB]">
                {workshopRows.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-start justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <dt className="shrink-0 font-bold">{label}</dt>
                    <dd className="text-left leading-6 text-[#665746]">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#D9B541]/40 bg-[#FFF8E8] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <small className="text-[#796957]">قیمت محصول</small>
              <strong className="mt-1 block text-xl">
                {Number(x.price) > 0 ? rial(x.price) : "قیمت تعیین نشده"}
              </strong>
              {(!x.is_sellable ||
                Number(x.price) <= 0 ||
                Number(x.stock_quantity) < 1) && (
                <span className="mt-1 block text-xs text-rose-600">
                  در حال حاضر امکان خرید این محصول فعال نیست.
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={
                !x.is_sellable ||
                Number(x.price) <= 0 ||
                Number(x.stock_quantity) < 1
              }
              onClick={() => {
                addCartItem(x);
                toast.success("محصول به سبد خرید اضافه شد.");
              }}
              className={`${btn} disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <ShoppingCart size={18} />
              افزودن به سبد خرید
            </button>
          </div>
        </section>
      </div>
    </article>
  );
}
