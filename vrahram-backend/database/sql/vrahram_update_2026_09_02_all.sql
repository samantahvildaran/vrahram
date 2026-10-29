-- Vrahram consolidated update - 2026-09-02 - MySQL 8+
-- قبل از اجرا از دیتابیس نسخه پشتیبان تهیه کنید. این فایل فقط یک‌بار اجرا شود.
START TRANSACTION;

ALTER TABLE `products`
  ADD COLUMN `price` BIGINT UNSIGNED NOT NULL DEFAULT 0 AFTER `description`,
  ADD COLUMN `stock_quantity` INT UNSIGNED NOT NULL DEFAULT 0 AFTER `price`,
  ADD COLUMN `is_sellable` TINYINT(1) NOT NULL DEFAULT 0 AFTER `stock_quantity`,
  ADD INDEX `products_is_sellable_index` (`is_sellable`);

-- فعال‌سازی آزمایشی خرید برای محصولات فعال فعلی؛ مقادیر از پنل قابل ویرایش‌اند.
UPDATE `products`
SET `price` = 10000000,
    `stock_quantity` = 10,
    `is_sellable` = 1
WHERE `status` = 'active';

CREATE TABLE `orders` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, `customer_id` BIGINT UNSIGNED NOT NULL,
  `order_number` VARCHAR(32) NOT NULL, `status` VARCHAR(20) NOT NULL DEFAULT 'pending', `payment_status` VARCHAR(20) NOT NULL DEFAULT 'unpaid',
  `subtotal` BIGINT UNSIGNED NOT NULL, `total` BIGINT UNSIGNED NOT NULL, `recipient_name` VARCHAR(255) NOT NULL,
  `recipient_mobile` VARCHAR(20) NOT NULL, `shipping_address` TEXT NOT NULL, `notes` TEXT NULL, `paid_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NULL, `updated_at` TIMESTAMP NULL, PRIMARY KEY (`id`), UNIQUE KEY `orders_order_number_unique` (`order_number`),
  KEY `orders_status_index` (`status`), KEY `orders_payment_status_index` (`payment_status`),
  CONSTRAINT `orders_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `vrahram_customers` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `order_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, `order_id` BIGINT UNSIGNED NOT NULL, `product_id` BIGINT UNSIGNED NOT NULL,
  `product_name` VARCHAR(255) NOT NULL, `product_sku` VARCHAR(64) NOT NULL, `unit_price` BIGINT UNSIGNED NOT NULL,
  `quantity` INT UNSIGNED NOT NULL, `line_total` BIGINT UNSIGNED NOT NULL, `created_at` TIMESTAMP NULL, `updated_at` TIMESTAMP NULL,
  PRIMARY KEY (`id`), CONSTRAINT `order_items_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `payments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, `order_id` BIGINT UNSIGNED NOT NULL, `provider` VARCHAR(30) NOT NULL DEFAULT 'mellat',
  `status` VARCHAR(20) NOT NULL DEFAULT 'initiated', `amount` BIGINT UNSIGNED NOT NULL, `bank_order_id` BIGINT UNSIGNED NOT NULL,
  `ref_id` VARCHAR(100) NULL, `sale_reference_id` VARCHAR(100) NULL, `res_code` VARCHAR(20) NULL, `card_holder_pan` VARCHAR(32) NULL,
  `raw_response` JSON NULL, `paid_at` TIMESTAMP NULL, `created_at` TIMESTAMP NULL, `updated_at` TIMESTAMP NULL,
  PRIMARY KEY (`id`), UNIQUE KEY `payments_bank_order_id_unique` (`bank_order_id`), KEY `payments_status_index` (`status`), KEY `payments_ref_id_index` (`ref_id`),
  CONSTRAINT `payments_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `settings` (`key`,`value`,`is_sensitive`,`created_at`,`updated_at`) VALUES
