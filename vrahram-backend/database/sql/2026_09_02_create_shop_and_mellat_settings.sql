-- MySQL 8+ - فروشگاه، سفارش، پرداخت و تنظیمات بانک ملت
ALTER TABLE `products`
  ADD COLUMN `price` BIGINT UNSIGNED NOT NULL DEFAULT 0 AFTER `description`,
  ADD COLUMN `stock_quantity` INT UNSIGNED NOT NULL DEFAULT 0 AFTER `price`,
  ADD COLUMN `is_sellable` TINYINT(1) NOT NULL DEFAULT 0 AFTER `stock_quantity`,
  ADD INDEX `products_is_sellable_index` (`is_sellable`);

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
('payment.mellat.test_mode', JSON_EXTRACT('true','$'), 0, NOW(), NOW()),
('payment.mellat.terminal_id', JSON_QUOTE(''), 0, NOW(), NOW()),
('payment.mellat.username', JSON_QUOTE(''), 0, NOW(), NOW()),
('payment.mellat.wsdl_url', JSON_QUOTE('https://bpm.shaparak.ir/pgwchannel/services/pgw?wsdl'), 0, NOW(), NOW()),
('payment.mellat.gateway_url', JSON_QUOTE('https://bpm.shaparak.ir/pgwchannel/startpay.mellat'), 0, NOW(), NOW()),
('payment.mellat.callback_url', JSON_QUOTE('https://api.vrahram.com/api/payments/mellat/callback'), 0, NOW(), NOW()),
('sms.order_paid_pattern', JSON_QUOTE(''), 0, NOW(), NOW())
ON DUPLICATE KEY UPDATE `value`=VALUES(`value`),`updated_at`=NOW();
-- payment.mellat.password باید از پنل ثبت شود تا با Crypt لاراول رمزنگاری گردد؛ رمز خام در SQL نگهداری نمی‌شود.
