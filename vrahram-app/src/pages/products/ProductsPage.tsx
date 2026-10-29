import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, PackageSearch } from "lucide-react";
import { api } from "@/api/client";
import { OptimizedImage } from "@/components/common/OptimizedImage";
import { ProductCardSkeleton } from "@/components/common/ProductCardSkeleton";
import { btn, card, field } from "@/components/ui/ui.styles";
import { rial } from "@/utils/formatPrice";

export function ProductsPage() {
  const [data, setData] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [pageInfo, setPageInfo] = useState({ current: 1, last: 1 });
  const [loadingMore, setLoadingMore] = useState(false);
  useEffect(() => {
    api<any[]>("/app/categories").then(setCategories);
  }, []);
  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    if (category) params.set("category_id", category);
    setData([]);
    setLoading(true);
    setCatalogError("");
    let active = true;
    const timer = window.setTimeout(
      () =>
        api<any>(`/app/products${params.size ? `?${params}` : ""}`)
          .then((x) => {
            if (active) {
              setData(x.data || []);
              setPageInfo({
                current: x.current_page || 1,
                last: x.last_page || 1,
              });
            }
          })
          .catch((error) => {
            if (active) setCatalogError(error.message);
          })
          .finally(() => {
            if (active) setLoading(false);
          }),
      300,
    );
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [q, category]);
  const loadMore = async () => {
    if (loadingMore || pageInfo.current >= pageInfo.last) return;
    setLoadingMore(true);
    try {
      const params = new URLSearchParams({
        page: String(pageInfo.current + 1),
      });
      if (q) params.set("search", q);
      if (category) params.set("category_id", category);
      const result: any = await api(`/app/products?${params}`);
      setData((items) => [...items, ...(result.data || [])]);
      setPageInfo({ current: result.current_page, last: result.last_page });
    } catch (error) {
      setCatalogError((error as Error).message);
    } finally {
      setLoadingMore(false);
    }
  };
  return (
    <section>
      <div className="mb-7">
        <h1 className="text-3xl font-black">محصولات ورهرام</h1>
        <p className="mt-2 text-[#796957]">
          مجموعه محصولات ثبت‌شده و قابل استعلام
        </p>
      </div>
      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {" "}
        <button
          onClick={() => setCategory("")}
          className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold ${!category ? "border-[#4A220E] bg-[#4A220E] text-white" : "border-[#E0D0BA] bg-white"}`}
        >
          همه محصولات
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            onClick={() => setCategory(String(item.id))}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold ${category === String(item.id) ? "border-[#4A220E] bg-[#4A220E] text-white" : "border-[#E0D0BA] bg-white"}`}
          >
            {item.name}{" "}
            <span className="opacity-60">({item.products_count})</span>
          </button>
        ))}
      </div>
      <input
        className={`${field} mb-6`}
        placeholder="جست‌وجوی محصول یا کد کالا..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {loading && data.length === 0 && (
        <div
          className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3"
          aria-busy="true"
          aria-label="در حال دریافت محصولات"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      )}
      {!loading && catalogError && (
        <div className={`${card} py-12 text-center text-sm text-rose-600`}>
          {catalogError}
        </div>
      )}
      {!loading && !catalogError && data.length === 0 && (
        <div className={`${card} py-14 text-center`}>
          <PackageSearch className="mx-auto text-[#B18C2F]" size={40} />
          <p className="mt-3 text-sm text-[#796957]">
            محصولی مطابق جست‌وجوی شما پیدا نشد.
          </p>
        </div>
      )}
      {data.length > 0 && !catalogError && (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {data.map((x, index) => (
            <Link
              to={`/products/${x.id}`}
              className={`${card} group !p-3 transition hover:-translate-y-1 hover:border-[#D9B541] sm:!p-5`}
              key={x.id}
            >
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#F7EDDA] to-[#E8D09B]">
                {x.images?.[0]?.url ? (
                  <OptimizedImage
                    src={x.images[0].url}
                    alt={x.name}
                    eager={index < 6}
                    className="h-full w-full object-cover group-hover:scale-105"
                  />
                ) : (
                  <PackageSearch size={52} className="text-[#8A641B]" />
                )}
              </div>
              <small className="mt-5 block text-[#8A641B]">
                {x.category?.name || "محصول ورهرام"}
              </small>
              <h2 className="mt-1 line-clamp-1 text-sm font-bold sm:text-lg">
                {x.name}
              </h2>
              <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#796957] sm:text-sm sm:leading-7">
                {x.description || "اطلاعات محصول و مشخصات اصالت"}
              </p>
              {x.is_sellable && Number(x.price) > 0 && (
                <strong className="mt-3 block text-sm text-[#8A641B]">
                  {rial(x.price)}
                </strong>
              )}
              <span className="mt-3 flex w-full items-center justify-center rounded-xl bg-[#4A220E] px-3 py-2.5 text-xs font-bold text-white transition group-hover:bg-[#633116] sm:mt-4 sm:text-sm">
                مشاهده جزئیات
                <ChevronLeft size={16} />
              </span>
            </Link>
          ))}
        </div>
      )}
      {!loading && !catalogError && pageInfo.current < pageInfo.last && (
        <button
          onClick={loadMore}
          disabled={loadingMore}
          className={`${btn} mx-auto mt-7 flex min-w-44`}
        >
          {loadingMore ? "در حال دریافت..." : "نمایش محصولات بیشتر"}
        </button>
      )}
    </section>
  );
}
