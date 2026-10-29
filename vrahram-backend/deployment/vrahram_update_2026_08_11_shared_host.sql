-- Vrahram update for restricted shared-host MySQL users
-- Does NOT read information_schema and can be executed in phpMyAdmin.
-- Take a backup first. Run this file instead of vrahram_update_2026_08_11.sql.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `product_features` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'active',
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `product_features_title_unique` (`title`),
  KEY `product_features_status_index` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_feature_values` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` BIGINT UNSIGNED NOT NULL,
  `product_feature_id` BIGINT UNSIGNED NOT NULL,
  `value` TEXT NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `product_feature_values_product_id_product_feature_id_unique` (`product_id`, `product_feature_id`),
  KEY `product_feature_values_product_feature_id_foreign` (`product_feature_id`),
  CONSTRAINT `product_feature_values_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `product_feature_values_product_feature_id_foreign` FOREIGN KEY (`product_feature_id`) REFERENCES `product_features` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_images` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` BIGINT UNSIGNED NOT NULL,
  `path` VARCHAR(255) NOT NULL,
  `alt` VARCHAR(255) NULL DEFAULT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `product_images_is_featured_index` (`is_featured`),
  KEY `product_images_product_id_sort_order_index` (`product_id`, `sort_order`),
  CONSTRAINT `product_images_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_workshops` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `code` VARCHAR(64) NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `product_workshops_code_unique` (`code`),
  KEY `product_workshops_status_index` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- These three statements must be run once. They are required to connect a product to a workshop.
-- If phpMyAdmin reports a duplicate-column/index/constraint error, that exact item already exists; skip that statement.
ALTER TABLE `products` ADD COLUMN `product_workshop_id` BIGINT UNSIGNED NULL;
ALTER TABLE `products` ADD INDEX `products_product_workshop_id_status_index` (`product_workshop_id`, `status`);
ALTER TABLE `products`
  ADD CONSTRAINT `products_product_workshop_id_foreign`
  FOREIGN KEY (`product_workshop_id`) REFERENCES `product_workshops` (`id`) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS `homepage_slides` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `image_path` VARCHAR(255) NOT NULL,
  `link` VARCHAR(255) NULL DEFAULT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'active',
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `homepage_slides_status_index` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- Prevent Laravel from trying to execute the same migrations later.
SET @migration_batch = COALESCE((SELECT MAX(`batch`) FROM `migrations`), 0) + 1;
INSERT IGNORE INTO `migrations` (`migration`, `batch`) VALUES
  ('2026_08_11_000010_add_product_features_and_images', @migration_batch),
  ('2026_08_11_000011_create_product_workshops', @migration_batch),
  ('2026_08_11_000012_create_homepage_content_tables', @migration_batch);

SELECT
  (SELECT COUNT(*) FROM `product_features`) >= 0 AS `product_features_ok`,
  (SELECT COUNT(*) FROM `product_feature_values`) >= 0 AS `product_feature_values_ok`,
  (SELECT COUNT(*) FROM `product_images`) >= 0 AS `product_images_ok`,
  (SELECT COUNT(*) FROM `product_workshops`) >= 0 AS `product_workshops_ok`,
  (SELECT COUNT(*) FROM `homepage_slides`) >= 0 AS `homepage_slides_ok`;
