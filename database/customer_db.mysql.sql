CREATE DATABASE IF NOT EXISTS customer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE customer_db;

CREATE TABLE IF NOT EXISTS customers (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(120),
    address VARCHAR(255) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO customers (id, full_name, phone, email, address) VALUES
    (1, 'Nguyen An', '0912345678', 'an@example.com', 'Quan 1, TP Ho Chi Minh'),
    (2, 'Le Chi', '0901234567', 'chi@example.com', 'Hai Chau, Da Nang'),
    (3, 'Vo Ha', '0911223344', 'ha@example.com', 'Ninh Kieu, Can Tho'),
    (4, 'Bui Lam', '0922334455', 'lam@example.com', 'Ba Dinh, Ha Noi'),
    (5, 'Dang Nam', '0944556677', 'nam@example.com', 'Bien Hoa, Dong Nai')
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name), email = VALUES(email), address = VALUES(address);
