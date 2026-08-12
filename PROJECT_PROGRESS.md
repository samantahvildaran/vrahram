# پیشرفت توسعه ورهرام

آخرین به‌روزرسانی: 2026-08-09
وضعیت: پیاده‌سازی چهار فاز کامل؛ QA بصری مرورگر و ارسال زنده پیامک نیازمند محیط خارجی

## ساختار نهایی

- `vrahram-backend` — Laravel REST API / MySQL / Sanctum / Database Queue
- `vrahram-panel` — پنل یکپارچه مدیر و نمایندگی / React + Vite + TypeScript
- `vrahram-app` — اپ جدید مشتری / React + Vite + TypeScript / Mobile-first
- فونت: IRANYekan
- پیامک: ملی پیامک

## Phase 0 تا Phase 3 — Foundation

- [x] Audit اولیه، برند ورهرام و اسکلت RTL
- [x] Sanctum authentication، نقش‌ها و مجوزهای granular
- [x] Super Admin bypass صریح و تست‌شده
- [x] server-side agency isolation
- [x] حذف ۲۵ migration قدیمی و ساخت migrationهای تمیز Domain ورهرام
- [x] اجرای migrationها روی `vrahram_db`
- [x] Seed idempotent نقش‌ها، مجوزها و Super Admin

## Phase 4 — Core Management

- [x] Product CRUD، status، search، filter، pagination
- [x] Product Category CRUD و قواعد حذف امن
- [x] Agency CRUD، status و agency-user management
- [x] Customer CRUD، list و details/history contract
- [x] Backend permission enforcement برای هر action
- [x] server-side agency scope و تست cross-agency
- [x] Panel UI با Field، Dropdown، Checkbox، Modal، Tooltip و Toast سفارشی
- [x] حذف `confirm()`، native dropdown و `react-hot-toast` از UI فعال
- [x] Dark Mode برای empty/error/table/form stateها
- [x] route hierarchy مستقل:
  - `/products/list`
  - `/products/new`
  - `/products/categories/list`
  - `/products/categories/new`
- [x] Active State بدون فعال‌شدن هم‌زمان دو زیرمنو

## Phase 5 — Production Core

- [x] lifecycle سری تولید: draft → generating → generated → active/blocked
- [x] Batch CRUD و Panel UI
- [x] تولید async با Database Queue، transaction و chunkهای ۵۰۰تایی
- [x] حداکثر یک میلیون سریال در Batch با عدم بارگیری یک‌جای dataset
- [x] serial number تصادفی مستقل از verification token
- [x] token تصادفی ۲۵۶‌بیتی، hash یکتا برای lookup و ciphertext برای چاپ مجدد
- [x] collision handling و unique constraints
- [x] فعال‌سازی، مسدودسازی و لغو سریال
- [x] فعال/مسدودسازی Batch با propagation تراکنشی
- [x] استعلام عمومی QR token و شماره سریال
- [x] پاسخ‌های valid/invalid/inactive/blocked/revoked با اطلاعات حداقلی
- [x] پاسخ HTTP یکنواخت ضد enumeration
- [x] ثبت Verification Log برای هر تلاش
- [x] counter، last verification و suspicious detection
- [x] rate limiting عمومی
- [x] Panel UI سری تولید، سریال، logs و suspicious cases
- [x] QR print UI و محدودیت ۲۰۰۰ رکورد در هر درخواست
- [x] `EXPLAIN` lookup سریال/token: constant lookup از unique index، بدون scan

## Phase 6 — Customer App، Support و SMS

