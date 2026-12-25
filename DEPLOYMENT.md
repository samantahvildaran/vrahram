# استقرار ورهرام

## نیازمندی‌ها

- PHP 8.3+ با افزونه‌های Laravel، MySQL 8+، Composer 2، Node.js 22+
- Document root بک‌اند روی `vrahram-backend/public`
- HTTPS اجباری در production

## Backend

1. فایل `.env` را از `.env.example` بسازید و `APP_KEY`، اطلاعات MySQL، آدرس Customer App و اطلاعات ملی پیامک را وارد کنید.
2. رمز Super Admin را فقط در environment با `VRAHRAM_SUPER_ADMIN_PASSWORD` تنظیم کنید.
3. اجرا: `composer install --no-dev --optimize-autoloader`، سپس `php artisan migrate --force` و `php artisan db:seed --force`.
4. cache: `php artisan config:cache` و `php artisan route:cache`.
5. queue worker دائمی: `php artisan queue:work database --sleep=2 --tries=3 --timeout=120`. در shared host آن را هر دقیقه با cron و `queue:work --stop-when-empty` اجرا کنید.
6. scheduler cron: `php artisan schedule:run` هر دقیقه.

## Frontendها

- Panel: مقدار `VITE_API_BASE_URL=/api` و سپس `npm ci && npm run build`؛ محتوای `dist` منتشر شود.
- Customer App: مقدار `VITE_API_BASE_URL=/api` و سپس `npm ci && npm run build`؛ routing باید fallback به `index.html` داشته باشد.

## Backup و Restore

- روزانه `mysqldump --single-transaction --routines --triggers` و نگهداری رمزنگاری‌شده خارج از سرور اصلی.
- حداقل ۷ نسخه روزانه و ۴ نسخه هفتگی نگهداری شود.
- restore ابتدا روی محیط staging تمرین شود؛ سپس maintenance mode، restore، `php artisan migrate --force` و smoke test انجام شود.

## Shared Host و VPS

نسخه اولیه با MySQL و database queue روی shared host قابل اجرا است، مشروط به cron. هنگام افزایش تولید سریال یا استعلام، برنامه و queue worker به VPS منتقل شوند؛ دیتابیس می‌تواند جداگانه منتقل شود. Redis فقط پس از مشاهده bottleneck واقعی اضافه شود.

## Release Checklist

- `php artisan test`
- `npm audit --omit=dev` و `npm run build` در هر دو frontend
- تست ورود Super Admin، ایجاد محصول/Batch، اجرای queue، چاپ QR، استعلام معتبر/نامعتبر، agency isolation و پشتیبانی
- بررسی HTTPS، CORS، headers امنیتی، `APP_DEBUG=false` و عدم وجود credential در repository
