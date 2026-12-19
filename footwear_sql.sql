-- ============================================================
--  FOOTWEAR MANAGEMENT SYSTEM WITH CUSTOMIZATION & RECOMMENDATION
--  Database: MySQL 8.0+
--  Created for DBMS Project
-- ============================================================

-- ============================================================
--  DDL: CREATE TABLES
-- ============================================================

CREATE DATABASE IF NOT EXISTS footwear_db;
USE footwear_db;

-- 1. CATEGORY
CREATE TABLE CATEGORY (
    category_id   INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    type          VARCHAR(50) NOT NULL  -- e.g. Sports, Casual, Formal, Kids
);

-- 2. CUSTOMER
CREATE TABLE CUSTOMER (
    customer_id   INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    phone         VARCHAR(15),
    address       TEXT,
    dob           DATE,
    gender        ENUM('Male','Female','Other'),
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. PRODUCT
CREATE TABLE PRODUCT (
    product_id    INT AUTO_INCREMENT PRIMARY KEY,
    category_id   INT NOT NULL,
    name          VARCHAR(200) NOT NULL,
    brand         VARCHAR(100) NOT NULL,
    base_price    DECIMAL(10,2) NOT NULL,
    gender        ENUM('Men','Women','Kids','Unisex') DEFAULT 'Unisex',
    description   TEXT,
    CONSTRAINT fk_product_category FOREIGN KEY (category_id)
        REFERENCES CATEGORY(category_id) ON DELETE RESTRICT
);

-- 4. PRODUCT VARIANT (size / color / material / stock)
CREATE TABLE PRODUCT_VARIANT (
    variant_id    INT AUTO_INCREMENT PRIMARY KEY,
    product_id    INT NOT NULL,
    size          VARCHAR(10) NOT NULL,  -- e.g. 6, 7, 8, 8.5, 9
    color         VARCHAR(50) NOT NULL,
    material      VARCHAR(100),          -- leather, mesh, canvas…
    stock_qty     INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_variant_product FOREIGN KEY (product_id)
        REFERENCES PRODUCT(product_id) ON DELETE CASCADE
);

-- 5. CUSTOMIZATION
CREATE TABLE CUSTOMIZATION (
    customization_id  INT AUTO_INCREMENT PRIMARY KEY,
    customer_id       INT NOT NULL,
    product_id        INT NOT NULL,
    monogram          VARCHAR(10),       -- up to 3 initials
    sole_color        VARCHAR(50),
    lace_color        VARCHAR(50),
    strap_type        VARCHAR(50),       -- e.g. velcro, buckle, slip-on
    extra_cost        DECIMAL(10,2) DEFAULT 0.00,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_custom_customer FOREIGN KEY (customer_id)
        REFERENCES CUSTOMER(customer_id) ON DELETE CASCADE,
    CONSTRAINT fk_custom_product  FOREIGN KEY (product_id)
        REFERENCES PRODUCT(product_id)  ON DELETE CASCADE
);

-- 6. ORDER
CREATE TABLE `ORDER` (
    order_id         INT AUTO_INCREMENT PRIMARY KEY,
    customer_id      INT NOT NULL,
    total_amount     DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status           ENUM('Pending','Confirmed','Shipped','Delivered','Cancelled')
                         DEFAULT 'Pending',
    order_date       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivery_address TEXT NOT NULL,
    CONSTRAINT fk_order_customer FOREIGN KEY (customer_id)
        REFERENCES CUSTOMER(customer_id) ON DELETE RESTRICT
);

-- 7. ORDER ITEM
CREATE TABLE ORDER_ITEM (
    item_id           INT AUTO_INCREMENT PRIMARY KEY,
    order_id          INT NOT NULL,
    variant_id        INT NOT NULL,
    customization_id  INT,               -- NULL if no customization
    quantity          INT NOT NULL DEFAULT 1,
    unit_price        DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_item_order        FOREIGN KEY (order_id)
        REFERENCES `ORDER`(order_id)         ON DELETE CASCADE,
    CONSTRAINT fk_item_variant      FOREIGN KEY (variant_id)
        REFERENCES PRODUCT_VARIANT(variant_id) ON DELETE RESTRICT,
    CONSTRAINT fk_item_customization FOREIGN KEY (customization_id)
        REFERENCES CUSTOMIZATION(customization_id) ON DELETE SET NULL
);

-- 8. PAYMENT
CREATE TABLE PAYMENT (
    payment_id   INT AUTO_INCREMENT PRIMARY KEY,
    order_id     INT NOT NULL,
    method       ENUM('Cash','Card','UPI','Net Banking','Wallet') NOT NULL,
    amount       DECIMAL(10,2) NOT NULL,
    status       ENUM('Pending','Success','Failed','Refunded') DEFAULT 'Pending',
    paid_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id)
        REFERENCES `ORDER`(order_id) ON DELETE CASCADE
);