- [x] حذف کامل active hotel flow و بازسازی Customer App از صفر
- [x] هویت فارسی «ورهرام» و UI اختصاصی gold/brown/ivory
- [x] Home، Products list و Product details
- [x] QR Scanner واقعی با دوربین و `BarcodeDetector` + fallback دستی
- [x] استعلام دستی و صفحات نتیجه معتبر/نامعتبر/مشکوک
- [x] ثبت‌نام، ورود throttled، profile و verification history
- [x] پشتیبانی آنلاین: create/history/reply و ownership enforcement
- [x] Panel UI اپراتور پشتیبانی با lifecycle و reply
- [x] MeliPayamak service، pattern، timeout، error handling و `sms_logs`
- [x] credentialها فقط از environment؛ بدون mock-success در runtime
- [x] تست integration ملی پیامک با HTTP fake و بررسی عدم log شدن password
- [x] Customer notifications schema/API/UI
- [x] read-state مستقل هر مشتری برای اعلان عمومی و خصوصی + ownership test
- [x] خروج امن از حساب مشتری و علامت‌گذاری تعاملی اعلان خوانده‌شده
- [x] جلوگیری از اتصال سریال متعلق به مشتری دیگر به تیکت پشتیبانی
- [x] تطبیق ارسال Pattern با قرارداد رسمی ملی پیامک و تشخیص صحیح error codeهای مثبت/منفی
- [!] BLOCKED تست ارسال زنده SMS — credential و pattern واقعی ملی پیامک در محیط موجود تنظیم نشده است.

## Phase 7 — Dashboard، Reports، Hardening، Cleanup و Readiness

- [x] Admin dashboard و Agency-scoped aggregates
- [x] گزارش تولید، استعلام و نمایندگی بدون N+1
- [x] Panel UI گزارش‌های RTL و خوانا
- [x] مدیریت کاربران پنل، نقش‌ها، مجوزها و تنظیمات
- [x] تنظیمات عمومی، پیامک، امنیت و Activity Logs با permission مستقل
- [x] audit middleware برای mutationهای مدیریتی
- [x] Security headers: nosniff، frame deny، referrer، permissions و CSP
- [x] login throttling و verification throttling
- [x] validation، mass-assignment allowlist و IDOR/ownership tests
- [x] production config/route cache verification
- [x] `npm audit --omit=dev`: صفر vulnerability در هر دو frontend
- [x] حذف route/controller/model/service/seederهای CRM قدیمی Backend
- [x] حذف ۵۹ فایل legacy پنل
- [x] حذف ۷۲ فایل hotel/room/booking/payment اپ مشتری
- [x] حذف dependencyهای legacy و redundant Vite plugin
- [x] Deployment، Queue، Backup/Restore، Shared Host و VPS documentation
- [x] seed مجدد و بررسی واقعی Super Admin/password/role
- [x] smoke test واقعی Login و CORS روی Backend در حال اجرا
- [x] رفع خطای قدیمی `cache.store` در startup؛ `AppServiceProvider` فاقد resolve زودهنگام cache است
- [x] فیلتر بازه تاریخ گزارش استعلام در Backend و Panel
- [x] نمایش کامل مکالمه و پاسخ اپراتور در جزئیات تیکت Panel
- [x] جلوگیری از نشت verification log نامعتبر سراسری/نمایندگی دیگر در Dashboard و Reports نمایندگی
- [x] رمزنگاری مقدار تنظیمات حساس در دیتابیس و عدم بازگرداندن آن از API
- [x] تولید فوری سریال در محیط local بدون نیاز به Queue worker؛ production همچنان Database Queue امن دارد
- [x] پردازش واقعی دو Job معوق و تأیید Batchهای ۳٬۰۰۰ و ۶۰ تایی با وضعیت «تولیدشده»
- [x] نام فارسی برای تمام سطوح دسترسی seed و نمایش گریدی/گروه‌بندی‌شده در نقش‌ها
- [x] حذف رنگ‌های آبی باقی‌مانده از Checkbox، Dropdown، Modal، Toast و Login پنل
- [x] بازطراحی فهرست سریال‌ها: کارت‌های منظم RTL، برچسب وضعیت فارسی و فیلتر خوانا
- [x] یکسان‌سازی Customer App با API جدید `/api` و حذف کامل prefix قدیمی `/api/v1`
- [x] پاسخ فارسی سراسری برای خطای مسیر، method، اعتبارسنجی و احراز هویت API
- [x] چیدمان نتیجه استعلام: عنوان سمت راست، مقدار سمت چپ و سریال با جهت LTR مستقل
- [x] Tooltip سفارشی و قابل‌مشاهده برای دسته‌های Rail منو و Active State دقیق برای مسیرهای هم‌نام
- [x] اعتبارسنجی دقیق و unique constraint برای شماره/ایمیل نمایندگی و شماره، ایمیل و نام‌کاربری کاربران پنل و نمایندگی
- [x] رفع loop درخواست دوربین در اسکنر QR؛ فقط یک درخواست و یک پیام خطا برای هر ورود به صفحه
- [x] مقصد QR چاپی به Customer App مستقل متصل شد: local `5173` و پنل `5174` با portهای قطعی
- [x] Layout اپ مشتری flex-column شد تا Footer در همه صفحات به پایین viewport بچسبد
- [x] Customer App به PWA قابل‌نصب تبدیل شد: manifest، Service Worker، آیکن و حالت standalone
- [x] لوگوی ورهرام در Rail پنل به شکل دایره‌ای با قاب طلایی نمایش داده می‌شود
- [x] رفع خطای MySQL گزارش تولید با جایگزینی alias رزروشده `generated`
- [x] ترجمه فارسی وضعیت تیکت‌های پشتیبانی در پنل و Customer App
- [x] بازطراحی گزارش‌ها با ستون‌های وسط‌چین، جداکننده خط‌چین، label فارسی و فیلتر تاریخ شمسی
- [x] لاگ فعالیت‌های فارسی و خوانا: عنوان عملیاتی، کاربر، تاریخ شمسی و IP بدون نام فنی Controller
- [x] رفع تبدیل فیلتر تاریخ شمسی گزارش؛ سال چهاررقمی کامل به بازه میلادی Backend تبدیل می‌شود
- [x] نمایش ستاره برای فیلدهای الزامی و یکدست‌سازی ردیف جست‌وجو/فیلتر در Light و Dark mode
- [x] بازطراحی خروجی چاپ QR با قالب A4، کارت‌های برش‌دار، شناسه خوانا و حذف کامل UI پنل در print mode؛ صفحه‌بندی واقعی Browser Print با سربرگ و شماره صفحه، انتخاب استاندارد ۱۲تایی یا فشرده ۲۰تایی در هر برگ (تا ۲٬۰۰۰ سریال در هر خروجی)
- [x] صفحه ورود پنل با Light/Dark theme سراسری هماهنگ شد؛ رنگ‌های آبی حذف، زمینه و کارت طلایی/قهوه‌ای یکدست و کلید تغییر تم افزوده شد
- [x] Backend test suite: مسیر QR چاپی و گزارش production سازگار با MySQL با تست مستقل پوشش داده شد
- [x] Panel production build
- [x] Customer App production build
- [!] BLOCKED QA بصری خودکار دسکتاپ/موبایل — هیچ Browser متصلی در runtime ابزار موجود نبود. Source، screenshot ارسالی، TypeScript و production builds بررسی شده‌اند.

