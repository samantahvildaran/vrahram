import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { query, remove, save, upload, vrahramRequest } from "@/api/vrahram.api";
import type {
  Agency,
  AgencyUser,
  Category,
  Customer,
  Feature,
  Page,
  Product,
  Status,
  Workshop,
} from "@/api/vrahram.api";
import CustomDropdown from "@/components/ui/CustomDropdown";
import { CustomCheckbox } from "@/components/ui/CustomCheckbox";
import FormField from "@/components/ui/FormField";
import Modal from "@/components/ui/Modal";
import Tooltip from "@/components/ui/Tooltip";
import { toastError, toastSuccess } from "@/components/ui/Toast";
import { getUser } from "@/api/auth.api";
import provinces from "../../../../vrahram-app/src/utils/ostan.json";
import cities from "../../../../vrahram-app/src/utils/shahr.json";

const box =
  "rounded-2xl border border-[#D9B541]/25 bg-white p-5 shadow-sm dark:border-[#D9B541]/20 dark:bg-[#111]";
const button =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A220E] px-4 py-2.5 text-sm font-semibold !text-white transition hover:bg-[#633016] disabled:cursor-not-allowed disabled:bg-[#2b1b14] disabled:!text-gray-300";
const provinceOptions = provinces.map((province) => ({ value: province.name, label: province.name }));
const numericValue = (value: string) => Number(value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/\D/g, "")) || 0;
const labels = {
  products: "محصولات",
  categories: "دسته‌بندی‌ها",
  features: "ویژگی‌های محصولات",
  workshops: "کارگاه‌ها",
  agencies: "نمایندگی‌ها",
  customers: "مشتریان",
  "agency-users": "کاربران نمایندگی",
} as const;
type Kind = keyof typeof labels;
const statuses = [
  { value: "", label: "همه وضعیت‌ها" },
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
];

function StatusBadge({ status }: { status?: Status }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs ${status === "active" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-gray-100 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300"}`}
    >
      {status === "active" ? "فعال" : "غیرفعال"}
    </span>
  );
}
function Pagination({
  page,
  onPage,
}: {
  page: Page<unknown>;
  onPage: (n: number) => void;
}) {
  return (
    <div className="mt-5 flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
      <span>{page.total.toLocaleString("fa-IR")} مورد</span>
      <div className="flex items-center gap-2">
        <button
          className={button}
          disabled={page.current_page <= 1}
          onClick={() => onPage(page.current_page - 1)}
        >
          قبلی
        </button>
        <span className="rounded-lg bg-gray-100 px-3 py-2 dark:bg-[#202020]">
          {page.current_page} / {page.last_page}
        </span>
        <button
          className={button}
          disabled={page.current_page >= page.last_page}
          onClick={() => onPage(page.current_page + 1)}
        >
          بعدی
        </button>
      </div>
    </div>
  );
}
function Empty() {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-5 py-12 text-center text-sm text-gray-500 dark:border-[#303030] dark:bg-[#181818] dark:text-gray-400">
      موردی مطابق فیلترهای انتخابی یافت نشد.
    </div>
  );
}

