import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, PackageSearch } from "lucide-react";
import { api } from "@/api/client";
import { OptimizedImage } from "@/components/common/OptimizedImage";
import { ProductCardSkeleton } from "@/components/common/ProductCardSkeleton";
import { card } from "@/components/ui/ui.styles";

export function LatestProducts() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<any>("/app/products?per_page=4")
      .then((data) => setItems(data.data || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mt-8">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-2xl font-black">جدیدترین محصولات</h2>

        <Link className="text-sm font-bold text-[#8A641B]" to="/products">
          مشاهده همه محصولات
          <ChevronLeft className="inline" size={16} />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div className={`${card} text-sm text-rose-600`}>{error}</div>
      ) : items.length === 0 ? (
        <div className={`${card} py-10 text-center text-sm text-[#796957]`}>
          هنوز محصول فعالی برای نمایش ثبت نشده است.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              className={`${card} group !p-3 transition hover:-translate-y-1 hover:border-[#D9B541]`}
            >
              <div className="aspect-square overflow-hidden rounded-2xl bg-[#F7EDDA]">
                {product.images?.[0]?.url ? (
                  <OptimizedImage
                    src={product.images[0].url}
                    alt={product.name}
                    className="h-full w-full object-cover group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <PackageSearch className="text-[#8A641B]" />
                  </div>
                )}
              </div>

              <small className="mt-3 block text-[#8A641B]">
                {product.category?.name || "ورهرام"}
              </small>

              <h3 className="mt-1 line-clamp-1 text-sm font-bold">
                {product.name}
              </h3>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