## اطلاعات ورود اصلی

- Username: `zagrosrayan`
- Password: `98009800`
- Role: `super_admin`

Seeder در production با متغیرهای `VRAHRAM_SUPER_ADMIN_*` قابل override است. رمز فقط به‌صورت hash ذخیره می‌شود.

## وضعیت نهایی Verification

- Backend: PASS — 26 tests, 128 assertions
- Panel: PASS — 95 modules، JS 343.67 kB / gzip 103.58 kB
- Customer App: PASS — JS 256.88 kB / gzip 82.34 kB
- Panel production dependency audit: PASS — 0 vulnerabilities
- Customer App production dependency audit: PASS — 0 vulnerabilities
- Migrations: PASS — 8 migration جدید اجرا شده
- Queue: `database`؛ در production اجرای worker/cron الزامی است
- Login smoke test: PASS — token، نقش Super Admin و مجوز `*`
- CORS preflight: PASS — 204 برای Origin پنل

## اسناد

- `DEPLOYMENT.md` — استقرار، Queue worker، backup/restore، shared host و VPS
- `.env.example` — متغیرهای production، ملی پیامک و Super Admin

## NEXT AGENT START HERE

## Admin / Agency Isolation Refactor

- [x] Admin frontend namespace
- [x] Agency frontend namespace
- [x] Admin API namespace
- [x] Agency API namespace
- [x] Role/context route guards
- [x] Role-based login redirect
- [ ] Admin Sidebar context
- [ ] Agency Sidebar context
- [x] Agency server-side scope
- [ ] Cross-agency tests
- [x] API client migration
- [x] Obsolete route cleanup
- [ ] Laravel tests pass
- [x] Panel build passes
- [x] Route audit passes

