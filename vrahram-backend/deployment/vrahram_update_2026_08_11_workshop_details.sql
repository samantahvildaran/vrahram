-- Add workshop contact details.
-- Run once in phpMyAdmin after the previous Vrahram database update.
-- Take a database backup before execution.

ALTER TABLE `product_workshops`
  ADD COLUMN `address` TEXT NULL AFTER `name`,
  ADD COLUMN `contact_phone` VARCHAR(30) NULL AFTER `address`,
  ADD COLUMN `manager_name` VARCHAR(255) NULL AFTER `contact_phone`,
  MODIFY COLUMN `code` VARCHAR(64) NULL;

SET @migration_batch = COALESCE((SELECT MAX(`batch`) FROM `migrations`), 0) + 1;
INSERT IGNORE INTO `migrations` (`migration`, `batch`)
VALUES ('2026_08_11_000013_add_details_to_product_workshops', @migration_batch);

SELECT `name`, `address`, `contact_phone`, `manager_name`
FROM `product_workshops`
LIMIT 1;
