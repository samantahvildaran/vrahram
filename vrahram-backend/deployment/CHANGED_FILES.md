# فهرست فایل‌های قابل انتشار Backend

این فایل بعد از هر مرحله به‌روزرسانی می‌شود. در production فقط فایل‌های همان مرحله به‌همراه migration یا SQL اعلام‌شده بارگذاری شوند.

## تغییرات آماده‌شده تا نقطه بازیابی قبل از مرحله ۲

### فایل‌های تغییرکرده

- `app/Models/Product.php`
- `app/Http/Controllers/Api/ProductController.php`
- `routes/api.php`

### فایل‌های جدید

- `app/Models/ProductFeature.php`
- `app/Models/ProductImage.php`
- `app/Http/Controllers/Api/ProductFeatureController.php`
- `database/migrations/2026_08_11_000010_add_product_features_and_images.php`

### عملیات دیتابیس

```bash
php artisan migrate --force
```

این migration جدول‌های زیر را ایجاد می‌کند:

- `product_features`
- `product_feature_values`
- `product_images`

> فایل‌های بالا مربوط به زیرساخت مراحل ۴ و ۵ هستند و رابط کامل آن‌ها هنوز تکمیل نشده است.

## مرحله ۲ — امنیت ورود و بازیابی رمز

### فایل‌های Backend برای آپلود

- `app/Http/Controllers/Api/AuthController.php`
- `app/Services/MeliPayamakService.php`
- `config/services.php`
- `routes/api.php`
- `.env.example` فقط به‌عنوان نمونه تنظیمات است و نباید جایگزین `.env` سرور شود.

### تنظیمات لازم در `.env` سرور آزمایشی

```dotenv
MELIPAYAMAK_TEST_MODE=true
```

برای اتصال واقعی ملی پیامک:

```dotenv
MELIPAYAMAK_TEST_MODE=false
MELIPAYAMAK_USERNAME=
MELIPAYAMAK_PASSWORD=
MELIPAYAMAK_OTP_PATTERN=
```

بعد از تغییر تنظیمات:

```bash
php artisan config:clear
```

این مرحله migration دیتابیس ندارد.

محدودسازی نهایی ورود در همین `AuthController.php` اعمال شده است: IP پس از ۳ خطا و حساب پس از ۵ خطا، هر دو برای ۵ دقیقه. این محدودسازی فقط ورود جدید را متوقف می‌کند و نشست‌های فعال را حذف نمی‌کند.

### مرحله ۲.۱ — شمارنده پایدار بازیابی رمز

- `app/Http/Controllers/Api/AuthController.php`

فایل تست `tests/Feature/PasswordResetFlowTest.php` برای production لازم نیست. این تغییر migration ندارد. پس از آپلود اجرا شود:

```bash
php artisan optimize:clear
```

کد بازیابی و امکان ارسال مجدد آن سه دقیقه اعتبار دارد. زمان پایان محدودیت در cache سرور نگهداری می‌شود؛ بنابراین Refresh یا بازگشت کاربر محدودیت backend را از بین نمی‌برد.

## مرحله ۳ — مدیریت دسته‌بندی محصولات

### فایل‌های Backend برای آپلود

- `app/Http/Controllers/Api/ProductCategoryController.php`

### فایل تست (برای production لازم نیست)

- `tests/Feature/ProductCategoryManagementTest.php`

این مرحله migration و تغییر دیتابیس ندارد.

## مرحله ۴ — ویژگی‌های محصولات

### فایل‌های Backend برای آپلود

- `app/Models/Product.php`
- `app/Models/ProductFeature.php`
- `app/Http/Controllers/Api/ProductController.php`
- `app/Http/Controllers/Api/ProductFeatureController.php`
- `routes/api.php`
- `database/migrations/2026_08_11_000010_add_product_features_and_images.php`

### فایل تست (برای production لازم نیست)

- `tests/Feature/ProductFeatureManagementTest.php`

### عملیات دیتابیس

```bash
php artisan migrate --force
```

اگر migration شماره `000010` قبلاً برای تصاویر اجرا شده باشد، اجرای مجدد لازم نیست؛ Laravel آن را در جدول `migrations` تشخیص می‌دهد.

## مرحله ۵ — تصاویر و مدیریت کامل محصولات

### فایل‌های Backend برای آپلود

- `app/Models/Product.php`
- `app/Models/ProductImage.php`
- `app/Http/Controllers/Api/ProductController.php`
- `routes/api.php`
- `database/migrations/2026_08_11_000010_add_product_features_and_images.php`

### فایل تست (برای production لازم نیست)

- `tests/Feature/ProductImageManagementTest.php`

### دستورات production

```bash
php artisan migrate --force
php artisan storage:link
php artisan config:clear
```

وب‌سرور باید اجازه نوشتن در `storage/app/public/products` را به کاربر PHP بدهد. اجرای `storage:link` فقط یک‌بار لازم است.

## مرحله ۵.۱ — مدیریت کارگاه‌ها

### فایل‌های Backend برای آپلود

- `app/Models/Product.php`
- `app/Models/ProductWorkshop.php`
- `app/Http/Controllers/Api/ProductController.php`
- `app/Http/Controllers/Api/ProductWorkshopController.php`
- `routes/api.php`
- `database/migrations/2026_08_11_000011_create_product_workshops.php`

### فایل تست (برای production لازم نیست)

- `tests/Feature/ProductWorkshopManagementTest.php`

### دستور production

```bash
php artisan migrate --force
```

Migration جدول `product_workshops` و ستون nullable به نام `product_workshop_id` را در جدول `products` ایجاد می‌کند.

## مرحله ۶ — کاتالوگ اپ مشتری

### فایل‌های Backend برای آپلود

- `app/Http/Controllers/Api/CustomerAppController.php`
- `routes/api.php`

### فایل تست (برای production لازم نیست)

- `tests/Feature/CustomerProductCatalogTest.php`

این مرحله migration جدیدی ندارد، اما به migrationهای `000010` و `000011` وابسته است.

فایل SQL مستقیم همه migrationهای جدید برای phpMyAdmin:

- `deployment/vrahram_update_2026_08_11.sql`
- `deployment/vrahram_update_2026_08_11_shared_host.sql` برای هاست‌هایی که دسترسی `information_schema` را محدود کرده‌اند.
- `deployment/vrahram_update_2026_08_11_workshop_details.sql` برای فیلدهای نام، آدرس، شماره تماس و مسئول کارگاه.

## مرحله ۷ — مدیریت اسلایدهای صفحه اصلی

### فایل‌های Backend برای آپلود

- `app/Http/Controllers/Api/HomepageContentController.php`
- `app/Models/HomepageSlide.php`
- `routes/api.php`
- `database/migrations/2026_08_11_000012_create_homepage_content_tables.php`

### فایل تست (برای production لازم نیست)

- `tests/Feature/HomepageContentManagementTest.php`

### دستورات production

```bash
php artisan migrate --force
php artisan storage:link
php artisan config:clear
php artisan route:clear
```

وب‌سرور باید اجازه نوشتن در `storage/app/public/homepage` را به کاربر PHP بدهد. اجرای `storage:link` فقط یک‌بار لازم است.