('general.about',JSON_OBJECT('hero_eyebrow','داستان ورهرام','hero_title','اصالت، فراتر از یک نشان','hero_subtitle','همراهی مطمئن برای شناخت، انتخاب و اصالت‌سنجی محصولات طلا','section_eyebrow','درباره ورهرام','section_title','اعتماد، شفافیت و کیفیت','body',CONCAT('ورهرام با هدف ایجاد اطمینان و شفافیت در بازار طلا و مصنوعات ارزشمند شکل گرفته است. ما با پیوند تجربه فعالان این صنعت و راهکارهای نوین اصالت‌سنجی، تلاش می‌کنیم مسیر انتخاب و خرید محصول را برای مشتریان ساده‌تر و مطمئن‌تر کنیم.',CHAR(10),CHAR(10),'تمام محصولات ثبت‌شده در سامانه ورهرام دارای اطلاعات شفاف و قابل بررسی هستند. شبکه نمایندگان رسمی ما نیز در نقاط مختلف کشور آماده راهنمایی و ارائه خدمات به مشتریان است.'),'card_1_title','اصالت قابل اعتماد','card_1_text','امکان بررسی اطلاعات محصول و اطمینان از ثبت آن در سامانه ورهرام.','card_2_title','شبکه نمایندگان رسمی','card_2_text','دسترسی به اطلاعات نمایندگان معتبر و فعال در سراسر کشور.','card_3_title','اطلاعات شفاف محصول','card_3_text','نمایش مشخصات، ویژگی‌ها و اطلاعات سازنده برای انتخابی آگاهانه.'),0,NOW(),NOW()),
('general.contact',JSON_OBJECT('text','برای دریافت راهنمایی، پیگیری خدمات و ارتباط با مجموعه ورهرام از راه‌های زیر با ما در تماس باشید.','address','تهران، خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۱۲۳','phone','021-88776655','mobile','09121234567','email','info@vrahram.com','hours','شنبه تا چهارشنبه، ساعت ۹ تا ۱۷','map_url','https://maps.google.com/maps?q=35.7575,51.4090&z=15&output=embed','instagram','https://instagram.com/vrahram','telegram','https://t.me/vrahram','whatsapp','https://wa.me/989121234567'),0,NOW(),NOW()),
('general.footer',JSON_OBJECT('text','© ورهرام — سامانه هوشمند اصالت‌سنجی محصولات','url','https://vrahram.com'),0,NOW(),NOW()),
('sms.test_mode',JSON_EXTRACT('true','$'),0,NOW(),NOW()),
('sms.username',JSON_QUOTE(''),0,NOW(),NOW()),
('sms.endpoint',JSON_QUOTE('https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber'),0,NOW(),NOW()),
('sms.otp_pattern',JSON_QUOTE(''),0,NOW(),NOW()),
('sms.order_paid_pattern',JSON_QUOTE(''),0,NOW(),NOW()),
('security.admin_login_attempts',JSON_EXTRACT('5','$'),0,NOW(),NOW()),
('security.customer_login_attempts',JSON_EXTRACT('5','$'),0,NOW(),NOW()),
('security.block_minutes',JSON_EXTRACT('5','$'),0,NOW(),NOW()),
('payment.mellat.test_mode',JSON_EXTRACT('true','$'),0,NOW(),NOW()),
('payment.mellat.terminal_id',JSON_QUOTE(''),0,NOW(),NOW()),
('payment.mellat.username',JSON_QUOTE(''),0,NOW(),NOW()),
('payment.mellat.wsdl_url',JSON_QUOTE('https://bpm.shaparak.ir/pgwchannel/services/pgw?wsdl'),0,NOW(),NOW()),
('payment.mellat.gateway_url',JSON_QUOTE('https://bpm.shaparak.ir/pgwchannel/startpay.mellat'),0,NOW(),NOW()),
('payment.mellat.callback_url',JSON_QUOTE('https://api.vrahram.com/api/payments/mellat/callback'),0,NOW(),NOW())
ON DUPLICATE KEY UPDATE `value`=VALUES(`value`),`is_sensitive`=VALUES(`is_sensitive`),`updated_at`=NOW();

SET @vrahram_migration_batch := (SELECT COALESCE(MAX(`batch`),0)+1 FROM `migrations`);
INSERT IGNORE INTO `migrations` (`migration`,`batch`)
VALUES ('2026_09_02_000001_create_shop_tables',@vrahram_migration_batch);

COMMIT;

-- رمزهای sms.password و payment.mellat.password عمداً در SQL نیستند؛ آن‌ها را از پنل وارد کنید تا رمزنگاری شوند.
