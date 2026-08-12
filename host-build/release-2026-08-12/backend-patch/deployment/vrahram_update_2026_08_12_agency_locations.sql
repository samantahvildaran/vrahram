-- Vrahram agency public-location update
-- Target: MySQL 8+ / MariaDB 10.3+
-- Take a database backup before execution.

ALTER TABLE `agencies`
  ADD COLUMN `province` VARCHAR(100) NULL AFTER `name`,
  ADD COLUMN `city` VARCHAR(100) NULL AFTER `province`,
  ADD COLUMN `phone` VARCHAR(32) NULL AFTER `mobile`,
  ADD INDEX `agencies_province_index` (`province`),
  ADD INDEX `agencies_city_index` (`city`);

SET @migration_batch = COALESCE((SELECT MAX(`batch`) FROM `migrations`), 0) + 1;
INSERT IGNORE INTO `migrations` (`migration`, `batch`)
VALUES ('2026_08_12_000014_add_public_location_fields_to_agencies', @migration_batch);

SELECT `id`, `name`, `province`, `city`, `phone`, `mobile`, `status`
FROM `agencies`
ORDER BY `id` DESC;
