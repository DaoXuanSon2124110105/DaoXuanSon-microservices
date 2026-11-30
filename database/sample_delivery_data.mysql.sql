-- Run after Delivery Service has started once and created its tables.
-- Sample customer IDs (1-5) are provided by Customer Service seed data.
USE delivery_db;

INSERT INTO delivery_orders
    (id, tracking_code, customer_id, sender_name, sender_phone, sender_address,
     receiver_name, receiver_phone, receiver_address, shipping_fee, cod_amount,
     total_weight, status, note, created_at, updated_at)
VALUES
    (90001, 'VC2601010000001001', 1, 'Nguyen An', '0912345678', 'Quan 1, TP Ho Chi Minh', 'Tran Binh', '0987654321', 'Thu Duc, TP Ho Chi Minh', 25000, 150000, 1.20, 'PENDING', 'Goi de vo', NOW(), NOW()),
    (90002, 'VC2601010000001002', 2, 'Le Chi', '0901234567', 'Hai Chau, Da Nang', 'Pham Dung', '0934567890', 'Son Tra, Da Nang', 30000, 0, 2.50, 'ASSIGNED', 'Giao gio hanh chinh', NOW(), NOW()),
    (90003, 'VC2601010000001003', 3, 'Vo Ha', '0911223344', 'Ninh Kieu, Can Tho', 'Do Khoa', '0977889900', 'Cai Rang, Can Tho', 35000, 420000, 3.00, 'IN_TRANSIT', NULL, NOW(), NOW()),
    (90004, 'VC2601010000001004', 4, 'Bui Lam', '0922334455', 'Ba Dinh, Ha Noi', 'Ngo Minh', '0966554433', 'Cau Giay, Ha Noi', 28000, 0, 0.75, 'DELIVERED', 'Da giao tan tay', NOW(), NOW()),
    (90005, 'VC2601010000001005', 5, 'Dang Nam', '0944556677', 'Bien Hoa, Dong Nai', 'Ho Oanh', '0955667788', 'Thu Dau Mot, Binh Duong', 45000, 200000, 5.00, 'PENDING', NULL, NOW(), NOW());

INSERT INTO delivery_items (id, delivery_order_id, item_name, quantity, weight, declared_value)
VALUES
    (90001, 90001, 'Hop qua', 1, 1.20, 150000),
    (90002, 90002, 'Thiet bi gia dung', 1, 2.50, 800000),
    (90003, 90003, 'Sach va tai lieu', 3, 3.00, 420000),
    (90004, 90004, 'Quan ao', 2, 0.75, 350000),
    (90005, 90005, 'Thiet bi dien tu', 1, 5.00, 2000000);

INSERT INTO tracking_events (id, delivery_order_id, status, location, description, event_time)
VALUES
    (90001, 90001, 'PENDING', 'Quan 1, TP Ho Chi Minh', 'Da tiep nhan don hang', NOW()),
    (90002, 90002, 'ASSIGNED', 'Hai Chau, Da Nang', 'Don hang da duoc phan cong', NOW()),
    (90003, 90003, 'IN_TRANSIT', 'Ben xe Mien Tay', 'Don hang dang tren duong giao', NOW()),
    (90004, 90004, 'DELIVERED', 'Cau Giay, Ha Noi', 'Giao hang thanh cong', NOW()),
    (90005, 90005, 'PENDING', 'Bien Hoa, Dong Nai', 'Da tiep nhan don hang', NOW());
