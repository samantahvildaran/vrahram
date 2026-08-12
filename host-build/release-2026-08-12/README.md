# بسته انتشار بهبود Home و نمایندگان ورهرام

تاریخ آماده‌سازی: 2026-08-12

## محتوا

- `app-build.zip` — خروجی production اپ مشتری، شامل Home جدید و صفحه نمایندگان.
- `panel-build.zip` — خروجی production پنل، شامل مدیریت استان/شهر نمایندگی و محتوا.
- `backend-patch.zip` — فایل‌های تغییرکرده Backend.
- `database-migrations.zip` — migration افزایشی location نمایندگی.
- `vrahram_update_2026_08_12_agency_locations.sql` — اجرای مستقیم migration در phpMyAdmin.

## ترتیب استقرار

1. ابتدا backup کامل از فایل‌ها و دیتابیس بگیرید.
2. `backend-patch.zip` را در ریشه Backend استخراج کنید.
3. فقط یکی از روش‌های دیتابیس را اجرا کنید:
   - Laravel: `php artisan migrate --force`
   - phpMyAdmin: فایل `vrahram_update_2026_08_12_agency_locations.sql`
4. پس از تغییر Backend اجرا کنید:

```bash
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
```

5. محتویات `panel-build.zip` و `app-build.zip` را در document rootهای مربوطه جایگزین کنید.

