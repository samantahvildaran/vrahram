# بسته انتشار نهایی ورهرام

تاریخ آماده‌سازی: ۱۴۰۵/۰۵/۲۰ (2026-08-11)

## محتوای بسته‌ها

- `backend-patch.zip`: فقط فایل‌های تغییرکرده backend؛ مسیرها از ریشه پروژه Laravel حفظ شده‌اند.
- `panel-build.zip`: خروجی production پنل مدیریت از پوشه `dist`.
- `app-build.zip`: خروجی production اپ مشتری از پوشه `dist`.
- `database-migrations.zip`: migrationهای مراحل ویژگی، تصویر، کارگاه و اسلاید صفحه اصلی.
- `vrahram_update_2026_08_11.sql`: نسخه SQL مستقیم همان تغییرات برای اجرا در phpMyAdmin.
- `vrahram_update_2026_08_11_shared_host.sql`: نسخه سازگار با هاست اشتراکی که به `information_schema` نیاز ندارد.

## ترتیب انتشار

1. از فایل‌ها و دیتابیس production نسخه پشتیبان تهیه کنید.
2. محتوای `backend-patch.zip` را در ریشه backend جایگزین کنید. فایل `.env.example` فقط مرجع است و نباید جایگزین `.env` شود.
3. برای به‌روزرسانی دیتابیس فقط یکی از دو روش زیر را انتخاب کنید:

   - روش Laravel: اجرای `php artisan migrate --force`
   - روش phpMyAdmin در هاست اشتراکی: اجرای کامل `vrahram_update_2026_08_11_shared_host.sql`

   فایل SQL رکورد migrationها را نیز ثبت می‌کند؛ پس بعد از اجرای موفق آن، Laravel همان migrationها را دوباره اجرا نخواهد کرد.

4. در ریشه backend دستورات پاک‌سازی cache را اجرا کنید:

```bash
php artisan optimize:clear
php artisan storage:link
php artisan config:cache
php artisan route:cache
```

5. محتوای `panel-build.zip` را در document root پنل و محتوای `app-build.zip` را در document root اپ مشتری جایگزین کنید.
6. دسترسی نوشتن PHP به `storage/app/public/products` و `storage/app/public/homepage` بررسی شود.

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
