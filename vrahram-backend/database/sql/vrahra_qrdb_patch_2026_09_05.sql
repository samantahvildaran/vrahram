-- Vrahram production delta, 2026-09-05
-- Compared against vrahra_qrdb.sql (exported 2026-09-05 06:29).
-- Select the target database in phpMyAdmin before importing this file.
-- Additive and rerunnable. No customer/order/payment/settings records are replaced.
-- MySQL DDL commits automatically. Keep a fresh backup before importing.
SET NAMES utf8mb4;

SET @vrahram_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'shipping_province'),
  'SELECT 1',
  'ALTER TABLE `orders` ADD COLUMN `shipping_province` varchar(100) NULL AFTER `recipient_mobile`'
);
PREPARE vrahram_patch FROM @vrahram_sql;
EXECUTE vrahram_patch;
DEALLOCATE PREPARE vrahram_patch;

SET @vrahram_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'shipping_city'),
  'SELECT 1',
  'ALTER TABLE `orders` ADD COLUMN `shipping_city` varchar(100) NULL AFTER `shipping_province`'
);
PREPARE vrahram_patch FROM @vrahram_sql;
EXECUTE vrahram_patch;
DEALLOCATE PREPARE vrahram_patch;

SET @vrahram_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'shipping_postal_code'),
  'SELECT 1',
  'ALTER TABLE `orders` ADD COLUMN `shipping_postal_code` varchar(10) NULL AFTER `shipping_city`'
);
PREPARE vrahram_patch FROM @vrahram_sql;
EXECUTE vrahram_patch;
DEALLOCATE PREPARE vrahram_patch;

SET @vrahram_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'shipping_plaque'),
  'SELECT 1',
  'ALTER TABLE `orders` ADD COLUMN `shipping_plaque` varchar(20) NULL AFTER `shipping_address`'
);
PREPARE vrahram_patch FROM @vrahram_sql;
EXECUTE vrahram_patch;
DEALLOCATE PREPARE vrahram_patch;

SET @vrahram_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'shipping_unit'),
  'SELECT 1',
  'ALTER TABLE `orders` ADD COLUMN `shipping_unit` varchar(20) NULL AFTER `shipping_plaque`'
);
PREPARE vrahram_patch FROM @vrahram_sql;
EXECUTE vrahram_patch;
DEALLOCATE PREPARE vrahram_patch;

SET @vrahram_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vrahram_customers' AND COLUMN_NAME = 'national_code_hash'),
  'SELECT 1',
  'ALTER TABLE `vrahram_customers` ADD COLUMN `national_code_hash` char(64) NULL AFTER `mobile`'
);
PREPARE vrahram_patch FROM @vrahram_sql;
EXECUTE vrahram_patch;
DEALLOCATE PREPARE vrahram_patch;

SET @vrahram_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vrahram_customers' AND COLUMN_NAME = 'national_code_encrypted'),
  'SELECT 1',
  'ALTER TABLE `vrahram_customers` ADD COLUMN `national_code_encrypted` text NULL AFTER `national_code_hash`'
);
PREPARE vrahram_patch FROM @vrahram_sql;
EXECUTE vrahram_patch;
DEALLOCATE PREPARE vrahram_patch;

SET @vrahram_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'buyer_national_code_encrypted'),
  'SELECT 1',
  'ALTER TABLE `orders` ADD COLUMN `buyer_national_code_encrypted` text NULL AFTER `recipient_mobile`'
);
PREPARE vrahram_patch FROM @vrahram_sql;
EXECUTE vrahram_patch;
DEALLOCATE PREPARE vrahram_patch;

SET @vrahram_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vrahram_customers' AND INDEX_NAME = 'vrahram_customers_national_code_hash_unique'),
  'SELECT 1',
  'ALTER TABLE `vrahram_customers` ADD UNIQUE INDEX `vrahram_customers_national_code_hash_unique` (`national_code_hash`)'
);
PREPARE vrahram_patch FROM @vrahram_sql;
EXECUTE vrahram_patch;
DEALLOCATE PREPARE vrahram_patch;

START TRANSACTION;
INSERT INTO `access_permissions` (`key`, `name`, `created_at`, `updated_at`)
SELECT 'orders.view', 'مشاهده سفارش‌ها', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `access_permissions` WHERE `key` = 'orders.view');

INSERT INTO `access_permissions` (`key`, `name`, `created_at`, `updated_at`)
SELECT 'orders.update', 'تغییر وضعیت سفارش‌ها', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `access_permissions` WHERE `key` = 'orders.update');

INSERT INTO `access_permission_role` (`access_permission_id`, `access_role_id`)
SELECT p.id, r.id FROM `access_permissions` p CROSS JOIN `access_roles` r
WHERE r.slug = 'admin' AND p.`key` IN ('orders.view', 'orders.update')
AND NOT EXISTS (
  SELECT 1 FROM `access_permission_role` existing
  WHERE existing.access_permission_id = p.id AND existing.access_role_id = r.id
);

-- Register only the three migrations fulfilled by this patch.
SET @vrahram_batch = (SELECT COALESCE(MAX(batch), 0) + 1 FROM migrations);
INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_09_03_000002_add_structured_shipping_fields_to_orders', @vrahram_batch
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_09_03_000002_add_structured_shipping_fields_to_orders');

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_09_04_000001_add_national_code_to_customers_and_orders', @vrahram_batch
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_09_04_000001_add_national_code_to_customers_and_orders');

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_09_05_000001_add_order_permissions', @vrahram_batch
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_09_05_000001_add_order_permissions');

COMMIT;

SELECT migration, batch FROM migrations WHERE migration IN (
 '2026_09_03_000002_add_structured_shipping_fields_to_orders',
 '2026_09_04_000001_add_national_code_to_customers_and_orders',
 '2026_09_05_000001_add_order_permissions'
) ORDER BY migration;
