import { safeRichText } from "@/utils/richText";
import { useEffect, useState } from "react";
import { BadgeCheck, MapPin, ScanLine, ShieldCheck } from "lucide-react";
import { api } from "@/api/client";
import { OptimizedImage } from "@/components/common/OptimizedImage";
import { card, shimmer } from "@/components/ui/ui.styles";

export function ContentPage({ page }: { page: "about" | "contact" }) {
  const [content, setContent] = useState<any>();
  const [error, setError] = useState("");
  useEffect(() => {
    setContent(undefined);
    setError("");
    api<any>(`/app/content/${page}`)
      .then(setContent)
      .catch((e) => setError(e.message));
  }, [page]);
  const title = page === "about" ? "درباره ما" : "تماس با ما";
  if (error)
    return (
      <section className={`${card} mx-auto max-w-3xl text-rose-600`}>
        {error}
      </section>
    );
  if (content === undefined)
    return (
      <section className={`${card} mx-auto max-w-3xl animate-pulse`}>
        <div className={`${shimmer} h-7 w-32`} />
        <div className={`${shimmer} mt-6 h-28 w-full`} />
      </section>
    );
  if (page === "about") {
    const legacyText = typeof content === "string" ? content : "";
    const about = typeof content === "object" && content ? content : {};
    const defaultAboutText =
      "ورهرام با هدف ایجاد اطمینان و شفافیت در بازار طلا و مصنوعات ارزشمند شکل گرفته است. ما با پیوند تجربه فعالان این صنعت و راهکارهای نوین اصالت‌سنجی، تلاش می‌کنیم مسیر انتخاب و خرید محصول را برای مشتریان ساده‌تر و مطمئن‌تر کنیم.\n\nتمام محصولات ثبت‌شده در سامانه ورهرام دارای اطلاعات شفاف و قابل بررسی هستند. شبکه نمایندگان رسمی ما نیز در نقاط مختلف کشور آماده راهنمایی و ارائه خدمات به مشتریان است.";
    const config = {
      hero_image_url: about.hero_image_url || "/about-hero.png",
      hero_eyebrow: about.hero_eyebrow || "داستان ورهرام",
      hero_title: about.hero_title || "اصالت، فراتر از یک نشان",
      hero_subtitle:
        about.hero_subtitle ||
        "همراهی مطمئن برای شناخت، انتخاب و اصالت‌سنجی محصولات طلا",
      section_eyebrow: about.section_eyebrow || "درباره ورهرام",
      section_title: about.section_title || "اعتماد، شفافیت و کیفیت",
      body: about.body || legacyText || defaultAboutText,
      cards: [
        [
          ShieldCheck,
          about.card_1_title || "اصالت قابل اعتماد",
          about.card_1_text ||
            "امکان بررسی اطلاعات محصول و اطمینان از ثبت آن در سامانه ورهرام.",
        ],
        [
          BadgeCheck,
          about.card_2_title || "شبکه نمایندگان رسمی",
          about.card_2_text ||
            "دسترسی به اطلاعات نمایندگان معتبر و فعال در سراسر کشور.",
        ],
        [
          ScanLine,
          about.card_3_title || "اطلاعات شفاف محصول",
          about.card_3_text ||
            "نمایش مشخصات، ویژگی‌ها و اطلاعات سازنده برای انتخابی آگاهانه.",
        ],
      ] as const,
    };
    return (
      <article className="mx-auto max-w-5xl">
        <header className="relative min-h-[300px] overflow-hidden rounded-[30px] border border-[#E8DCCB] shadow-xl shadow-[#35170A]/10 sm:min-h-[390px]">
          <div className="absolute inset-0">
            <OptimizedImage
              src={config.hero_image_url}
              alt={config.hero_title}
              eager
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-l from-[#35170A]/90 via-[#35170A]/55 to-transparent" />
          <div className="relative flex min-h-[300px] max-w-xl flex-col justify-end p-7 text-white sm:min-h-[390px] sm:p-11">
            <p className="text-sm font-bold text-[#E9C95D]">
              {config.hero_eyebrow}
            </p>
            <h1 className="mt-2 text-4xl font-black sm:text-5xl">
              {config.hero_title}
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-8 text-[#F5EBD8] sm:text-base">
              {config.hero_subtitle}
            </p>
          </div>
        </header>
        <section
          className={`${card} relative z-10 mx-auto -mt-7 max-w-4xl sm:-mt-10`}
        >
          <p className="text-sm font-bold text-[#8A641B]">
            {config.section_eyebrow}
          </p>
          <h2 className="mt-1 text-2xl font-black sm:text-3xl">
            {config.section_title}
          </h2>
          {about.body_format === "html" ? <div className="rich-text mt-5 text-sm leading-9 text-[#665746] sm:text-base" dangerouslySetInnerHTML={{__html:safeRichText(config.body,true)}} /> : <p className="mt-5 whitespace-pre-line text-sm leading-9 text-[#665746] sm:text-base">{config.body}</p>}
        </section>
        <section className="mt-7 grid gap-4 md:grid-cols-3">
          {config.cards.map(([Icon, cardTitle, cardText]) => (
            <div key={cardTitle} className={card}>
              <Icon className="text-[#B18C2F]" size={30} />
              <h3 className="mt-4 font-black">{cardTitle}</h3>
              <p className="mt-2 text-sm leading-7 text-[#796957]">
                {cardText}
              </p>
            </div>
          ))}
        </section>
      </article>
    );
  }
  const contact = {
    text: "برای دریافت راهنمایی، پیگیری خدمات و ارتباط با مجموعه ورهرام از راه‌های زیر با ما در تماس باشید.",
    address: "تهران، خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۱۲۳",
    phone: "021-88776655",
    mobile: "09121234567",
    email: "info@vrahram.com",
    hours: "شنبه تا چهارشنبه، ساعت ۹ تا ۱۷",
    map_url: "https://maps.google.com/maps?q=35.7575,51.4090&z=15&output=embed",
    instagram: "https://instagram.com/vrahram",
    telegram: "https://t.me/vrahram",
    whatsapp: "https://wa.me/989121234567",
    ...(content && typeof content === "object" ? content : {}),
  };
  const rows = [
    ["آدرس", contact.address],
    ["تلفن ثابت", contact.phone],
    ["شماره همراه", contact.mobile],
    ["ایمیل", contact.email],
    ["ساعات پاسخ‌گویی", contact.hours],
  ].filter(([, value]) => value);
  const socialLinks = [
    ["اینستاگرام", contact.instagram],
    ["تلگرام", contact.telegram],
    ["واتساپ", contact.whatsapp],
  ].filter(([, value]) => value);
  const rawMapUrl = String(contact.map_url || "").trim();
  let mapCoordinates: [number, number] | undefined;
  if (rawMapUrl) {
    try {
      const parsedMapUrl = new URL(rawMapUrl);
      const decodedUrl = decodeURIComponent(rawMapUrl);
      const atMatch = decodedUrl.match(
        /@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/,
      );
      const pairValue =
        parsedMapUrl.searchParams.get("q") ||
        parsedMapUrl.searchParams.get("query") ||
        parsedMapUrl.searchParams.get("ll") ||
        parsedMapUrl.searchParams.get("center");
      const pairMatch = pairValue?.match(
        /(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/,
      );
      const baladDestination = parsedMapUrl.searchParams.get("destination");
      const baladMatch = baladDestination?.match(
        /(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,2}(?:\.\d+)?)/,
      );
      const latitudeValue =
        parsedMapUrl.searchParams.get("latitude") ||
        parsedMapUrl.searchParams.get("lat");
      const longitudeValue =
        parsedMapUrl.searchParams.get("longitude") ||
        parsedMapUrl.searchParams.get("lng") ||
        parsedMapUrl.searchParams.get("lon");
      if (parsedMapUrl.hostname.endsWith("balad.ir") && baladMatch)
        mapCoordinates = [Number(baladMatch[2]), Number(baladMatch[1])];
      else if (atMatch)
        mapCoordinates = [Number(atMatch[1]), Number(atMatch[2])];
      else if (pairMatch)
        mapCoordinates = [Number(pairMatch[1]), Number(pairMatch[2])];
      else if (latitudeValue && longitudeValue)
        mapCoordinates = [Number(latitudeValue), Number(longitudeValue)];
    } catch {
      /* لینک نامعتبر در رابط کاربری گزارش می‌شود. */
    }
  }
  if (!mapCoordinates && !rawMapUrl) {
    const legacyLatitude = Number(contact.latitude);
    const legacyLongitude = Number(contact.longitude);
    if (Number.isFinite(legacyLatitude) && Number.isFinite(legacyLongitude))
      mapCoordinates = [legacyLatitude, legacyLongitude];
  }
  const [mapLatitude, mapLongitude] = mapCoordinates || [0, 0];
  const hasMap = Boolean(
    mapCoordinates &&
    Number.isFinite(mapLatitude) &&
    Number.isFinite(mapLongitude),
  );
  const mapUrl = hasMap
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${mapLongitude - 0.015}%2C${mapLatitude - 0.01}%2C${mapLongitude + 0.015}%2C${mapLatitude + 0.01}&layer=mapnik&marker=${mapLatitude}%2C${mapLongitude}`
    : "";
  return (
    <article className="mx-auto max-w-5xl">
      <section className={`${card} overflow-hidden !p-0`}>
        <div className="bg-[#35170A] px-6 py-8 text-white sm:px-10">
          <p className="text-sm font-bold text-[#E9C95D]">همراه شما هستیم</p>
          <h1 className="mt-1 text-3xl font-black sm:text-4xl">{title}</h1>
          {contact.text && (
            <p className="mt-4 max-w-2xl whitespace-pre-line text-sm leading-8 text-[#EADDBF]">
              {contact.text}
            </p>
          )}
        </div>
        <div className="grid gap-0 lg:grid-cols-2">
          <div className="p-6 sm:p-8">
            <h2 className="text-lg font-black">اطلاعات ارتباطی</h2>
            <div className="mt-3 divide-y divide-[#E8DCCB]">
              {rows.map(([label, value]) => (
                <div key={String(label)} className="flex gap-5 py-4 text-sm">
                  <strong className="w-28 shrink-0 text-[#8A641B]">
                    {label}
                  </strong>
                  <span
                    dir={
                      ["تلفن ثابت", "شماره همراه", "ایمیل"].includes(
                        String(label),
                      )
                        ? "ltr"
                        : "rtl"
                    }
                    className="text-[#665746]"
                  >
                    {value}
                  </span>
                </div>
              ))}
            </div>
            {socialLinks.length > 0 && (
              <div className="mt-6">
                <h2 className="text-lg font-black">شبکه‌های اجتماعی</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socialLinks.map(([label, url]) => (
                    <a
                      key={String(label)}
                      href={String(url)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl border border-[#D9B541]/40 bg-[#F7F0E5] px-4 py-2.5 text-sm font-bold text-[#6F4C0E] transition hover:bg-[#D9B541] hover:text-[#35170A]"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="min-h-[340px] border-t border-[#E8DCCB] bg-[#F1E6D5] lg:border-r lg:border-t-0">
            {hasMap ? (
              <div className="relative h-full min-h-[340px]">
                <iframe
                  title="موقعیت دفتر ورهرام روی نقشه"
                  src={mapUrl}
                  className="h-full min-h-[340px] w-full border-0"
                  loading="lazy"
                />
                {rawMapUrl && (
                  <a
                    href={rawMapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute bottom-4 left-4 rounded-xl bg-[#35170A] px-4 py-2 text-xs font-bold text-white shadow-lg"
                  >
                    مسیریابی در نقشه
                  </a>
                )}
              </div>
            ) : (
              <div className="flex h-full min-h-[340px] items-center justify-center p-8 text-center text-sm text-[#796957]">
                <div>
                  <MapPin className="mx-auto mb-3 text-[#B18C2F]" size={36} />
                  <p>لینک واردشده مختصات قابل تشخیص ندارد.</p>
                  <p className="mt-2 text-xs">
                    لینک کامل موقعیت را از نقشه کپی کنید.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
