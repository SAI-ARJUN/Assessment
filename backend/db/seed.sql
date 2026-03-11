-- =======================================================
-- Seed Data for products_db.products
-- Run AFTER migration.sql
-- =======================================================

USE products_db;

-- Active products
INSERT INTO products (name, description, price, stock) VALUES
  ('Wireless Mouse',     'Ergonomic wireless mouse with USB receiver', 29.99, 150),
  ('Mechanical Keyboard','Full-size mechanical keyboard, blue switches', 89.99, 75),
  ('USB-C Hub',          '7-in-1 USB-C hub with HDMI and SD card slot',  49.99, 200),
  ('Monitor Stand',      'Adjustable aluminium monitor stand',            39.99, 120),
  ('Webcam HD 1080p',    'Full HD webcam with built-in microphone',       59.99,  90);

-- Soft-deleted product (deleted 5 days ago) – CAN be restored
INSERT INTO products (name, description, price, stock, deleted_at) VALUES
  ('Laptop Sleeve', 'Water-resistant 15-inch laptop sleeve', 19.99, 300,
   NOW() - INTERVAL 5 DAY);

-- Soft-deleted product (deleted 31 days ago) – CANNOT be restored (trigger will block it)
INSERT INTO products (name, description, price, stock, deleted_at) VALUES
  ('Old Headphones', 'Wired over-ear headphones — discontinued', 14.99, 0,
   NOW() - INTERVAL 31 DAY);