-- 9. REVIEW
CREATE TABLE REVIEW (
    review_id    INT AUTO_INCREMENT PRIMARY KEY,
    customer_id  INT NOT NULL,
    product_id   INT NOT NULL,
    rating       TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment      TEXT,
    reviewed_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_review_customer FOREIGN KEY (customer_id)
        REFERENCES CUSTOMER(customer_id) ON DELETE CASCADE,
    CONSTRAINT fk_review_product  FOREIGN KEY (product_id)
        REFERENCES PRODUCT(product_id)  ON DELETE CASCADE,
    UNIQUE KEY uq_review (customer_id, product_id)   -- one review per product per customer
);

-- 10. RECOMMENDATION
CREATE TABLE RECOMMENDATION (
    rec_id        INT AUTO_INCREMENT PRIMARY KEY,
    customer_id   INT NOT NULL,
    product_id    INT NOT NULL,
    reason        VARCHAR(255),   -- e.g. 'Based on purchase history', 'Top rated in your size'
    score         FLOAT NOT NULL DEFAULT 0.0,
    generated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rec_customer FOREIGN KEY (customer_id)
        REFERENCES CUSTOMER(customer_id) ON DELETE CASCADE,
    CONSTRAINT fk_rec_product  FOREIGN KEY (product_id)
        REFERENCES PRODUCT(product_id)  ON DELETE CASCADE
);


-- ============================================================
--  DML: SAMPLE DATA
-- ============================================================

-- Categories
INSERT INTO CATEGORY (name, type) VALUES
('Running Shoes',   'Sports'),
('Football Cleats', 'Sports'),
('Casual Sneakers', 'Casual'),
('Formal Oxfords',  'Formal'),
('Sandals',         'Casual'),
('Kids Sneakers',   'Kids');

-- Products
INSERT INTO PRODUCT (category_id, name, brand, base_price, gender, description) VALUES
(1, 'AirStride Pro',   'Nike',   3499.00, 'Unisex', 'Lightweight running shoe with responsive cushioning'),
(1, 'UltraBoost 22',   'Adidas', 4299.00, 'Men',    'Energy-return running shoe with Boost midsole'),
(2, 'Predator Edge',   'Adidas', 5999.00, 'Men',    'High-grip football cleat for firm ground'),
(3, 'Chuck Taylor All Star', 'Converse', 2999.00, 'Unisex', 'Classic canvas sneaker'),
(4, 'Classic Brogue',  'Clarks', 4999.00, 'Men',    'Genuine leather formal oxford'),
(5, 'Teva Hurricane',  'Teva',   1999.00, 'Unisex', 'Durable outdoor sandal with adjustable straps'),
(6, 'Star Runner',     'Nike',   1799.00, 'Kids',   'Comfortable velcro sneaker for kids'),
(3, 'Old Skool',       'Vans',   2799.00, 'Unisex', 'Iconic skate shoe with suede panels');

-- Product Variants
INSERT INTO PRODUCT_VARIANT (product_id, size, color, material, stock_qty) VALUES
(1, '7',   'Black/White', 'Mesh',    50),
(1, '8',   'Black/White', 'Mesh',    45),
(1, '9',   'Blue/White',  'Mesh',    30),
(2, '8',   'White',       'Primeknit', 20),
(2, '9',   'Grey',        'Primeknit', 25),
(3, '9',   'Black',       'Synthetic', 15),
(4, '7',   'White',       'Canvas',  40),
(4, '8',   'Red',         'Canvas',  35),
(5, '9',   'Tan',         'Leather', 10),
(6, '7',   'Brown',       'Leather', 12),
(7, '4',   'Pink',        'Mesh',    60),
(8, '8',   'Navy',        'Suede',   22);

