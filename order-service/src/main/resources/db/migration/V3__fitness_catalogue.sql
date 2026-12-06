-- FitGear: the shop sells gym / fitness / sport products.
-- Products get a category and an optional list of sizes; an order line remembers the chosen size.
-- Existing ids are kept (Postman and JMeter use ids 1 and 2, both without sizes). Old orders are not
-- affected: order_items keeps its own copy of the product name and price.

ALTER TABLE products ADD COLUMN category VARCHAR(20);
-- Comma-separated allowed sizes, e.g. 'S,M,L,XL'. NULL = one size, the customer does not choose.
ALTER TABLE products ADD COLUMN sizes VARCHAR(100);

UPDATE products SET name = 'Tạ tay bọc cao su 5 kg', description = 'Cặp 2 quả, tay cầm nhám chống trơn',
       price = 450000, image_url = '/img/products/dumbbell-5kg.png', category = 'EQUIPMENT', sizes = NULL
 WHERE id = '00000000-0000-4000-8000-000000000001';
UPDATE products SET name = 'Bình nước thể thao 1 L', description = 'Nhựa Tritan không BPA, nắp bật một tay',
       price = 150000, image_url = '/img/products/bottle-1l.png', category = 'ACCESSORIES', sizes = NULL
 WHERE id = '00000000-0000-4000-8000-000000000002';
UPDATE products SET name = 'Áo thun tập gym thoáng khí', description = 'Vải co giãn 4 chiều, thấm hút mồ hôi nhanh',
       price = 250000, image_url = '/img/products/training-tee.png', category = 'APPAREL', sizes = 'S,M,L,XL'
 WHERE id = '00000000-0000-4000-8000-000000000003';
UPDATE products SET name = 'Quần short chạy bộ 2 lớp', description = 'Lớp lót bó bên trong, túi khoá kéo sau lưng',
       price = 290000, image_url = '/img/products/running-shorts.png', category = 'APPAREL', sizes = 'S,M,L,XL'
 WHERE id = '00000000-0000-4000-8000-000000000004';
UPDATE products SET name = 'Giày chạy bộ đệm êm', description = 'Đế EVA êm chân, mũ giày dệt thoáng khí',
       price = 1490000, image_url = '/img/products/running-shoes.png', category = 'FOOTWEAR', sizes = '39,40,41,42,43,44'
 WHERE id = '00000000-0000-4000-8000-000000000005';
UPDATE products SET name = 'Giày tập gym đế bằng', description = 'Đế cao su phẳng, bám sàn khi squat và deadlift',
       price = 1190000, image_url = '/img/products/training-shoes.png', category = 'FOOTWEAR', sizes = '39,40,41,42,43,44'
 WHERE id = '00000000-0000-4000-8000-000000000006';
UPDATE products SET name = 'Găng tay tập gym có quấn cổ tay', description = 'Da tổng hợp, lòng bàn tay đệm silicon',
       price = 220000, image_url = '/img/products/gym-gloves.png', category = 'ACCESSORIES', sizes = 'S,M,L,XL'
 WHERE id = '00000000-0000-4000-8000-000000000007';
UPDATE products SET name = 'Thảm tập yoga TPE 6 mm', description = '183 x 61 cm, hai mặt chống trượt',
       price = 390000, image_url = '/img/products/yoga-mat.png', category = 'EQUIPMENT', sizes = NULL
 WHERE id = '00000000-0000-4000-8000-000000000008';

INSERT INTO products (id, name, description, price, image_url, category, sizes) VALUES
    ('00000000-0000-4000-8000-000000000009', 'Bộ dây kháng lực 5 mức', '5 dây kèm tay cầm, quai cổ chân và túi đựng',
     320000, '/img/products/resistance-bands.png', 'EQUIPMENT', NULL),
    ('00000000-0000-4000-8000-000000000010', 'Dây nhảy tốc độ', 'Cáp thép bọc nhựa, chỉnh được độ dài',
     120000, '/img/products/jump-rope.png', 'EQUIPMENT', NULL),
    ('00000000-0000-4000-8000-000000000011', 'Áo bra thể thao nữ', 'Nâng đỡ vừa, mút đệm tháo rời',
     320000, '/img/products/sports-bra.png', 'APPAREL', 'S,M,L'),
    ('00000000-0000-4000-8000-000000000012', 'Đai lưng tập tạ', 'Da PU bản 10 cm, khoá cài kim loại',
     450000, '/img/products/lifting-belt.png', 'ACCESSORIES', 'S,M,L,XL');

ALTER TABLE products ALTER COLUMN category SET NOT NULL;
ALTER TABLE products ADD CONSTRAINT ck_products_category
    CHECK (category IN ('APPAREL', 'FOOTWEAR', 'EQUIPMENT', 'ACCESSORIES'));
CREATE INDEX ix_products_category ON products (category);

-- Size chosen for the line; NULL for one-size products and for orders placed before this migration.
ALTER TABLE order_items ADD COLUMN size VARCHAR(10);
