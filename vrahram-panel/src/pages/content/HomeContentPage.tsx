import { useEffect, useState } from "react";
import { ImagePlus, Pencil, Trash2 } from "lucide-react";
import { remove, upload, vrahramRequest } from "@/api/vrahram.api";
import FormField from "@/components/ui/FormField";
import CustomDropdown from "@/components/ui/CustomDropdown";
import { toastError, toastSuccess } from "@/components/ui/Toast";

const box =
  "rounded-2xl border border-[#D9B541]/25 bg-white p-5 shadow-sm dark:bg-[#111]";
const button =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A220E] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const emptySlide = { status: "active", sort_order: 0 };

export default function HomeContentPage() {
  const [slides, setSlides] = useState<any[]>([]);
  const [slide, setSlide] = useState<any>(emptySlide);
  const [slideImage, setSlideImage] = useState<File>();
  const [busy, setBusy] = useState(false);

  const load = () =>
    vrahramRequest<any>("/homepage-content")
      .then((data) => setSlides(data.slides))
      .catch((error) => toastError(error.message));

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setSlide(emptySlide);
    setSlideImage(undefined);
  };

  const saveSlide = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!slide.id && !slideImage) {
      toastError("تصویر اسلاید را انتخاب کنید.");
      return;
    }

    setBusy(true);
    try {
      const data = new FormData();
      data.append("link", slide.link || "");
      data.append("status", slide.status || "active");
      data.append("sort_order", String(slide.sort_order || 0));
      if (slideImage) data.append("image", slideImage);
      await upload(
        `/homepage-content/slides${slide.id ? `/${slide.id}` : ""}`,
        data,
      );
      toastSuccess("اسلاید ذخیره شد.");
      resetForm();
      void load();
    } catch (error) {
      toastError((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <section className={box}>
        <p className="text-xs font-bold text-[#8A641B]">صفحه اصلی اپ مشتری</p>
        <h1 className="mb-1 mt-1 text-xl font-bold dark:text-white">
          مدیریت اسلایدها
        </h1>
        <p className="mb-5 text-sm text-gray-500">
          فقط اسلایدهای فعال، زیر هیرو ثابت صفحه اصلی نمایش داده می‌شوند.
        </p>
        {slides.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-sm text-gray-500">
            اسلایدی ثبت نشده است.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {slides.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border dark:border-[#333]"
              >
                <img
                  src={item.image_url}
                  alt="اسلاید صفحه اصلی"
                  className="aspect-[16/7] w-full object-cover"
                />
                <div className="flex items-center justify-between p-2">
                  <span className="text-xs">
                    {item.status === "active" ? "فعال" : "غیرفعال"} • ترتیب{" "}
                    {item.sort_order}
                  </span>
                  <div>
                    <button
                      type="button"
                      aria-label="ویرایش اسلاید"
                      className="p-2 text-[#B18C2F]"
                      onClick={() => {
                        setSlide(item);
                        setSlideImage(undefined);
                      }}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="حذف اسلاید"
                      className="p-2 text-red-500"
                      onClick={async () => {
                        try {
                          await remove(`/homepage-content/slides/${item.id}`);
                          toastSuccess("اسلاید حذف شد.");
                          void load();
                        } catch (error) {
                          toastError((error as Error).message);
                        }
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <form className={box} onSubmit={saveSlide}>
        <h2 className="mb-4 font-bold dark:text-white">
          {slide.id ? "ویرایش اسلاید" : "افزودن اسلاید"}
        </h2>
        <div className="space-y-3">
          <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-[#D9B541]/30 p-5">
            <ImagePlus className="text-[#8A641B]" />
            <span className="mt-2 text-sm">
              {slideImage?.name ||
                (slide.id ? "تغییر تصویر (اختیاری)" : "انتخاب تصویر")}
            </span>
            <input
              className="sr-only"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setSlideImage(event.target.files?.[0])}
            />
          </label>
          <FormField
            dir="ltr"
            label="لینک اسلاید"
            placeholder="/products یا https://..."
            value={slide.link || ""}
            onChange={(event) =>
              setSlide({ ...slide, link: event.target.value })
            }
          />
          <FormField
            label="ترتیب نمایش"
            type="number"
            min="0"
            value={slide.sort_order || 0}
            onChange={(event) =>
              setSlide({ ...slide, sort_order: Number(event.target.value) })
            }
          />
          <CustomDropdown
            label="وضعیت"
            options={[
              { value: "active", label: "فعال" },
              { value: "inactive", label: "غیرفعال" },
            ]}
            value={slide.status || "active"}
            onChange={(value) => setSlide({ ...slide, status: value })}
          />
          <button disabled={busy} className={`${button} w-full`}>
            ذخیره اسلاید
          </button>
          {slide.id && (
            <button
              type="button"
              className="w-full rounded-xl border p-2 text-sm"
              onClick={resetForm}
            >
              انصراف از ویرایش
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
