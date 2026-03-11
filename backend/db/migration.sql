-- =======================================================
-- Migration: Create products table with soft delete support
-- =======================================================

CREATE DATABASE IF NOT EXISTS products_db;
USE products_db;

CREATE TABLE IF NOT EXISTS products (
  id          INT           NOT NULL AUTO_INCREMENT,
  name        VARCHAR(255)  NOT NULL,
  description TEXT,
  price       DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  stock       INT           NOT NULL DEFAULT 0,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at  DATETIME      DEFAULT NULL,
  PRIMARY KEY (id)
);

-- =======================================================
-- Trigger: Prevent restoring a product that was soft-deleted
--          more than 30 days ago.
--
-- Fires BEFORE an UPDATE on the products table.
-- If the incoming value for deleted_at is NULL (restore attempt)
-- AND the stored deleted_at is older than 30 days, the trigger
-- raises an error and blocks the UPDATE.
-- =======================================================

DROP TRIGGER IF EXISTS prevent_restore_old_deleted;

DELIMITER $$

CREATE TRIGGER prevent_restore_old_deleted
BEFORE UPDATE ON products
FOR EACH ROW
BEGIN
  -- A restore attempt sets deleted_at back to NULL
  IF NEW.deleted_at IS NULL AND OLD.deleted_at IS NOT NULL THEN
    -- Block if the deletion happened more than 30 days ago
    IF OLD.deleted_at < (NOW() - INTERVAL 30 DAY) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot restore: product was deleted more than 30 days ago.';
    END IF;
  END IF;
END$$

DELIMITER ;