-- Customers
INSERT INTO CUSTOMER (name, email, phone, address, dob, gender) VALUES
('Ravi Kumar',     'ravi@gmail.com',   '9876543210', '12 MG Road, Guntur',     '1995-03-15', 'Male'),
('Priya Sharma',   'priya@gmail.com',  '9812345678', '45 Anna Nagar, Chennai', '1998-07-22', 'Female'),
('Arjun Reddy',    'arjun@gmail.com',  '9900112233', '7 Jubilee Hills, Hyderabad', '1992-11-08', 'Male'),
('Sneha Patel',    'sneha@gmail.com',  '9811223344', '3 Bandra West, Mumbai',  '2000-01-30', 'Female'),
('Mohammed Ali',   'ali@gmail.com',    '9765432100', '88 Park Street, Kolkata','1990-05-05', 'Male');

-- Customizations
INSERT INTO CUSTOMIZATION (customer_id, product_id, monogram, sole_color, lace_color, strap_type, extra_cost) VALUES
(1, 1, 'RK',  'Black', 'Red',    NULL,       299.00),
(2, 4, 'PS',  NULL,    'Pink',   NULL,       199.00),
(3, 2, 'AR',  'White', 'Black',  NULL,       399.00),
(4, 7, 'SNP', NULL,    NULL,     'velcro',   150.00);

-- Orders
INSERT INTO `ORDER` (customer_id, total_amount, status, delivery_address) VALUES
(1, 3798.00, 'Delivered', '12 MG Road, Guntur'),
(2, 3198.00, 'Shipped',   '45 Anna Nagar, Chennai'),
(3, 4698.00, 'Confirmed', '7 Jubilee Hills, Hyderabad'),
(4, 1949.00, 'Pending',   '3 Bandra West, Mumbai'),
(5, 5999.00, 'Delivered', '88 Park Street, Kolkata');

-- Order Items
INSERT INTO ORDER_ITEM (order_id, variant_id, customization_id, quantity, unit_price) VALUES
(1, 1, 1, 1, 3499.00),
(2, 7, 2, 1, 2999.00),
(3, 4, 3, 1, 4299.00),
(4, 11,4, 1, 1799.00),
(5, 6, NULL, 1, 5999.00);

-- Payments
INSERT INTO PAYMENT (order_id, method, amount, status) VALUES
(1, 'UPI',         3798.00, 'Success'),
(2, 'Card',        3198.00, 'Success'),
(3, 'Net Banking', 4698.00, 'Success'),
(4, 'Cash',        1949.00, 'Pending'),
(5, 'UPI',         5999.00, 'Success');

-- Reviews
INSERT INTO REVIEW (customer_id, product_id, rating, comment) VALUES
(1, 1, 5, 'Excellent fit and very comfortable for long runs!'),
(2, 4, 4, 'Classic style. Canvas holds up well.'),
(3, 2, 5, 'Best running shoe I have owned. The Boost sole is amazing.'),
(5, 3, 4, 'Great grip on the field. Highly recommended for football.');

-- Recommendations (rule-based: customers get recs based on category or gender match)
INSERT INTO RECOMMENDATION (customer_id, product_id, reason, score) VALUES
(1, 2, 'Based on your running shoe purchase', 0.92),
(1, 3, 'Popular in Sports category', 0.75),
(2, 8, 'Trending casual shoe for women', 0.88),
(3, 1, 'Highly rated in Running category', 0.85),
(4, 6, 'Top rated kids shoe this month',  0.90),
(5, 2, 'Best seller in Men Sports',       0.80);


-- ============================================================
--  QUERIES: DATA MANIPULATION & RETRIEVAL
-- ============================================================

-- Q1. List all products with their category and stock across all variants
SELECT 
    p.product_id,
    p.name            AS product_name,
    p.brand,
    c.name            AS category,
    p.base_price,
    SUM(pv.stock_qty) AS total_stock
FROM PRODUCT p
JOIN CATEGORY c ON p.category_id = c.category_id
JOIN PRODUCT_VARIANT pv ON p.product_id = pv.product_id
GROUP BY p.product_id, p.name, p.brand, c.name, p.base_price
ORDER BY total_stock DESC;

