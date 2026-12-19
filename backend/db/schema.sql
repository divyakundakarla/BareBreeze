-- ============================================================
--  Bare Breeze — MySQL schema used by the Express API
--  Works on MySQL 8.0+ / MariaDB 10.5+
--  Run via:  npm run db:init
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id            CHAR(36)      NOT NULL PRIMARY KEY,
  name          VARCHAR(120)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password_hash VARCHAR(100)  NOT NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id        VARCHAR(10)   NOT NULL PRIMARY KEY,
  name      VARCHAR(150)  NOT NULL,
  brand     VARCHAR(80)   NOT NULL,
  price     DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  type      ENUM('Shoe','Sandal','Slipper')    NOT NULL,
  sweat     ENUM('Low','Medium','High')        NOT NULL,
  category  VARCHAR(40)   NOT NULL,
  rating    DECIMAL(2,1)  NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  reviews   INT           NOT NULL DEFAULT 0,
  badge     VARCHAR(10)   NULL,
  tags      TEXT          NOT NULL,            -- JSON array stored as text
  img       VARCHAR(255)  NOT NULL,
  stock     INT           NOT NULL DEFAULT 0 CHECK (stock >= 0),
  INDEX idx_products_type_sweat (type, sweat),
  INDEX idx_products_category (category)
);

CREATE TABLE IF NOT EXISTS customizations (
  id           CHAR(36)      NOT NULL PRIMARY KEY,
  user_id      CHAR(36)      NOT NULL,
  product_id   VARCHAR(10)   NOT NULL,
  color        VARCHAR(40)   NOT NULL,
  size         VARCHAR(10)   NOT NULL,
  material     VARCHAR(40)   NOT NULL,
  engrave      VARCHAR(40)   NOT NULL DEFAULT '',
  base_price   DECIMAL(10,2) NOT NULL,
  extra_charge DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_price  DECIMAL(10,2) NOT NULL,
  created_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS cart_items (
  id               CHAR(36)    NOT NULL PRIMARY KEY,
  user_id          CHAR(36)    NOT NULL,
  product_id       VARCHAR(10) NOT NULL,
  customization_id CHAR(36)    NULL,
  added_at         TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_cart_user (user_id),
  FOREIGN KEY (user_id)          REFERENCES users(id)          ON DELETE CASCADE,
  FOREIGN KEY (product_id)       REFERENCES products(id)       ON DELETE CASCADE,
  FOREIGN KEY (customization_id) REFERENCES customizations(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS wishlist (
  user_id    CHAR(36)    NOT NULL,
  product_id VARCHAR(10) NOT NULL,
  added_at   TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS orders (
  id         VARCHAR(24)   NOT NULL PRIMARY KEY,
  user_id    CHAR(36)      NOT NULL,
  subtotal   DECIMAL(10,2) NOT NULL,
  discount   DECIMAL(10,2) NOT NULL DEFAULT 0,
  total      DECIMAL(10,2) NOT NULL,
  status     ENUM('Processing','Shipped','Delivered','Cancelled') NOT NULL DEFAULT 'Processing',
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_orders_user (user_id, created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
  id               INT           NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id         VARCHAR(24)   NOT NULL,
  product_id       VARCHAR(10)   NOT NULL,
  product_name     VARCHAR(150)  NOT NULL,
  unit_price       DECIMAL(10,2) NOT NULL,
  customization_id CHAR(36)      NULL,
  FOREIGN KEY (order_id)         REFERENCES orders(id)         ON DELETE CASCADE,
  FOREIGN KEY (product_id)       REFERENCES products(id)       ON DELETE RESTRICT,
  FOREIGN KEY (customization_id) REFERENCES customizations(id) ON DELETE SET NULL
);
