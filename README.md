# ورهرام (VRAHRAM)

سامانه اصالت کالا، فروش و مدیریت نمایندگی برای برند ورهرام. پروژه از سه بخش اصلی تشکیل شده است: API لاراول، پنل مدیر و نمایندگی، و اپ مشتری برای مشاهده محصول، خرید و استعلام QR.

## امکانات

### اپ مشتری (`vrahram-app`)

- صفحه اصلی، فهرست محصولات و جزئیات محصول
- سبد خرید، ثبت سفارش و پرداخت از درگاه ملت
- فهرست نمایندگی‌ها روی نقشه ایران
- استعلام اصالت با اسکن QR یا ورود شماره سریال
- ثبت‌نام و ورود مشتری، پروفایل، تاریخچه استعلام، سفارش‌ها، اعلان و پشتیبانی
- صفحات درباره ما و تماس با ما
- نصب به‌صورت PWA

### پنل مدیریت و نمایندگی (`vrahram-panel`)

- داشبورد مدیر و داشبورد محدود به نمایندگی
- مدیریت محصول، دسته‌بندی، ویژگی و کارگاه
- مدیریت نمایندگی و کاربران نمایندگی
- مدیریت مشتری و سفارش
- ایجاد سری تولید، تولید سریال، چاپ QR و تغییر وضعیت سریال
- گزارش استعلام و موارد مشکوک
- پشتیبانی، گزارش‌ها، نقش‌ها و سطح دسترسی
- تنظیمات عمومی، پیامک، امنیت و پرداخت
- جداسازی داده نمایندگی در سمت سرور

### بک‌اند (`vrahram-backend`)

- Laravel REST API با Sanctum
- نقش‌ها و مجوزهای جزئی
- تولید سریال و توکن QR
- صف دیتابیس برای تولید دسته‌ای سریال
- پیامک ملی پیامک برای OTP
- ثبت لاگ استعلام و تشخیص استعلام مشکوک

## پشته فناوری

| بخش | فناوری |
| --- | --- |
| اپ مشتری | React 19، TypeScript، Vite، Tailwind CSS 4، React Router |
| پنل | React 19، TypeScript، Vite، Tailwind CSS 4، React Router |
| بک‌اند | PHP 8.3+، Laravel 13، Sanctum |
| پایگاه داده | MySQL |
| پیامک | ملی پیامک |
| پرداخت | درگاه به‌پرداخت ملت |

## ساختار مخزن

```text
vrahram/
  vrahram-app/         اپ مشتری، پورت محلی 5173
  vrahram-panel/       پنل مدیر و نمایندگی، پورت محلی 5174
  vrahram-backend/     API لاراول
  DEPLOYMENT.md        راهنمای استقرار
  FINAL_RELEASE.md     نکات انتشار
```

## پیش‌نیازها

- Node.js 22 یا جدیدتر
- PHP 8.3 یا جدیدتر
- Composer 2
- MySQL 8 یا جدیدتر
- برای پیامک واقعی: حساب ملی پیامک
- برای پرداخت واقعی: ترمینال به‌پرداخت ملت

## راه‌اندازی محلی

### 1. بک‌اند

```bash
cd vrahram-backend
copy .env.example .env
composer install
php artisan key:generate
```

در `vrahram-backend/.env` این موارد را تنظیم کنید:

- اتصال MySQL
- آدرس اپ مشتری و پنل
- رمز Super Admin در `VRAHRAM_SUPER_ADMIN_PASSWORD`
- در صورت نیاز، اطلاعات ملی پیامک

سپس:

```bash
php artisan migrate --seed
php artisan serve
```

API به‌صورت پیش‌فرض روی `http://localhost:8000` بالا می‌آید.

ورود پنل با نام کاربری Super Admin انجام می‌شود. نام کاربری پیش‌فرض در `.env.example` آمده است. رمز را فقط در `.env` قرار دهید.

برای تولید سریال در محیط واقعی، worker صف را هم اجرا کنید:

```bash
php artisan queue:work database --sleep=2 --tries=3 --timeout=120
```

### 2. اپ مشتری

```bash
cd vrahram-app
copy .env.example .env
npm install
npm run dev
```

اپ روی `http://localhost:5173` اجرا می‌شود.

### 3. پنل

```bash
cd vrahram-panel
copy .env.example .env
npm install
npm run dev
```

پنل روی `http://localhost:5174` اجرا می‌شود.

## متغیرهای محیطی

### بک‌اند

