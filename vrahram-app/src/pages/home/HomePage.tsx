import { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { api } from "@/api/client";
import { OptimizedImage } from "@/components/common/OptimizedImage";
import { AgencyPreview } from "@/components/home/AgencyPreview";
import { LatestProducts } from "@/components/home/LatestProducts";

export function HomePage() {
  const [slides, setSlides] = useState<any[]>([]);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    api<any>("/app/homepage")
      .then((data) => setSlides(data.slides || []))
      .catch(() => setSlides([]));
  }, []);

  useEffect(() => {
    if (slides.length < 2) {
      return;
    }

    const timer = window.setInterval(() => {
      setSlideIndex((index) => (index + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  const previous = () => {
    setSlideIndex((index) => (index - 1 + slides.length) % slides.length);
  };

  const next = () => {
    setSlideIndex((index) => (index + 1) % slides.length);
  };

  return (
    <>
      <section className="relative h-[160px] overflow-hidden rounded-[28px] border border-[#E8DCCB] bg-[#35170A] sm:h-[200px]">
        {slides.length > 0 ? (
          <a
            href={slides[slideIndex].link || undefined}
            className="block h-full"
          >
            <OptimizedImage
              key={slides[slideIndex].id}
              src={slides[slideIndex].image_url}
              alt="بنر ورهرام"
              eager
              className="h-full w-full object-cover"
            />
          </a>
        ) : (
          <div className="h-full bg-[radial-gradient(circle_at_20%_20%,rgba(217,181,65,.3),transparent_28%),linear-gradient(110deg,#35170A,#4A220E)]" />
        )}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="بنر قبلی"
              onClick={previous}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-[#35170A]/75 p-2.5 text-white shadow-lg backdrop-blur transition hover:bg-[#D9B541] hover:text-[#35170A]"
            >
              <ChevronLeft className="rotate-180" size={19} />
            </button>

            <button
              type="button"
              aria-label="بنر بعدی"
              onClick={next}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-[#35170A]/75 p-2.5 text-white shadow-lg backdrop-blur transition hover:bg-[#D9B541] hover:text-[#35170A]"
            >
              <ChevronLeft size={19} />
            </button>
          </>
        )}
      </section>

      <LatestProducts />
      <AgencyPreview />
    </>
  );
}
