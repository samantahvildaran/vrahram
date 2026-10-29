-- MySQL 8+
-- تنظیمات اولیه پیامک و امنیت
INSERT INTO `settings` (`key`, `value`, `is_sensitive`, `created_at`, `updated_at`) VALUES
('sms.test_mode', JSON_EXTRACT('true', '$'), 0, NOW(), NOW()),
('sms.username', JSON_QUOTE(''), 0, NOW(), NOW()),
('sms.endpoint', JSON_QUOTE('https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber'), 0, NOW(), NOW()),
('sms.otp_pattern', JSON_QUOTE(''), 0, NOW(), NOW()),
('security.admin_login_attempts', JSON_EXTRACT('5', '$'), 0, NOW(), NOW()),
('security.customer_login_attempts', JSON_EXTRACT('5', '$'), 0, NOW(), NOW()),
('security.block_minutes', JSON_EXTRACT('5', '$'), 0, NOW(), NOW())
ON DUPLICATE KEY UPDATE `value` = VALUES(`value`), `updated_at` = NOW();

-- رمز سرویس پیامک باید از پنل و به‌صورت رمزنگاری‌شده ثبت شود؛
-- رمز خام عمداً داخل فایل SQL قرار داده نشده است.
