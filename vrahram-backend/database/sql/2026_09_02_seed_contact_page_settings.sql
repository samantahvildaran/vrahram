-- MySQL 8+
-- اطلاعات آزمایشی و قابل ویرایش صفحه «تماس با ما»
INSERT INTO `settings` (`key`, `value`, `is_sensitive`, `created_at`, `updated_at`)
VALUES (
    'general.contact',
    JSON_OBJECT(
        'text', 'برای دریافت راهنمایی، پیگیری خدمات و ارتباط با مجموعه ورهرام از راه‌های زیر با ما در تماس باشید.',
        'address', 'تهران، خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۱۲۳',
        'phone', '021-88776655',
        'mobile', '09121234567',
        'email', 'info@vrahram.com',
        'hours', 'شنبه تا چهارشنبه، ساعت ۹ تا ۱۷',
        'map_url', 'https://maps.google.com/maps?q=35.7575,51.4090&z=15&output=embed',
        'instagram', 'https://instagram.com/vrahram',
        'telegram', 'https://t.me/vrahram',
        'whatsapp', 'https://wa.me/989121234567'
    ),
    0,
    NOW(),
    NOW()
)
ON DUPLICATE KEY UPDATE
    `value` = VALUES(`value`),
    `is_sensitive` = VALUES(`is_sensitive`),
    `updated_at` = NOW();
