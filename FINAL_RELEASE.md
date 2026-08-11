# بسته انتشار نهایی ورهرام

تاریخ آماده‌سازی: ۱۴۰۵/۰۵/۲۰ (2026-08-11)

## محتوای بسته‌ها

- `backend-patch.zip`: فقط فایل‌های تغییرکرده backend؛ مسیرها از ریشه پروژه Laravel حفظ شده‌اند.
- `panel-build.zip`: خروجی production پنل مدیریت از پوشه `dist`.
- `app-build.zip`: خروجی production اپ مشتری از پوشه `dist`.
- `database-migrations.zip`: migrationهای مراحل ویژگی، تصویر، کارگاه و اسلاید صفحه اصلی.

## ترتیب انتشار

1. از فایل‌ها و دیتابیس production نسخه پشتیبان تهیه کنید.
2. محتوای `backend-patch.zip` را در ریشه backend جایگزین کنید. فایل `.env.example` فقط مرجع است و نباید جایگزین `.env` شود.
3. در ریشه backend دستورات زیر را اجرا کنید:

```bash
php artisan optimize:clear
php artisan migrate --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
```

4. محتوای `panel-build.zip` را در document root پنل و محتوای `app-build.zip` را در document root اپ مشتری جایگزین کنید.
5. دسترسی نوشتن PHP به `storage/app/public/products` و `storage/app/public/homepage` بررسی شود.

## تنظیمات پیامک

حالت آزمایشی:

```dotenv
MELIPAYAMAK_TEST_MODE=true
```

حالت واقعی:

```dotenv
MELIPAYAMAK_TEST_MODE=false
MELIPAYAMAK_USERNAME=
MELIPAYAMAK_PASSWORD=
MELIPAYAMAK_OTP_PATTERN=
```

پس از تغییر `.env`، دستور `php artisan config:cache` دوباره اجرا شود.

## نکته تست جامع

تست‌های اختصاصی قابلیت‌های جدید پاس شده‌اند و build هر دو frontend موفق است. در مجموعه قدیمی Laravel، ۱۸ تست همچنان routeهای منسوخ `/api/vrahram/...` را فراخوانی می‌کنند و دو تست پیامک نیز فرض متفاوتی درباره test mode دارند؛ به همین دلیل گزینه «اجرای تست‌های Laravel» در چک‌لیست کنترل نهایی عمداً باز مانده است.