| متغیر | کاربرد |
| --- | --- |
| `APP_URL` | آدرس عمومی API |
| `VRAHRAM_CUSTOMER_URL` | آدرس اپ مشتری |
| `VRAHRAM_PANEL_URL` | آدرس پنل |
| `CORS_ALLOWED_ORIGINS` | مبدأهای مجاز فرانت |
| `DB_*` | اتصال MySQL |
| `VRAHRAM_SUPER_ADMIN_USERNAME` | نام کاربری مدیر کل |
| `VRAHRAM_SUPER_ADMIN_PASSWORD` | رمز مدیر کل |
| `VRAHRAM_SUPER_ADMIN_MOBILE` | موبایل مدیر کل |
| `MELIPAYAMAK_TEST_MODE` | حالت آزمایشی پیامک |
| `MELIPAYAMAK_USERNAME` | نام کاربری ملی پیامک |
| `MELIPAYAMAK_PASSWORD` | رمز ملی پیامک |
| `MELIPAYAMAK_OTP_PATTERN` | کد الگوی OTP |
| `VRAHRAM_BATCH_GENERATION_ASYNC` | تولید ناهمگام سریال |

### فرانت‌ها

| متغیر | کاربرد |
| --- | --- |
| `VITE_API_BASE_URL` | آدرس API، معمولاً `http://localhost:8000/api` در محیط محلی |
| `VITE_API_MEDIA_URL` | آدرس فایل‌های media در صورت نیاز |

مقادیر واقعی را فقط در `.env` بگذارید.

## مسیرهای اصلی

### اپ مشتری

| مسیر | صفحه |
| --- | --- |
| `/` | خانه |
| `/products` | محصولات |
| `/cart` | سبد خرید |
| `/verify` | استعلام اصالت |
| `/scanner` | اسکن QR |
| `/agencies` | نمایندگی‌ها |
| `/auth` | ورود و ثبت‌نام |
| `/orders` | سفارش‌ها |
| `/support` | پشتیبانی |

### پنل مدیر

| مسیر | صفحه |
| --- | --- |
| `/admin/dashboard` | داشبورد |
| `/admin/products/list` | محصولات |
| `/admin/agencies/list` | نمایندگی‌ها |
| `/admin/production/batches` | سری‌های تولید |
| `/admin/production/serials` | سریال‌ها |
| `/admin/production/print` | چاپ QR |
| `/admin/orders` | سفارش‌ها |
| `/admin/verifications` | استعلام‌ها |
| `/admin/settings/payment` | تنظیمات پرداخت |

کاربر نمایندگی بعد از ورود به مسیرهای `/agency/...` هدایت می‌شود و فقط داده همان نمایندگی را می‌بیند.

## API

مسیرهای عمومی نمونه:

| Method | Path | توضیح |
| --- | --- | --- |
| POST | `/api/login/send-otp` | ارسال کد ورود پنل |
| POST | `/api/verify/token` | استعلام با توکن QR |
| POST | `/api/verify/serial` | استعلام با شماره سریال |
| GET | `/api/app/products` | فهرست محصولات اپ |
| POST | `/api/app/login` | ورود مشتری |
| POST | `/api/payments/mellat/callback` | بازگشت از درگاه ملت |

مسیرهای مدیر با پیشوند `/api/admin` و مسیرهای نمایندگی با پیشوند `/api/agency` هستند. فهرست کامل در `vrahram-backend/routes/api.php` است.

درخواست‌های محافظت‌شده به این هدر نیاز دارند:

```http
Authorization: Bearer <token>
Accept: application/json
```

## ساخت نسخه Production

بک‌اند:

```bash
cd vrahram-backend
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan db:seed --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
```

Document root باید روی `vrahram-backend/public` باشد.

اپ مشتری و پنل:

```bash
npm ci
npm run build
```

خروجی هر فرانت در پوشه `dist` همان پروژه ساخته می‌شود. برای مسیرهای React باید fallback به `index.html` فعال باشد.

جزئیات استقرار، صف، پشتیبان‌گیری و چک‌لیست انتشار در `DEPLOYMENT.md` آمده است.

## تست

```bash
cd vrahram-backend
php artisan test
```

برای فرانت‌ها:

```bash
npm run lint
npm run build
```

## امنیت

- فایل‌های `.env` و dump دیتابیس را داخل مخزن نگذارید.
- رمز Super Admin، پیامک و درگاه پرداخت را فقط در محیط سرور تنظیم کنید.
- بعد از نصب، رمز مدیر کل را عوض کنید.
- در production مقدار `APP_DEBUG=false` باشد و HTTPS فعال شود.
- پشتیبان دیتابیس را خارج از سرور اصلی نگه دارید.