export function CoreList({ kind }: { kind: Kind }) {
  const user = getUser();
  const agency = user?.roles?.includes("agency") && !user.is_super_admin;
  const prefix = agency ? "/agency" : "/admin";
  const [page, setPage] = useState<Page<any>>();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [number, setNumber] = useState(1);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<number>();
  const [deleting, setDeleting] = useState(false);
  const load = useCallback(() => {
    setError("");
    vrahramRequest<Page<any>>(
      `/${kind}${query({ search, status, page: number })}`,
    )
      .then(setPage)
      .catch((e) => setError(e.message));
  }, [kind, search, status, number]);
  useEffect(load, [load]);
  const del = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await remove(`/${kind}/${pendingDelete}`);
      toastSuccess("مورد انتخاب‌شده حذف شد.");
      setPendingDelete(undefined);
      load();
    } catch (e) {
      toastError((e as Error).message);
    } finally {
      setDeleting(false);
    }
  };
  const rows = page?.data || [];
  const productSection =
    kind === "categories" || kind === "features" || kind === "workshops";
  const newPath = `${prefix}${productSection ? `/products/${kind}/new` : `/${kind}/new`}`;
  const editPath = (id: number) =>
    `${prefix}${productSection ? `/products/${kind}/${id}/edit` : `/${kind}/${id}/edit`}`;
  return (
    <section className={box}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#8A641B] dark:text-[#D9B541]">
            مدیریت مرکزی ورهرام
          </p>
          <h1 className="mt-1 text-xl font-bold text-[#4A220E] dark:text-white">
            {labels[kind]}
          </h1>
        </div>
        {!agency && kind !== "customers" && kind !== "agency-users" ? (
          <Link className={button} to={newPath}>
            <Plus size={17} />
            افزودن
          </Link>
        ) : null}
      </div>
      <form
        noValidate
        className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setNumber(1);
          load();
        }}
      >
        <div className="relative flex-1">
          <Search
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={17}
          />
          <FormField
            aria-label="جست‌وجو"
            className="h-12 pr-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جست‌وجوی نام، کد یا شناسه..."
          />
        </div>
        <CustomDropdown
          className="w-full sm:w-52"
          options={statuses}
          value={status}
          onChange={setStatus}
        />
        <button className={`${button} h-12 shrink-0`}>اعمال فیلتر</button>
      </form>
      {error ? (
        <p className="rounded-xl border border-red-500/20 bg-red-50 p-3 text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </p>
      ) : !page ? (
        <p className="py-10 text-center text-gray-500">
          در حال دریافت اطلاعات...
        </p>
      ) : rows.length === 0 ? (
        <Empty />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 dark:border-[#303030]">
                <th className="p-3">عنوان</th>
                <th className="p-3">شناسه</th>
                <th className="p-3">وضعیت/تعداد</th>
                {!agency && <th className="p-3">عملیات</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r: any) => (
                <tr
                  key={r.id}
                  className="border-b border-gray-100 transition hover:bg-[#D9B541]/5 dark:border-[#252525]"
                >
                  <td className="p-3 font-semibold dark:text-gray-100">
                    <span className="flex items-center gap-3">
                      {kind === "products" && r.images?.[0]?.url ? (
                        <img
                          src={r.images[0].url}
                          alt=""
                          className="h-11 w-11 rounded-xl border border-[#D9B541]/20 object-cover"
                        />
                      ) : null}
                      <span>{r.name || r.title}</span>
                    </span>
                  </td>
                  <td className="p-3 dark:text-gray-300">
                    {kind === "workshops"
                      ? r.contact_phone || "—"
                      : r.sku || r.slug || r.code || r.mobile || r.email || "—"}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={r.status} />{" "}
                    {r.products_count !== undefined
                      ? `(${r.products_count})`
                      : r.users_count !== undefined
                        ? `(${r.users_count})`
                        : r.serials_count !== undefined
                          ? `(${r.serials_count})`
                          : ""}
                  </td>
                  {!agency && (
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Tooltip text="ویرایش">
                          <Link
                            aria-label="ویرایش"
                            className="rounded-lg p-2 text-[#8A641B] transition hover:bg-[#D9B541]/10 dark:text-[#D9B541]"
                            to={editPath(r.id)}
                          >
                            <Pencil size={17} />
                          </Link>
                        </Tooltip>
                        <Tooltip text="حذف">
                          <button
                            aria-label="حذف"
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-500/10"
                            onClick={() => setPendingDelete(r.id)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </Tooltip>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {page ? <Pagination page={page} onPage={setNumber} /> : null}
      <Modal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(undefined)}
        title="تأیید حذف"
        type="error"
        confirmText="حذف شود"
        onConfirm={del}
        isLoading={deleting}
      >
        <p className="text-sm leading-7 text-gray-600 dark:text-gray-300">
          این عملیات مورد انتخاب‌شده را حذف می‌کند. آیا مطمئن هستید؟
        </p>
      </Modal>
    </section>
  );
}

export function CoreForm({
  kind,
}: {
  kind: Exclude<Kind, "customers" | "agency-users">;
}) {
  const { id } = useParams();
  const nav = useNavigate();
  const user = getUser();
  const prefix =
    user?.roles?.includes("agency") && !user.is_super_admin
      ? "/agency"
      : "/admin";
  const [categories, setCategories] = useState<Category[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [featureDraftId, setFeatureDraftId] = useState("");
  const [featureDraftValue, setFeatureDraftValue] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [featuredNewIndex, setFeaturedNewIndex] = useState(0);
  const imagePreviews = useMemo(
    () => imageFiles.map((file) => URL.createObjectURL(file)),
    [imageFiles],
  );
  useEffect(
    () => () => imagePreviews.forEach((url) => URL.revokeObjectURL(url)),
    [imagePreviews],
  );
  const [form, setForm] = useState<any>({
    status: "active",
    sort_order: 0,
    address: "",
  });
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const selectedProvinceId = provinces.find((province) => province.name === form.province)?.id;
  const cityOptions = useMemo(
    () => cities.filter((city) => city.ostan === selectedProvinceId).map((city) => ({ value: city.name, label: city.name })),
    [selectedProvinceId],
  );
  useEffect(() => {
    if (kind === "products" || kind === "categories")
      vrahramRequest<Page<Category>>("/categories?per_page=100").then((x) =>
        setCategories(x.data),
      );
    if (kind === "products")
      vrahramRequest<Page<Feature>>(
        "/features?per_page=1000&status=active",
      ).then((x) => setFeatures(x.data));
    if (kind === "products")
      vrahramRequest<Page<Workshop>>(
        "/workshops?per_page=1000&status=active",
      ).then((x) => setWorkshops(x.data));
    if (id)
      vrahramRequest<any>(`/${kind}/${id}`)
        .then((data) =>
          setForm(
            kind === "products"
              ? {
                  ...data,
                  feature_values: (data.features || []).map((feature: any) => ({
                    feature_id: feature.id,
                    value: feature.pivot?.value || "",
                  })),
                }
              : data,
          ),
        )
        .catch((e) => toastError(e.message));
  }, [id, kind]);
  const field = (key: string, value: unknown) => {
    setForm((x: any) => ({ ...x, [key]: value }));
    setErrors((x) => ({ ...x, [key]: "" }));
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (kind === "features") {
      if (!form.title?.trim()) next.title = "عنوان الزامی است.";
    } else if (!form.name?.trim()) {
      next.name = "نام الزامی است.";
    }
    if (kind === "products" && !form.sku?.trim())
      next.sku = "کد کالا الزامی است.";
    if (kind === "categories" && !form.slug?.trim())
      next.slug = "نامک الزامی است.";
    if (kind === "agencies" && !form.code?.trim())
      next.code = "کد نمایندگی الزامی است.";
    if (kind === "workshops") {
      if (!form.address?.trim()) next.address = "آدرس کارگاه الزامی است.";
      if (!form.contact_phone?.trim())
        next.contact_phone = "شماره تماس کارگاه الزامی است.";
      if (!form.manager_name?.trim())
        next.manager_name = "مسئول کارگاه الزامی است.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const saved = await save<any>(
        `/${kind}${id ? `/${id}` : ""}`,
        form,
        id ? "PUT" : "POST",
      );
      if (kind === "products" && imageFiles.length) {
        const data = new FormData();
        imageFiles.forEach((file) => data.append("images[]", file));
        data.append("featured_index", String(featuredNewIndex));
        await upload(`/products/${saved.id}/images`, data);
      }
      toastSuccess("اطلاعات با موفقیت ذخیره شد.");
      nav(
        kind === "categories"
          ? `${prefix}/products/categories/list`
          : kind === "features"
            ? `${prefix}/products/features/list`
            : kind === "workshops"
              ? `${prefix}/products/workshops/list`
              : kind === "products"
                ? `${prefix}/products/list`
                : `${prefix}/${kind}`,
      );
    } catch (err) {
      toastError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form noValidate className={box} onSubmit={submit}>
      <h1 className="mb-5 text-xl font-bold dark:text-white">
        {id ? "ویرایش" : "افزودن"} {labels[kind]}
      </h1>
      <div className="grid gap-4 md:grid-cols-2">
        {kind === "features" ? (
          <FormField
            required
            label="عنوان ویژگی"
            error={errors.title}
            value={form.title || ""}
            onChange={(e) => field("title", e.target.value)}
          />
        ) : (
          <FormField
            required
            label="نام"
            error={errors.name}
            value={form.name || ""}
            onChange={(e) => field("name", e.target.value)}
          />
        )}
        {kind === "products" && (
          <>
            <FormField
              required
              label="کد کالا"
              dir="ltr"
              error={errors.sku}
              value={form.sku || ""}
              onChange={(e) => field("sku", e.target.value)}
            />
            <CustomDropdown
              label="دسته‌بندی"
              searchable
              options={[
                { value: "", label: "بدون دسته" },
                ...categories.map((c) => ({
                  value: String(c.id),
                  label: c.name,
                })),
              ]}
              value={String(form.product_category_id || "")}
              onChange={(v) =>
                field("product_category_id", v ? Number(v) : null)
              }
            />
            <CustomDropdown
              label="کارگاه"
              searchable
              options={[
                { value: "", label: "بدون کارگاه" },
                ...workshops.map((workshop) => ({
                  value: String(workshop.id),
                  label: `${workshop.name} — ${workshop.manager_name}`,
                })),
              ]}
              value={String(form.product_workshop_id || "")}
              onChange={(value) =>
                field("product_workshop_id", value ? Number(value) : null)
              }
            />
            <FormField
              multiline
              label="توضیحات"
              className="min-h-28"
              value={form.description || ""}
              onChange={(e) => field("description", e.target.value)}
            />
            <FormField
              label="قیمت فروش (ریال)"
              type="text"
              inputMode="numeric"
              value={Number(form.price || 0).toLocaleString("en-US")}
              onChange={(e) => field("price", numericValue(e.target.value))}
              hint="مبلغ هنگام ورود به‌صورت سه‌رقمی جدا می‌شود."
            />
            <FormField
              label="موجودی قابل فروش"
              type="number"
              min="0"
              value={form.stock_quantity || 0}
              onChange={(e) => field("stock_quantity", Number(e.target.value))}
            />
            <CustomCheckbox
              label="امکان خرید اینترنتی این محصول فعال باشد"
              checked={Boolean(form.is_sellable)}
              onChange={(value) => field("is_sellable", value)}
            />
            <div className="md:col-span-2 rounded-2xl border border-[#D9B541]/25 p-4">
              <h2 className="mb-1 font-bold dark:text-white">
                ویژگی‌های محصول
              </h2>
              <p className="mb-4 text-xs text-gray-500">
                ویژگی را جست‌وجو و انتخاب کنید، مقدارش را بنویسید و سپس اضافه
                کنید.
              </p>
              <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(180px,320px)_minmax(180px,320px)_auto] lg:justify-start">
                <CustomDropdown
                  label="انتخاب ویژگی"
                  searchable
                  options={features
                    .filter(
                      (feature) =>
                        !(form.feature_values || []).some(
                          (item: any) => Number(item.feature_id) === feature.id,
                        ),
                    )
                    .map((feature) => ({
                      value: String(feature.id),
                      label: feature.title,
                    }))}
                  value={featureDraftId}
                  onChange={setFeatureDraftId}
                />
                <FormField
                  label="مقدار ویژگی"
                  value={featureDraftValue}
                  onChange={(e) => setFeatureDraftValue(e.target.value)}
                  placeholder="مثلاً ۱۸ عیار"
                />
                <button
                  type="button"
                  className={`${button} h-11`}
                  onClick={() => {
                    if (!featureDraftId) {
                      toastError("ابتدا یک ویژگی انتخاب کنید.");
                      return;
                    }
                    if (!featureDraftValue.trim()) {
                      toastError("مقدار ویژگی را وارد کنید.");
                      return;
                    }
                    field("feature_values", [
                      ...(form.feature_values || []),
                      {
                        feature_id: Number(featureDraftId),
                        value: featureDraftValue.trim(),
                      },
                    ]);
                    setFeatureDraftId("");
                    setFeatureDraftValue("");
                  }}
                >
                  <Plus size={17} /> افزودن
                </button>
              </div>
              {(form.feature_values || []).length > 0 && (
                <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                  {(form.feature_values || []).map((item: any) => {
                    const feature =
                      features.find(
                        (value) => value.id === Number(item.feature_id),
                      ) ||
                      form.features?.find(
                        (value: any) => value.id === Number(item.feature_id),
                      );
                    return (
                      <div
                        key={item.feature_id}
                        className="rounded-xl border border-gray-200 p-2.5 dark:border-[#343434]"
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <b className="text-sm dark:text-white">
                            {feature?.title || `ویژگی ${item.feature_id}`}
                          </b>
                          <button
                            type="button"
                            aria-label="حذف ویژگی"
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                            onClick={() =>
                              field(
                                "feature_values",
                                (form.feature_values || []).filter(
                                  (value: any) =>
                                    Number(value.feature_id) !==
                                    Number(item.feature_id),
                                ),
                              )
                            }
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <FormField
                          aria-label={`مقدار ${feature?.title || "ویژگی"}`}
                          className="h-10"
                          value={item.value || ""}
                          onChange={(e) =>
                            field(
                              "feature_values",
                              (form.feature_values || []).map((value: any) =>
                                Number(value.feature_id) ===
                                Number(item.feature_id)
                                  ? { ...value, value: e.target.value }
                                  : value,
                              ),
                            )
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="md:col-span-2 rounded-2xl border border-[#D9B541]/25 p-4">
              <h2 className="font-bold dark:text-white">تصاویر محصول</h2>
              <p className="mt-1 text-xs text-gray-500">
                حداکثر ۱۰ تصویر JPG، PNG یا WebP؛ حجم هر فایل حداکثر ۵ مگابایت.
              </p>
              {form.images?.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {form.images.map((image: any) => (
                    <article
                      key={image.id}
                      className={`overflow-hidden rounded-xl border ${image.is_featured ? "border-[#D9B541] ring-2 ring-[#D9B541]/20" : "border-gray-200 dark:border-[#343434]"}`}
                    >
                      <img
                        src={image.url}
                        alt={image.alt || form.name}
                        className="aspect-square w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-1 p-2">
                        <button
                          type="button"
                          disabled={image.is_featured}
                          className="text-[11px] font-bold text-[#8A641B] disabled:text-emerald-600"
                          onClick={async () => {
                            try {
                              await save(
                                `/products/${form.id}/images/${image.id}`,
                                { is_featured: true },
                                "PATCH",
                              );
                              field(
                                "images",
                                form.images.map((x: any) => ({
                                  ...x,
                                  is_featured: x.id === image.id,
                                })),
                              );
                              toastSuccess("تصویر شاخص تغییر کرد.");
                            } catch (error) {
                              toastError((error as Error).message);
                            }
                          }}
                        >
                          {image.is_featured ? "تصویر شاخص" : "انتخاب شاخص"}
                        </button>
                        <button
                          type="button"
                          aria-label="حذف تصویر"
                          className="rounded-lg p-1 text-red-500 hover:bg-red-500/10"
                          onClick={async () => {
                            try {
                              await remove(
                                `/products/${form.id}/images/${image.id}`,
                              );
                              const remaining = form.images.filter(
                                (x: any) => x.id !== image.id,
                              );
                              if (image.is_featured && remaining[0])
                                remaining[0].is_featured = true;
                              field("images", remaining);
                              toastSuccess("تصویر حذف شد.");
                            } catch (error) {
                              toastError((error as Error).message);
                            }
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9B541]/30 px-4 py-6 text-center transition hover:bg-[#D9B541]/5">
                <Plus className="mb-2 text-[#8A641B]" />
                <b className="text-sm dark:text-white">انتخاب تصاویر جدید</b>
                <span className="mt-1 text-xs text-gray-500">
                  می‌توانید چند تصویر را هم‌زمان انتخاب کنید.
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    if (files.length + (form.images?.length || 0) > 10) {
                      toastError("حداکثر ۱۰ تصویر قابل ثبت است.");
                      e.target.value = "";
                      return;
                    }
                    setImageFiles(files);
                    setFeaturedNewIndex(0);
                  }}
                />
              </label>
              {imagePreviews.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {imagePreviews.map((url, index) => (
                    <button
                      type="button"
                      key={url}
                      onClick={() => setFeaturedNewIndex(index)}
                      className={`relative overflow-hidden rounded-xl border-2 ${featuredNewIndex === index ? "border-[#D9B541]" : "border-transparent"}`}
                    >
                      <img
                        src={url}
                        alt="پیش‌نمایش"
                        className="aspect-square w-full object-cover"
                      />
                      <span
                        className={`absolute inset-x-0 bottom-0 py-1 text-[11px] ${featuredNewIndex === index ? "bg-[#D9B541] text-[#35170A]" : "bg-black/60 text-white"}`}
                      >
                        {featuredNewIndex === index
                          ? "تصویر شاخص"
                          : "انتخاب به‌عنوان شاخص"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
        {kind === "categories" && (
          <>
            <CustomDropdown
              label="دسته‌بندی والد"
              searchable
              options={[
                { value: "", label: "بدون والد (دسته اصلی)" },
                ...categories
                  .filter((c) => String(c.id) !== id)
                  .map((c) => ({
                    value: String(c.id),
                    label: c.parent ? `${c.parent.name} ← ${c.name}` : c.name,
                  })),
              ]}
              value={String(form.parent_id || "")}
              onChange={(v) => field("parent_id", v ? Number(v) : null)}
            />
            <FormField
              required
              label="نامک"
              dir="ltr"
              error={errors.slug}
              value={form.slug || ""}
              onChange={(e) => field("slug", e.target.value)}
            />
            <FormField
              label="ترتیب نمایش"
              type="number"
              min="0"
              value={form.sort_order || 0}
              onChange={(e) => field("sort_order", Number(e.target.value))}
            />
          </>
        )}
        {kind === "agencies" && (
          <>
            <FormField
              required
              label="کد نمایندگی"
              dir="ltr"
              error={errors.code}
              value={form.code || ""}
              onChange={(e) => field("code", e.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <CustomDropdown required searchable label="استان" placeholder="انتخاب استان" options={provinceOptions} value={form.province || ""} onChange={(value) => { field("province", value); field("city", ""); }} />
              <CustomDropdown required searchable disabled={!selectedProvinceId} label="شهر" placeholder={selectedProvinceId ? "انتخاب شهر" : "ابتدا استان را انتخاب کنید"} options={cityOptions} value={form.city || ""} onChange={(value) => field("city", value)} />
            </div>
            <FormField multiline label="آدرس" value={typeof form.address === "string" ? form.address : ""} onChange={(e) => field("address", e.target.value)} />
            <FormField label="تلفن" dir="ltr" value={form.phone || ""} onChange={(e) => field("phone", e.target.value)} />
            <FormField
              label="موبایل"
              dir="ltr"
              value={form.mobile || ""}
              onChange={(e) => field("mobile", e.target.value)}
            />
            <FormField
              label="ایمیل"
              dir="ltr"
              type="email"
              value={form.email || ""}
              onChange={(e) => field("email", e.target.value)}
            />
          </>
        )}
        {kind === "workshops" && (
          <>
            <FormField
              required
              multiline
              label="آدرس کارگاه"
              error={errors.address}
              value={form.address || ""}
              onChange={(e) => field("address", e.target.value)}
            />
            <FormField
              required
              label="شماره تماس"
              dir="ltr"
              inputMode="tel"
              error={errors.contact_phone}
              value={form.contact_phone || ""}
              onChange={(e) => field("contact_phone", e.target.value)}
            />
            <FormField
              required
              label="مسئول کارگاه"
              error={errors.manager_name}
              value={form.manager_name || ""}
              onChange={(e) => field("manager_name", e.target.value)}
            />
          </>
        )}
        <CustomDropdown
          required
          label="وضعیت"
          options={statuses.slice(1)}
          value={form.status}
          onChange={(v) => field("status", v)}
        />
      </div>
      <div className="mt-6 flex gap-3">
        <button disabled={busy} className={button}>
          {busy ? "در حال ذخیره..." : "ذخیره"}
        </button>
        <button
          type="button"
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm dark:border-[#343434] dark:text-gray-200"
          onClick={() => nav(-1)}
        >
          انصراف
        </button>
      </div>
    </form>
  );
}

export function PeoplePage({ kind }: { kind: "customers" | "agency-users" }) {
  const agency =
    getUser()?.roles?.includes("agency") && !getUser()?.is_super_admin;
  const endpoint = agency && kind === "agency-users" ? "users" : kind;
  const [items, setItems] = useState<any[]>([]);
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [form, setForm] = useState<any>({ status: "active" });
  const [edit, setEdit] = useState<number>();
  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState<number>();
  const load = () =>
    vrahramRequest<Page<Customer | AgencyUser>>(`/${endpoint}?per_page=100`)
      .then((x) => setItems(x.data))
      .catch((e) => toastError(e.message));
  useEffect(() => {
    load();
    if (kind === "agency-users" && !agency)
      vrahramRequest<Page<Agency>>("/agencies?per_page=100").then((x) =>
        setAgencies(x.data),
      );
  }, [kind, agency]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) {
      toastError("نام الزامی است.");
      return;
    }
    try {
      await save(
        `/${endpoint}${edit ? `/${edit}` : ""}`,
        form,
        edit ? "PUT" : "POST",
      );
      toastSuccess("اطلاعات ذخیره شد.");
      setForm({ status: "active" });
      setEdit(undefined);
      load();
    } catch (err) {
      toastError((err as Error).message);
    }
  };
  const del = async () => {
    if (!pendingDelete) return;
    try {
      await remove(`/${endpoint}/${pendingDelete}`);
      toastSuccess("حذف شد.");
      setPendingDelete(undefined);
      load();
    } catch (e) {
      toastError((e as Error).message);
    }
  };
  const visible = items.filter((item) =>
    `${item.name} ${item.mobile || ""} ${item.email || ""} ${item.agency?.name || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  if (agency && kind === "customers")
    return (
      <section className={box}>
        <h1 className="mb-5 text-xl font-bold text-[#4A220E] dark:text-white">
          مشتریان
        </h1>
        <div className="mb-4 relative">
          <Search
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={17}
          />
          <FormField
            aria-label="جست‌وجو"
            className="pr-10"
            placeholder="جست‌وجوی نام یا تماس..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {visible.length === 0 ? (
          <Empty />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <tbody>
                {visible.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-100 dark:border-[#252525]"
                  >
                    <td className="p-3 font-semibold dark:text-white">
                      {item.name}
                    </td>
                    <td className="p-3 dark:text-gray-300">
                      {item.mobile || item.email || "—"}
                    </td>
                    <td className="p-3">
                      {item.status ? <StatusBadge status={item.status} /> : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <section className={box}>
        <h1 className="mb-5 text-xl font-bold text-[#4A220E] dark:text-white">
          {labels[kind]}
        </h1>
        <div className="mb-4 relative">
          <Search
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={17}
          />
          <FormField
            aria-label="جست‌وجو"
            className="pr-10"
            placeholder="جست‌وجوی نام، تماس یا نمایندگی..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {visible.length === 0 ? (
          <Empty />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <tbody>
                {visible.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-100 dark:border-[#252525]"
                  >
                    <td className="p-3 font-semibold dark:text-white">
                      {item.name}
                    </td>
                    <td className="p-3 dark:text-gray-300">
                      {item.mobile || item.email || "—"}
                    </td>
                    <td className="p-3">
                      {item.agency?.name ||
                        (item.status ? (
                          <StatusBadge status={item.status} />
                        ) : (
                          "—"
                        ))}
                    </td>
                    <td className="p-3">
                      <Tooltip text="ویرایش">
                        <button
                          className="ml-2 rounded-lg p-2 text-[#D9B541] hover:bg-[#D9B541]/10"
                          onClick={() => {
                            setEdit(item.id);
                            setForm({ ...item, password: undefined });
                          }}
                        >
                          <Pencil size={17} />
                        </button>
                      </Tooltip>
                      <Tooltip text="حذف">
                        <button
                          className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                          onClick={() => setPendingDelete(item.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </Tooltip>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Modal
          isOpen={!!pendingDelete}
          onClose={() => setPendingDelete(undefined)}
          title="حذف مورد"
          type="error"
          confirmText="حذف"
          onConfirm={del}
        >
          <p className="text-sm text-gray-600 dark:text-gray-300">
            از حذف این مورد مطمئن هستید؟
          </p>
        </Modal>
      </section>
      <form noValidate className={box} onSubmit={submit}>
        <h2 className="mb-4 font-bold dark:text-white">
          {edit ? "ویرایش" : "افزودن"}
        </h2>
        <div className="space-y-3">
          {kind === "agency-users" && (
            <CustomDropdown
              label="نمایندگی"
              searchable
              options={agencies.map((a) => ({
                value: String(a.id),
                label: a.name,
              }))}
              value={String(form.agency_id || "")}
              onChange={(v) => setForm({ ...form, agency_id: Number(v) })}
            />
          )}
          <FormField
            label="نام"
            value={form.name || ""}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <FormField
            label="موبایل"
            dir="ltr"
            value={form.mobile || ""}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
          />
          <FormField
            label="ایمیل"
            dir="ltr"
            type="email"
            value={form.email || ""}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {kind === "agency-users" ? (
            <FormField
              label={edit ? "رمز جدید (اختیاری)" : "رمز عبور"}
              type="password"
              minLength={8}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          ) : (
            <CustomDropdown
              label="وضعیت"
              options={statuses.slice(1)}
              value={form.status}
              onChange={(v) => setForm({ ...form, status: v })}
            />
          )}
          <button className={`${button} w-full`}>ذخیره</button>
          {edit && (
            <button
              type="button"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm dark:border-[#343434] dark:text-gray-200"
              onClick={() => {
                setEdit(undefined);
                setForm({ status: "active" });
              }}
            >
              انصراف از ویرایش
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