وضعیت فعلی: namespaceهای جدید فعال هستند و build پنل PASS است. پیش از اتمام این Refactor، تمام تست‌های Feature که هنوز `/api/vrahram/*` را صدا می‌زنند باید به context درست مهاجرت داده شوند و Sidebar نمایندگی به config مستقل نهایی تبدیل شود.

پیاده‌سازی فازها تمام شده است. فقط دو verification خارجی باقی است:

1. پس از اتصال Browser، مسیرهای Panel و Customer App را در desktop/mobile و light/dark به‌صورت بصری بررسی و مورد QA را `[x]` کنید.
2. پس از تنظیم `MELIPAYAMAK_USERNAME`، `MELIPAYAMAK_PASSWORD` و `MELIPAYAMAK_OTP_PATTERN`، یک OTP واقعی ارسال و delivery/reference را در `sms_logs` تأیید کنید.

تنظیم تولید سریال: local بدون worker تولید را فوری انجام می‌دهد. در production مقدار `VRAHRAM_BATCH_GENERATION_ASYNC=true` است و worker باید مطابق `DEPLOYMENT.md` دائمی باشد.

Dev serverها را Codex اجرا نکند؛ کاربر آن‌ها را مدیریت می‌کند.

## Customer Home / Content Improvements

- [x] Compact Hero slider
- [x] Slider previous/next controls
- [x] Slider indicators
- [x] Remove three old cards below Hero
- [x] Latest products replaces old three-card section
- [x] Latest products uses real API
- [x] Products link to details
- [x] Iran agency map
- [x] Active agency locations from API
- [x] Responsive agency section
- [x] Public active-agencies API
- [x] About Us admin management
- [x] About Us customer page
- [x] Contact Us admin management
- [x] Contact Us customer page
- [x] Customer navigation updates
- [x] Customer App build passes
- [x] Panel build passes if changed
- [ ] Backend tests pass if changed

### Agent Handoff

- تغییرات Customer App: `vrahram-app/src/App.tsx` — اسلایدر کم‌ارتفاع با کنترل، محصولات جدید از `GET /api/app/products?per_page=4`، نمایندگان، و routeهای `/agencies`، `/about` و `/contact`.
- تغییرات Backend: migration `2026_08_12_000014_add_public_location_fields_to_agencies.php` اجرا شد؛ فیلدهای `province`، `city` و `phone` به نمایندگی افزوده شد. APIهای جدید `GET /api/app/agencies` (فقط نمایندگی فعال و داده عمومی) و `GET /api/app/content/{about|contact}` هستند.
- تغییرات Panel: `src/pages/content/PublicContentPage.tsx` و منو/routeهای محتوای «درباره ما» و «تماس با ما»؛ فرم نمایندگی اکنون موقعیت، تلفن و آدرس را مدیریت می‌کند.
- Verification: build اپ مشتری PASS؛ build پنل PASS؛ migration PASS؛ syntax و route audit Backend PASS. `php artisan test` فعلاً PASS نیست: ۱۹ تست قدیمی هنوز endpoint حذف‌شده‌ی `/api/vrahram/*` را صدا می‌زنند و باید در کار باقی‌مانده‌ی Admin/Agency Isolation Refactor به `/api/admin/*` یا `/api/agency/*` مهاجرت کنند.
- اولین کار باقی‌مانده: مهاجرت testهای قدیمیِ namespace `/api/vrahram/*` طبق context ادمین/نمایندگی و اجرای مجدد کل suite.