-- Q2. Get complete order details for a specific customer (customer_id = 1)
SELECT 
    o.order_id,
    o.order_date,
    o.status,
    prod.name         AS product,
    pv.size,
    pv.color,
    oi.quantity,
    oi.unit_price,
    IFNULL(cust.extra_cost, 0)  AS customization_cost,
    (oi.quantity * oi.unit_price + IFNULL(cust.extra_cost,0)) AS line_total,
    pay.method        AS payment_method,
    pay.status        AS payment_status
FROM `ORDER` o
JOIN ORDER_ITEM oi ON o.order_id = oi.order_id
JOIN PRODUCT_VARIANT pv ON oi.variant_id = pv.variant_id
JOIN PRODUCT prod ON pv.product_id = prod.product_id
LEFT JOIN CUSTOMIZATION cust ON oi.customization_id = cust.customization_id
LEFT JOIN PAYMENT pay ON o.order_id = pay.order_id
WHERE o.customer_id = 1;

-- Q3. Top 5 best-selling products by total quantity sold
SELECT 
    p.name            AS product,
    p.brand,
    SUM(oi.quantity)  AS units_sold,
    SUM(oi.quantity * oi.unit_price) AS revenue
FROM ORDER_ITEM oi
JOIN PRODUCT_VARIANT pv ON oi.variant_id = pv.variant_id
JOIN PRODUCT p ON pv.product_id = p.product_id
JOIN `ORDER` o ON oi.order_id = o.order_id
WHERE o.status != 'Cancelled'
GROUP BY p.product_id, p.name, p.brand
ORDER BY units_sold DESC
LIMIT 5;

-- Q4. Products with average rating above 4 (for recommendation engine)
SELECT 
    p.product_id,
    p.name,
    p.brand,
    ROUND(AVG(r.rating), 2) AS avg_rating,
    COUNT(r.review_id)      AS review_count
FROM PRODUCT p
JOIN REVIEW r ON p.product_id = r.product_id
GROUP BY p.product_id, p.name, p.brand
HAVING avg_rating >= 4
ORDER BY avg_rating DESC;

-- Q5. Customers who have customized orders (CRM use case)
SELECT 
    c.customer_id,
    c.name,
    c.email,
    COUNT(cu.customization_id) AS customizations_made,
    SUM(cu.extra_cost)         AS total_custom_spend
FROM CUSTOMER c
JOIN CUSTOMIZATION cu ON c.customer_id = cu.customer_id
GROUP BY c.customer_id, c.name, c.email
ORDER BY total_custom_spend DESC;

-- Q6. Low stock alert — variants with fewer than 15 units
SELECT 
    p.name            AS product,
    pv.size,
    pv.color,
    pv.material,
    pv.stock_qty
FROM PRODUCT_VARIANT pv
JOIN PRODUCT p ON pv.product_id = p.product_id
WHERE pv.stock_qty < 15
ORDER BY pv.stock_qty ASC;

-- Q7. Monthly revenue report
SELECT 
    DATE_FORMAT(o.order_date, '%Y-%m') AS month,
    COUNT(DISTINCT o.order_id)          AS total_orders,
    SUM(o.total_amount)                 AS gross_revenue
FROM `ORDER` o
WHERE o.status NOT IN ('Cancelled', 'Pending')
GROUP BY month
ORDER BY month DESC;

-- Q8. Recommendation feed for a customer (customer_id = 1)
SELECT 
    r.rec_id,
    p.name        AS recommended_product,
    p.brand,
    p.base_price,
    r.reason,
    r.score,
    r.generated_at
FROM RECOMMENDATION r
JOIN PRODUCT p ON r.product_id = p.product_id
WHERE r.customer_id = 1
ORDER BY r.score DESC;

-- Q9. Payment method breakdown
SELECT 
    method,
    COUNT(*)           AS transactions,
    SUM(amount)        AS total_collected,
    ROUND(AVG(amount), 2) AS avg_order_value
FROM PAYMENT
WHERE status = 'Success'
GROUP BY method
ORDER BY total_collected DESC;

-- Q10. Full customer purchase history with customization details
SELECT 
    c.name            AS customer,
    p.name            AS product,
    pv.size,
    pv.color,
    cu.monogram,
    cu.sole_color,
    cu.lace_color,
    cu.strap_type,
    cu.extra_cost,
    o.status          AS order_status,
    o.order_date
