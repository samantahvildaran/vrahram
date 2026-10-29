import { useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import { save, upload, vrahramRequest } from "@/api/vrahram.api";
import { API_BASE_URL } from "@/api/client";
import RichTextEditor from "@/components/ui/RichTextEditor";
import FormField from "@/components/ui/FormField";
import { toastError, toastSuccess } from "@/components/ui/Toast";

type Contact = { text?: string; address?: string; phone?: string; mobile?: string; email?: string; hours?: string; map_url?: string; latitude?: string; longitude?: string; instagram?: string; telegram?: string; whatsapp?: string };
type About = {
  hero_eyebrow: string; hero_title: string; hero_subtitle: string;
  section_eyebrow: string; section_title: string; body: string;
  card_1_title: string; card_1_text: string; card_2_title: string;
  card_2_text: string; card_3_title: string; card_3_text: string;
  hero_image_url?: string; body_format?: string;
};
const defaultAbout: About = {
  hero_eyebrow: "داستان ورهرام", hero_title: "اصالت، فراتر از یک نشان",
  hero_subtitle: "همراهی مطمئن برای شناخت، انتخاب و اصالت‌سنجی محصولات طلا",
  section_eyebrow: "درباره ورهرام", section_title: "اعتماد، شفافیت و کیفیت",
  body: "ورهرام با هدف ایجاد اطمینان و شفافیت در بازار طلا و مصنوعات ارزشمند شکل گرفته است. ما با پیوند تجربه فعالان این صنعت و راهکارهای نوین اصالت‌سنجی، تلاش می‌کنیم مسیر انتخاب و خرید محصول را برای مشتریان ساده‌تر و مطمئن‌تر کنیم.\n\nتمام محصولات ثبت‌شده در سامانه ورهرام دارای اطلاعات شفاف و قابل بررسی هستند. شبکه نمایندگان رسمی ما نیز در نقاط مختلف کشور آماده راهنمایی و ارائه خدمات به مشتریان است.",
  card_1_title: "اصالت قابل اعتماد", card_1_text: "امکان بررسی اطلاعات محصول و اطمینان از ثبت آن در سامانه ورهرام.",
  card_2_title: "شبکه نمایندگان رسمی", card_2_text: "دسترسی به اطلاعات نمایندگان معتبر و فعال در سراسر کشور.",
  card_3_title: "اطلاعات شفاف محصول", card_3_text: "نمایش مشخصات، ویژگی‌ها و اطلاعات سازنده برای انتخابی آگاهانه.",
};
const defaultContact: Contact = {
  text: "برای دریافت راهنمایی، پیگیری خدمات و ارتباط با مجموعه ورهرام از راه‌های زیر با ما در تماس باشید.",
  address: "تهران، خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۱۲۳",
  phone: "021-88776655", mobile: "09121234567", email: "info@vrahram.com",
  hours: "شنبه تا چهارشنبه، ساعت ۹ تا ۱۷", map_url: "https://maps.google.com/maps?q=35.7575,51.4090&z=15&output=embed",
  instagram: "https://instagram.com/vrahram", telegram: "https://t.me/vrahram", whatsapp: "https://wa.me/989121234567",
};
const box = "rounded-2xl border border-[#D9B541]/25 bg-white p-5 shadow-sm dark:bg-[#111]";
const mediaUrl = (value: string) => {
  const parsed = new URL(value, window.location.origin);
  return parsed.pathname.startsWith("/api/")
    ? `${new URL(API_BASE_URL, window.location.origin).origin}${parsed.pathname}${parsed.search}`
    : value;
};

export default function PublicContentPage({ page }: { page: "about" | "contact" }) {
  const [about, setAbout] = useState<About>(defaultAbout);
  const [aboutImage, setAboutImage] = useState<File>();
  const [contact, setContact] = useState<Contact>(defaultContact);
  const [bodyError, setBodyError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (page === "about") {
      vrahramRequest<About>("/about-content").then((value) => setAbout({ ...defaultAbout, ...value })).catch((error) => toastError(error.message));
      return;
    }
    vrahramRequest<any>("/settings/general").then((rows) => {
      const value = (rows.data || rows).find((row: any) => row.key === "general.contact")?.value;
      setContact(value && typeof value === "object" ? { ...defaultContact, ...value } : defaultContact);
    }).catch((error) => toastError(error.message));
  }, [page]);
  const aboutField = (key: keyof About, value: string) => setAbout((data) => ({ ...data, [key]: value }));
  const contactField = (key: keyof Contact, value: string) => setContact((data) => ({ ...data, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (page === "about") {
      const text = about.body_format === "html" ? new DOMParser().parseFromString(about.body,"text/html").body.textContent || "" : about.body;
      if (!text.trim()) { setBodyError("متن درباره ما را بنویسید."); return; }
      if (about.body.length > 10000) { setBodyError("متن و قالب‌بندی آن باید حداکثر ۱۰٬۰۰۰ کاراکتر باشد؛ متن را کوتاه‌تر کنید."); return; }
    }
    setBodyError(""); setBusy(true);
    try {
      if (page === "about") {
        const data = new FormData();
        Object.entries(about).forEach(([key, value]) => { if (key !== "hero_image_url" && value !== undefined) data.append(key, value); });
        if (aboutImage) data.append("image", aboutImage);
        const updated = await upload<About>("/about-content", data);
        setAbout({ ...defaultAbout, ...updated }); setAboutImage(undefined);
      } else await save("/settings/general", { key: page, value: contact }, "PUT");
      toastSuccess("اطلاعات با موفقیت ذخیره شد.");
    } catch (error) { toastError((error as Error).message); }
    finally { setBusy(false); }
  };
  return <form className={`${box} mx-auto max-w-4xl`} onSubmit={submit}>
    <p className="text-xs font-bold text-[#8A641B]">محتوای قابل نمایش در اپ مشتری</p>
    <h1 className="mt-1 text-xl font-bold dark:text-white">{page === "about" ? "درباره ما" : "تماس با ما"}</h1>
    <div className="mt-6 space-y-4">
      {page === "about" ? <>
        {about.hero_image_url && <img src={mediaUrl(about.hero_image_url)} alt="تصویر فعلی هدر" className="aspect-[16/6] w-full rounded-xl object-cover" />}
        <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-[#D9B541]/30 p-5 dark:text-gray-200"><ImagePlus className="text-[#8A641B]"/><span className="mt-2 text-sm">{aboutImage?.name || "انتخاب یا تغییر تصویر هدر"}</span><input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setAboutImage(event.target.files?.[0])}/></label>
        <div className="grid gap-4 sm:grid-cols-2"><FormField required label="برچسب هدر" value={about.hero_eyebrow} onChange={(e) => aboutField("hero_eyebrow", e.target.value)}/><FormField required label="عنوان هدر" value={about.hero_title} onChange={(e) => aboutField("hero_title", e.target.value)}/></div>
        <FormField required multiline label="زیرعنوان هدر" value={about.hero_subtitle} onChange={(e) => aboutField("hero_subtitle", e.target.value)}/>
        <div className="grid gap-4 sm:grid-cols-2"><FormField required label="برچسب بخش معرفی" value={about.section_eyebrow} onChange={(e) => aboutField("section_eyebrow", e.target.value)}/><FormField required label="عنوان بخش معرفی" value={about.section_title} onChange={(e) => aboutField("section_title", e.target.value)}/></div>
        <RichTextEditor value={about.body} html={about.body_format === "html"} disabled={busy} error={bodyError} onChange={(body) => { setAbout(current => ({...current,body,body_format:"html"})); setBodyError(""); }}/>
        {[1, 2, 3].map((number) => <fieldset key={number} className="rounded-xl border p-4 dark:border-[#333]"><legend className="px-2 text-sm font-bold dark:text-white">کارت {number}</legend><div className="grid gap-4 sm:grid-cols-2"><FormField required label="عنوان" value={about[`card_${number}_title` as keyof About] || ""} onChange={(e) => aboutField(`card_${number}_title` as keyof About, e.target.value)}/><FormField required multiline label="توضیحات" value={about[`card_${number}_text` as keyof About] || ""} onChange={(e) => aboutField(`card_${number}_text` as keyof About, e.target.value)}/></div></fieldset>)}
      </> : <>
        <FormField multiline label="متن تماس با ما" value={contact.text || ""} onChange={(e) => contactField("text", e.target.value)}/>
        <FormField multiline label="آدرس" value={contact.address || ""} onChange={(e) => contactField("address", e.target.value)}/>
        <div className="grid gap-4 sm:grid-cols-2"><FormField label="تلفن" dir="ltr" value={contact.phone || ""} onChange={(e) => contactField("phone", e.target.value)}/><FormField label="موبایل" dir="ltr" value={contact.mobile || ""} onChange={(e) => contactField("mobile", e.target.value)}/></div>
        <div className="grid gap-4 sm:grid-cols-2"><FormField label="ایمیل" dir="ltr" type="email" value={contact.email || ""} onChange={(e) => contactField("email", e.target.value)}/><FormField label="ساعات پاسخ‌گویی" value={contact.hours || ""} onChange={(e) => contactField("hours", e.target.value)}/></div>
        <FormField label="لینک موقعیت روی نقشه" dir="ltr" type="url" placeholder="لینک بلد، نشان یا Google Maps" value={contact.map_url || ""} onChange={(e) => contactField("map_url", e.target.value)}/>
        <p className="text-xs text-gray-500">موقعیت را در بلد، نشان یا Google Maps باز کنید و لینک اشتراک‌گذاری آن را اینجا قرار دهید.</p>
        <div className="grid gap-4 sm:grid-cols-3"><FormField label="لینک اینستاگرام" dir="ltr" type="url" value={contact.instagram || ""} onChange={(e) => contactField("instagram", e.target.value)}/><FormField label="لینک تلگرام" dir="ltr" type="url" value={contact.telegram || ""} onChange={(e) => contactField("telegram", e.target.value)}/><FormField label="لینک واتساپ" dir="ltr" type="url" value={contact.whatsapp || ""} onChange={(e) => contactField("whatsapp", e.target.value)}/></div>
      </>}
      <button disabled={busy} className="rounded-xl bg-[#4A220E] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "در حال ذخیره..." : "ذخیره"}</button>
    </div>
  </form>;
}
