-- MySQL 8+ - تثبیت آدرس بازگشت بانک ملت برای دیتابیس‌های موجود
INSERT INTO `settings` (`key`, `value`, `is_sensitive`, `created_at`, `updated_at`)
VALUES (
  'payment.mellat.callback_url',
  JSON_QUOTE('https://api.vrahram.com/api/payments/mellat/callback'),
  0,
  NOW(),
  NOW()
)
ON DUPLICATE KEY UPDATE
  `value` = VALUES(`value`),
  `is_sensitive` = 0,
  `updated_at` = NOW();
