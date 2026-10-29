-- MySQL 8+
-- متن قابل ویرایش کپی‌رایت فوتر
INSERT INTO `settings` (`key`, `value`, `is_sensitive`, `created_at`, `updated_at`)
VALUES (
    'general.footer',
    JSON_OBJECT(
        'text', '© ورهرام — سامانه هوشمند اصالت‌سنجی محصولات',
        'url', 'https://vrahram.com'
    ),
    0,
    NOW(),
    NOW()
)
ON DUPLICATE KEY UPDATE
    `value` = VALUES(`value`),
    `is_sensitive` = VALUES(`is_sensitive`),
    `updated_at` = NOW();
