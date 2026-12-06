-- =====================================================================================
-- seed.sql -> demo data. npm run db:reset runs the migrations and then this file.
-- Ids are written by hand so the foreign keys below are easy to follow
-- (e.g. restaurant 4 = McDonald's Gran Vía, rider 1 = Lucía Gómez, user 2 = Alice).
--
-- Demo users (passwords stored only as bcrypt hashes, cost 10):
--   admin@globo.com   / admin1234   role admin    -> can manage every resource
--   alice@example.com / alice1234   role customer -> can order and write reviews
-- =====================================================================================

-- Restaurants (30 locals of 5 brands)
INSERT INTO restaurants (id, name, brand, area, type, delivery, lat, lon) VALUES
  (1, 'Burger King Chamartín', 'burgerking', 'Chamartín', 'burger', 1, 40.4721547, -3.6827027),
  (2, 'Burger King Tetuán', 'burgerking', 'Tetuán', 'burger', 1, 40.4606115, -3.69986),
  (3, 'Burger King Cuatro Caminos', 'burgerking', 'Tetuán', 'burger', 0, 40.4582009, -3.7009311),
  (4, 'McDonald''s Gran Vía', 'mcdonalds', 'Centro', 'burger', 1, 40.4217486, -3.7082893),
  (5, 'McDonald''s Princesa', 'mcdonalds', 'Moncloa', 'burger', 1, 40.4250027, -3.7126422),
  (6, 'McDonald''s Chamberí', 'mcdonalds', 'Chamberí', 'burger', 1, 40.4323068, -3.7055092),
  (7, 'McDonald''s Atocha', 'mcdonalds', 'Retiro', 'burger', 1, 40.4096453, -3.6927171),
  (8, 'McDonald''s Montecarmelo', 'mcdonalds', 'Fuencarral', 'burger', 0, 40.5014306, -3.6971944),
  (9, 'Sushita Chamartín', 'sushita', 'Chamartín', 'sushi', 1, 40.4721547, -3.6827027),
  (10, 'Sushita Tetuán', 'sushita', 'Tetuán', 'sushi', 1, 40.4606115, -3.69986),
  (11, 'Sushita Cuatro Caminos', 'sushita', 'Tetuán', 'sushi', 0, 40.4582009, -3.7009311),
  (12, 'Sushita Gran Vía', 'sushita', 'Centro', 'sushi', 1, 40.4217486, -3.7082893),
  (13, 'Sushita Princesa', 'sushita', 'Moncloa', 'sushi', 1, 40.4250027, -3.7126422),
  (14, 'Sushita Chamberí', 'sushita', 'Chamberí', 'sushi', 1, 40.4323068, -3.7055092),
  (15, 'Sushita Atocha', 'sushita', 'Retiro', 'sushi', 1, 40.4096453, -3.6927171),
  (16, 'Sushita Montecarmelo', 'sushita', 'Fuencarral', 'sushi', 0, 40.5014306, -3.6971944),
  (17, 'Telepizza Chamartín', 'telepizza', 'Chamartín', 'pizza', 1, 40.4721547, -3.6827027),
  (18, 'Telepizza Tetuán', 'telepizza', 'Tetuán', 'pizza', 1, 40.4606115, -3.69986),
  (19, 'Telepizza Cuatro Caminos', 'telepizza', 'Tetuán', 'pizza', 0, 40.4582009, -3.7009311),
  (20, 'Telepizza Gran Vía', 'telepizza', 'Centro', 'pizza', 1, 40.4217486, -3.7082893),
  (21, 'Telepizza Princesa', 'telepizza', 'Moncloa', 'pizza', 1, 40.4250027, -3.7126422),
  (22, 'Telepizza Chamberí', 'telepizza', 'Chamberí', 'pizza', 1, 40.4323068, -3.7055092),
  (23, 'Telepizza Atocha', 'telepizza', 'Retiro', 'pizza', 1, 40.4096453, -3.6927171),
  (24, 'Telepizza Montecarmelo', 'telepizza', 'Fuencarral', 'pizza', 0, 40.5014306, -3.6971944),
  (25, 'Honest Greens Chamartín', 'honestgreens', 'Chamartín', 'vegan', 1, 40.4721547, -3.6827027),
  (26, 'Honest Greens Tetuán', 'honestgreens', 'Tetuán', 'vegan', 1, 40.4606115, -3.69986),
  (27, 'Honest Greens Cuatro Caminos', 'honestgreens', 'Tetuán', 'vegan', 0, 40.4582009, -3.7009311),
  (28, 'Honest Greens Gran Vía', 'honestgreens', 'Centro', 'vegan', 1, 40.4217486, -3.7082893),
  (29, 'Honest Greens Princesa', 'honestgreens', 'Moncloa', 'vegan', 1, 40.4250027, -3.7126422),
  (30, 'Honest Greens Chamberí', 'honestgreens', 'Chamberí', 'vegan', 1, 40.4323068, -3.7055092);

-- Dishes (the menu of each brand)
INSERT INTO dishes (id, name, brand, category, price) VALUES
  (1, 'Whopper', 'burgerking', 'main', 6.5),
  (2, 'Patatas', 'burgerking', 'side', 2.5),
  (3, 'Big Mac', 'mcdonalds', 'main', 6.2),
  (4, 'McNuggets', 'mcdonalds', 'main', 5),
  (5, 'Patatas', 'mcdonalds', 'side', 2.5),
  (6, 'McFlurry', 'mcdonalds', 'dessert', 3.5),
  (7, 'McWrap', 'mcdonalds', 'main', 4.5),
  (8, 'Veggie Burger', 'mcdonalds', 'main', 5),
  (9, 'Long Chicken', 'mcdonalds', 'main', 5.5),
  (10, 'Salmon Maki', 'sushita', 'main', 6.5),
  (11, 'Tuna Maki', 'sushita', 'main', 5.5),
  (12, 'Veggie Maki', 'sushita', 'main', 4.5),
  (13, 'California Roll', 'sushita', 'main', 7),
  (14, 'water', 'sushita', 'drink', 1),
  (15, 'Soy sauce', 'sushita', 'side', 0.5),
  (16, 'Japanese Green Tea', 'sushita', 'drink', 2),
  (17, 'Herbal Tea', 'sushita', 'drink', 2.5),
  (18, 'Nigiri with Salmon', 'sushita', 'main', 7),
  (19, 'Nigiri with Tuna', 'sushita', 'main', 6.5),
  (20, 'Nigiri with Vegetables', 'sushita', 'main', 5.5),
  (21, 'Hawaiian Pizza', 'telepizza', 'main', 8.5),
  (22, 'Pepperoni Pizza', 'telepizza', 'main', 9),
  (23, 'Veggie Pizza', 'telepizza', 'main', 7.5),
  (24, 'Cheese Pizza', 'telepizza', 'main', 7),
  (25, 'Margarita Pizza', 'telepizza', 'main', 7.5),
  (26, 'Chicken Pizza', 'telepizza', 'main', 9.5),
  (27, 'Meat Lovers Pizza', 'telepizza', 'main', 10),
  (28, 'Tuna Pizza', 'telepizza', 'main', 9),
  (29, 'water', 'telepizza', 'drink', 1),
  (30, 'Coca-Cola', 'telepizza', 'drink', 1.5),
  (31, 'Beer', 'telepizza', 'drink', 2.5),
  (32, 'Quinoa Salad', 'honestgreens', 'main', 8),
  (33, 'Vegan Burger', 'honestgreens', 'main', 9),
  (34, 'Green Smoothie', 'honestgreens', 'drink', 5),
  (35, 'Avocado Toast', 'honestgreens', 'main', 7),
  (36, 'water', 'honestgreens', 'drink', 1),
  (37, 'Kombucha', 'honestgreens', 'drink', 2),
  (38, 'Herbal Tea', 'honestgreens', 'drink', 2.5),
  (39, 'Chicken Royale', 'burgerking', 'main', 6),
  (40, 'Onion Rings', 'burgerking', 'side', 2.9),
  (41, 'Coca-Cola', 'burgerking', 'drink', 2),
  (42, 'Sundae', 'burgerking', 'dessert', 2.5),
  (43, 'Mochi', 'sushita', 'dessert', 3.5),
  (44, 'Brownie', 'telepizza', 'dessert', 3),
  (45, 'Chia Pudding', 'honestgreens', 'dessert', 4.5);

-- Riders
INSERT INTO riders (id, name, vehicle, area, available, rating) VALUES
  (1, 'Lucía Gómez', 'motorbike', 'Centro', 1, 4.8),
  (2, 'Javier Ruiz', 'bike', 'Chamberí', 1, 4.5),
  (3, 'Marta López', 'car', 'Chamartín', 0, 4.2),
  (4, 'Pablo Sanz', 'motorbike', 'Tetuán', 1, 3.9),
  (5, 'Sara Martín', 'bike', 'Retiro', 0, 4.9),
  (6, 'Diego Torres', 'car', 'Moncloa', 1, 4.6),
  (7, 'Elena Navarro', 'bike', 'Centro', 1, 4.1),
  (8, 'Hugo Prieto', 'motorbike', 'Fuencarral', 0, 3.5);

-- Coupons
INSERT INTO coupons (id, code, percent, active, order_type) VALUES
  (1, 'GLOBO20', 20, 1, 'all'),
  (2, 'PICKUP15', 15, 1, 'pickup'),
  (3, 'SUMMER30', 30, 0, 'delivery'),
  (4, 'WELCOME10', 10, 1, 'all'),
  (5, 'LUNCH25', 25, 1, 'delivery');

-- The two demo users (see the header for their passwords)
INSERT INTO users (id, name, email, password_hash, role, discount_code, discount_used, created_at) VALUES
  (1, 'GLOBO Admin', 'admin@globo.com', '$2b$10$0RLcrMaLpoY.UlgaPx3ouuX4EG.L.qOS7m679.5nKbh0a5MGo2pXi', 'admin', NULL, 0, '2026-11-01T09:00:00.000Z'),
  (2, 'Alice', 'alice@example.com', '$2b$10$1ve7sQaIcGy3/1bOkn1rXeR7ZSbmVlxvjuqNaiGjEg76iISUm7wvy', 'customer', 'GLOBO-A11CE5', 0, '2026-11-02T10:00:00.000Z');

-- Orders: 1-10 managed from the admin page, 11-12 placed by Alice from the web
INSERT INTO orders (id, customer, restaurant_id, rider_id, type, status, total, paid, user_id, location, payment, subtotal, discount, delivery_fee, delivery_fee_percent, created_at) VALUES
  (1, 'Alice', 4, 1, 'delivery', 'delivered', 18.6, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-10T13:00:00.000Z'),
  (2, 'Bob', 20, NULL, 'pickup', 'preparing', 16.5, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-11T13:00:00.000Z'),
  (3, 'Ana', 14, 2, 'delivery', 'on-the-way', 21, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-12T13:00:00.000Z'),
  (4, 'Carlos', 9, 3, 'delivery', 'delivered', 24.5, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-13T13:00:00.000Z'),
  (5, 'Lucía', 25, NULL, 'pickup', 'delivered', 17, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-14T13:00:00.000Z'),
  (6, 'Pedro', 6, 2, 'delivery', 'cancelled', 12.4, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-15T13:00:00.000Z'),
  (7, 'Marta', 17, 6, 'delivery', 'pending', 19, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-16T13:00:00.000Z'),
  (8, 'Sergio', 13, NULL, 'pickup', 'preparing', 13.5, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-17T13:00:00.000Z'),
  (9, 'Laura', 28, 7, 'delivery', 'on-the-way', 22.8, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18T13:00:00.000Z'),
  (10, 'Bob', 1, 4, 'delivery', 'delivered', 15.8, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-19T13:00:00.000Z'),
  (11, 'Alice', 4, NULL, 'delivery', 'delivered', 15.94, 1, 2, 'Centro', 'card', 14.9, 0, 1.04, 7, '2026-11-20T20:15:00.000Z'),
  (12, 'Alice', 12, NULL, 'pickup', 'pending', 13, 0, 2, 'Centro', 'cash', 13, 0, 0, 0, '2026-12-01T13:30:00.000Z');

-- The dishes of Alice's two web orders
INSERT INTO order_items (id, order_id, dish_id, dish_name, unit_price, quantity) VALUES
  (1, 11, 3, 'Big Mac', 6.2, 2),
  (2, 11, 5, 'Patatas', 2.5, 1),
  (3, 12, 10, 'Salmon Maki', 6.5, 2);

-- Reviews (user_id = 2: written by Alice, so she can edit them)
INSERT INTO reviews (id, restaurant_id, author, rating, comment, verified, user_id) VALUES
  (1, 4, 'Alice', 5, 'Fast and hot, the Big Mac was perfect.', 1, NULL),
  (2, 4, 'Carlos', 3, 'Good food but the delivery took a while.', 1, NULL),
  (3, 12, 'Ana', 4, 'Fresh sushi and friendly staff.', 0, NULL),
  (4, 20, 'Bob', 2, 'The pizza arrived cold.', 1, NULL),
  (5, 29, 'Lucía', 5, 'Best vegan burger in Madrid!', 0, NULL),
  (6, 4, 'Alice', 4, 'Big Mac arrived hot, fries a bit soft.', 1, 2),
  (7, 12, 'Alice', 5, 'The salmon maki is the best in Centro.', 1, 2),
  (8, 1, 'Bob', 3, 'Average Whopper, quick delivery.', 1, NULL),
  (9, 17, 'Marta', 4, 'Good pepperoni pizza, generous cheese.', 0, NULL),
  (10, 25, 'Pedro', 5, 'Fresh, healthy and tasty.', 1, NULL),
  (11, 9, 'Sergio', 1, 'Order was missing two rolls.', 1, NULL);

-- Complaints
INSERT INTO complaints (id, name, email, brand, type, date, message, status, created_at) VALUES
  (1, 'Alice', 'alice@example.com', 'telepizza', 'delivery', '2026-11-01', 'The pizza arrived 40 minutes late and cold.', 'resolved', '2026-11-01T15:00:00.000Z'),
  (2, 'Bob', 'bob@example.com', 'mcdonalds', 'food', '2026-11-03', 'My burger was missing the cheese I paid for.', 'in progress', '2026-11-03T19:20:00.000Z'),
  (3, 'Ana', 'ana@example.com', 'sushita', 'payment', '2026-11-06', 'I was charged twice for the same order.', 'open', '2026-11-06T12:45:00.000Z'),
  (4, 'Pedro', 'pedro@example.com', 'burgerking', 'food', '2026-11-12', 'The burger was raw in the middle.', 'open', '2026-11-12T21:10:00.000Z'),
  (5, 'Laura', 'laura@example.com', 'honestgreens', 'other', '2026-11-18', 'The app showed the wrong opening hours.', 'resolved', '2026-11-18T11:00:00.000Z');

-- Contact messages
INSERT INTO messages (id, name, email, subject, message, status, created_at) VALUES
  (1, 'Carlos', 'carlos@example.com', 'account', 'How can I change the email of my account?', 'answered', '2026-11-02T10:00:00.000Z'),
  (2, 'Lucia', 'lucia@example.com', 'restaurant', 'Will you add more restaurants in Retiro soon?', 'read', '2026-11-04T17:30:00.000Z'),
  (3, 'Pedro', 'pedro@example.com', 'order', 'Can I schedule an order for tomorrow at lunch time?', 'new', '2026-11-07T09:15:00.000Z'),
  (4, 'Marta', 'marta@example.com', 'order', 'My order shows as pending for an hour.', 'new', '2026-11-15T20:00:00.000Z'),
  (5, 'Sergio', 'sergio@example.com', 'other', 'Do you plan to open in Barcelona?', 'read', '2026-11-19T08:45:00.000Z');