FROM CUSTOMER c
JOIN `ORDER` o ON c.customer_id = o.customer_id
JOIN ORDER_ITEM oi ON o.order_id = oi.order_id
JOIN PRODUCT_VARIANT pv ON oi.variant_id = pv.variant_id
JOIN PRODUCT p ON pv.product_id = p.product_id
LEFT JOIN CUSTOMIZATION cu ON oi.customization_id = cu.customization_id
ORDER BY c.name, o.order_date DESC;


-- ============================================================
--  STORED PROCEDURE: Generate Recommendations
-- ============================================================
DELIMITER $$

CREATE PROCEDURE GenerateRecommendations(IN p_customer_id INT)
BEGIN
    -- Delete stale recommendations for this customer
    DELETE FROM RECOMMENDATION WHERE customer_id = p_customer_id;

    -- Insert new recommendations based on categories the customer has bought from
    INSERT INTO RECOMMENDATION (customer_id, product_id, reason, score)
    SELECT DISTINCT
        p_customer_id,
        p.product_id,
        CONCAT('Popular in ', cat.name, ' category'),
        ROUND(AVG(rv.rating) / 5.0, 2) AS score
    FROM PRODUCT p
    JOIN CATEGORY cat ON p.category_id = cat.category_id
    JOIN REVIEW rv ON p.product_id = rv.product_id
    WHERE p.category_id IN (
        SELECT DISTINCT prod.category_id
        FROM `ORDER` o
        JOIN ORDER_ITEM oi ON o.order_id = oi.order_id
        JOIN PRODUCT_VARIANT pv ON oi.variant_id = pv.variant_id
        JOIN PRODUCT prod ON pv.product_id = prod.product_id
        WHERE o.customer_id = p_customer_id
    )
    AND p.product_id NOT IN (
        SELECT DISTINCT pv2.product_id
        FROM `ORDER` o2
        JOIN ORDER_ITEM oi2 ON o2.order_id = oi2.order_id
        JOIN PRODUCT_VARIANT pv2 ON oi2.variant_id = pv2.variant_id
        WHERE o2.customer_id = p_customer_id
    )
    GROUP BY p.product_id, p.name, cat.name
    HAVING AVG(rv.rating) >= 3.5
    ORDER BY score DESC
    LIMIT 5;
END$$

DELIMITER ;

-- Call example:
-- CALL GenerateRecommendations(1);


-- ============================================================
--  TRIGGER: Auto-update ORDER total when item is added
-- ============================================================
DELIMITER $$

CREATE TRIGGER trg_update_order_total
AFTER INSERT ON ORDER_ITEM
FOR EACH ROW
BEGIN
    UPDATE `ORDER`
    SET total_amount = (
        SELECT SUM(oi.quantity * oi.unit_price + IFNULL(cu.extra_cost, 0))
        FROM ORDER_ITEM oi
        LEFT JOIN CUSTOMIZATION cu ON oi.customization_id = cu.customization_id
        WHERE oi.order_id = NEW.order_id
    )
    WHERE order_id = NEW.order_id;
END$$

DELIMITER ;


-- ============================================================
--  VIEW: Customer dashboard summary
-- ============================================================
CREATE VIEW vw_customer_summary AS
SELECT 
    c.customer_id,
    c.name,
    c.email,
    COUNT(DISTINCT o.order_id)       AS total_orders,
    SUM(o.total_amount)              AS total_spent,
    COUNT(DISTINCT cu.customization_id) AS customizations,
    COUNT(DISTINCT rv.review_id)     AS reviews_written,
    COUNT(DISTINCT rec.rec_id)       AS recommendations_available
FROM CUSTOMER c
LEFT JOIN `ORDER` o    ON c.customer_id = o.customer_id
LEFT JOIN CUSTOMIZATION cu ON c.customer_id = cu.customer_id
LEFT JOIN REVIEW rv    ON c.customer_id = rv.customer_id
LEFT JOIN RECOMMENDATION rec ON c.customer_id = rec.customer_id
GROUP BY c.customer_id, c.name, c.email;

-- Usage: SELECT * FROM vw_customer_summary;
