-- KopiNusa Seed Data

INSERT INTO customers (id, name, email, phone, tier, points, total_orders, total_spent, joined_at) VALUES ('cus_01', 'Nadia Pratama', 'nadia.pratama@mail.id', '0812-8890-1122', 'Roaster Club', 840, 24, 1420000, '2024-09-12');
INSERT INTO customers (id, name, email, phone, tier, points, total_orders, total_spent, joined_at) VALUES ('cus_02', 'Raka Wijaya', 'raka.wijaya@studio.co', '0813-4421-9087', 'Gold', 410, 12, 685000, '2024-11-03');
INSERT INTO customers (id, name, email, phone, tier, points, total_orders, total_spent, joined_at) VALUES ('cus_03', 'Sinta Dewi', 'sinta.dewi@gmail.com', '0856-7712-3309', 'Regular', 125, 4, 210000, '2025-01-19');
INSERT INTO customers (id, name, email, phone, tier, points, total_orders, total_spent, joined_at) VALUES ('cus_04', 'Dimas Kusuma', 'dimas.k@work.id', '0811-2233-4455', 'Gold', 520, 15, 890000, '2024-10-25');
INSERT INTO inventory_items (id, sku, name, category, stock, min_stock, unit, cost_per_unit, supplier, last_restocked) VALUES ('inv_01', 'BEAN-GAYO-01', 'Arabica Aceh Gayo (Medium Roast)', 'Coffee Beans', 4200, 1500, 'g', 320, 'Kopi Gayo Mandiri', '2025-02-20T08:30:00Z');
INSERT INTO inventory_items (id, sku, name, category, stock, min_stock, unit, cost_per_unit, supplier, last_restocked) VALUES ('inv_02', 'BEAN-TOR-02', 'Toraja Sapan Espresso Blend', 'Coffee Beans', 6800, 2000, 'g', 290, 'Roastery Nusantara', '2025-02-21T09:00:00Z');
INSERT INTO inventory_items (id, sku, name, category, stock, min_stock, unit, cost_per_unit, supplier, last_restocked) VALUES ('inv_03', 'MILK-FRSH-01', 'Fresh Milk Pasteurized', 'Dairy & Alt', 11500, 4000, 'ml', 24, 'Greenfields Dairy', '2025-02-22T06:45:00Z');
INSERT INTO inventory_items (id, sku, name, category, stock, min_stock, unit, cost_per_unit, supplier, last_restocked) VALUES ('inv_04', 'MILK-OAT-02', 'Barista Oat Milk', 'Dairy & Alt', 2800, 3000, 'ml', 45, 'Oatside Indonesia', '2025-02-19T14:00:00Z');
INSERT INTO inventory_items (id, sku, name, category, stock, min_stock, unit, cost_per_unit, supplier, last_restocked) VALUES ('inv_05', 'SYR-AREN-01', 'Organic Gula Aren Syrup', 'Syrup & Sweetener', 3400, 1000, 'ml', 35, 'Bumi Aren Garut', '2025-02-18T11:20:00Z');
INSERT INTO inventory_items (id, sku, name, category, stock, min_stock, unit, cost_per_unit, supplier, last_restocked) VALUES ('inv_06', 'TEA-MAT-01', 'Uji Ceremonial Matcha Powder', 'Tea & Powder', 420, 500, 'g', 1450, 'Kyoto Tea Import', '2025-02-15T10:00:00Z');
INSERT INTO inventory_items (id, sku, name, category, stock, min_stock, unit, cost_per_unit, supplier, last_restocked) VALUES ('inv_07', 'BAK-CRO-01', 'French Butter Croissant Dough', 'Bakery', 28, 12, 'pcs', 14500, 'Artisan Boulangerie', '2025-02-22T05:30:00Z');
INSERT INTO inventory_items (id, sku, name, category, stock, min_stock, unit, cost_per_unit, supplier, last_restocked) VALUES ('inv_08', 'PKG-CUP-12', 'Paper Cup 12oz + Lid', 'Packaging', 340, 100, 'pcs', 1200, 'EcoPack ID', '2025-02-17T15:10:00Z');
INSERT INTO menu_items (id, sku, name, category, price, available, description, prep_time_min, updated_at) VALUES ('mnu_01', 'ESP-DBL-01', 'Double Espresso', 'Espresso', 26000, 1, '18g Toraja Sapan blend extracted at 9 bar, rich crema with dark chocolate notes.', 3, '2025-02-22T07:00:00Z');
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_01', 'inv_02', 18);
INSERT INTO menu_items (id, sku, name, category, price, available, description, prep_time_min, updated_at) VALUES ('mnu_02', 'SIG-ARN-01', 'Es Kopi Susu Gula Aren', 'Signature Milk', 32000, 1, 'House signature double ristretto, fresh milk, and organic Garut palm sugar.', 4, '2025-02-22T07:00:00Z');
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_02', 'inv_02', 18);
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_02', 'inv_03', 140);
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_02', 'inv_05', 25);
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_02', 'inv_08', 1);
INSERT INTO menu_items (id, sku, name, category, price, available, description, prep_time_min, updated_at) VALUES ('mnu_03', 'MAN-V60-01', 'V60 Pour Over — Aceh Gayo', 'Manual Brew', 38000, 1, 'Clean hand-poured filter coffee with bright citrus, brown sugar, and floral finish.', 6, '2025-02-22T07:00:00Z');
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_03', 'inv_01', 16);
INSERT INTO menu_items (id, sku, name, category, price, available, description, prep_time_min, updated_at) VALUES ('mnu_04', 'SIG-OAT-02', 'Oat Cappuccino', 'Espresso', 36000, 1, 'Silky steamed barista oat milk poured over a double shot of Toraja espresso.', 4, '2025-02-22T07:00:00Z');
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_04', 'inv_02', 18);
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_04', 'inv_04', 150);
INSERT INTO menu_items (id, sku, name, category, price, available, description, prep_time_min, updated_at) VALUES ('mnu_05', 'NON-MAT-01', 'Iced Uji Matcha Oat', 'Non-Coffee', 42000, 1, 'Whisked ceremonial Uji matcha layered over cold barista oat milk.', 4, '2025-02-22T07:00:00Z');
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_05', 'inv_06', 4);
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_05', 'inv_04', 180);
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_05', 'inv_08', 1);
INSERT INTO menu_items (id, sku, name, category, price, available, description, prep_time_min, updated_at) VALUES ('mnu_06', 'PAS-CRO-01', 'French Butter Croissant', 'Pastry', 34000, 1, 'Flaky, golden laminated pastry baked fresh every morning.', 2, '2025-02-22T07:00:00Z');
INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES ('mnu_06', 'inv_07', 1);
INSERT INTO orders (id, order_number, customer_id, customer_name, order_type, table_number, payment_method, status, total_amount, barista, created_at) VALUES ('ord_101', '#KN-1041', 'cus_01', 'Nadia Pratama', 'dine-in', 'Meja 04', 'QRIS', 'brewing', 104000, 'Arif', '2026-12-03T00:10:47.214Z');
INSERT INTO orders (id, order_number, customer_id, customer_name, order_type, table_number, payment_method, status, total_amount, barista, created_at) VALUES ('ord_102', '#KN-1042', 'cus_02', 'Raka Wijaya', 'takeaway', NULL, 'Debit/Credit', 'pending', 74000, 'Bima', '2026-12-03T00:15:47.214Z');
INSERT INTO orders (id, order_number, customer_id, customer_name, order_type, table_number, payment_method, status, total_amount, barista, created_at) VALUES ('ord_103', '#KN-1040', 'cus_04', 'Dimas Kusuma', 'dine-in', 'Meja 02', 'QRIS', 'completed', 70000, 'Arif', '2026-12-02T23:43:47.214Z');
INSERT INTO order_items (id, order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal, notes) VALUES ('oi_01', 'ord_101', 'mnu_03', 'V60 Pour Over — Aceh Gayo', 1, 38000, 38000, 'Hot, no sugar');
INSERT INTO order_items (id, order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal, notes) VALUES ('oi_02', 'ord_101', 'mnu_02', 'Es Kopi Susu Gula Aren', 1, 32000, 32000, 'Less ice');
INSERT INTO order_items (id, order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal, notes) VALUES ('oi_03', 'ord_101', 'mnu_06', 'French Butter Croissant', 1, 34000, 34000, 'Warmed');
INSERT INTO order_items (id, order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal, notes) VALUES ('oi_04', 'ord_102', 'mnu_05', 'Iced Uji Matcha Oat', 1, 42000, 42000, NULL);
INSERT INTO order_items (id, order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal, notes) VALUES ('oi_05', 'ord_102', 'mnu_02', 'Es Kopi Susu Gula Aren', 1, 32000, 32000, NULL);
INSERT INTO order_items (id, order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal, notes) VALUES ('oi_06', 'ord_103', 'mnu_04', 'Oat Cappuccino', 1, 36000, 36000, NULL);
INSERT INTO order_items (id, order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal, notes) VALUES ('oi_07', 'ord_103', 'mnu_06', 'French Butter Croissant', 1, 34000, 34000, NULL);

INSERT OR IGNORE INTO shop_settings (id, shop_name, tagline, website_url, logo_url) VALUES (1, 'KopiNusa DB', 'Full-Stack Roastery Console', '', '');

INSERT OR IGNORE INTO employees (id, name, username, password, job_title, access_level, active, presence_status, last_active_at, created_at) VALUES ('emp_01', 'Kasir Shift', 'kasir', 'kasir123', 'Kasir', 'kasir', 1, 'online', '2026-12-06T12:00:00Z', '2026-12-01');
INSERT OR IGNORE INTO employees (id, name, username, password, job_title, access_level, active, presence_status, last_active_at, created_at) VALUES ('emp_02', 'Budi Santoso', 'budi.barista', 'budi123', 'Barista', 'barista', 1, 'idle', '2026-12-06T11:48:00Z', '2026-12-01');
INSERT OR IGNORE INTO employees (id, name, username, password, job_title, access_level, active, presence_status, last_active_at, created_at) VALUES ('emp_03', 'Sari Dewi', 'sari.kasir', 'sari123', 'Kasir Malam', 'kasir', 1, 'offline', '2026-12-06T09:00:00Z', '2026-11-28');
