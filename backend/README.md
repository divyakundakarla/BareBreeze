# Bare Breeze — Backend (Node.js + Express + MySQL)

REST API for the Bare Breeze footwear store. Data is stored in MySQL (`mysql2` connection pool, parameterised queries).

## Setup
```bash
cd backend
npm install
cp .env.example .env        # set JWT_SECRET and your MySQL credentials
npm run db:init             # creates database, tables (db/schema.sql), seeds 21 products + demo user
npm start                   # http://localhost:5000
```
Demo login: `demo@barebreeze.com` / `password123`

## Database (db/schema.sql)
`users`, `products`, `customizations`, `cart_items`, `wishlist`, `orders`, `order_items` — foreign keys, CHECK constraints, composite PK on wishlist, indexes on common filters.
Order placement (`models/orderModel.js`) is a single transaction: locks product rows (`SELECT … FOR UPDATE`), verifies and deducts stock, writes the order and clears the cart; any failure rolls everything back.

The original academic design (10 tables, 10 analytical queries, stored procedure, trigger, view) is in `../footwear_sql.sql`.

## Endpoints
| Method | Route | Auth |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | – |
| GET | /api/auth/me | JWT |
| GET | /api/products?search=&type=&sweat=&category=&maxPrice=&sort= | – |
| GET | /api/products/:id, /api/products/type/:type | – |
| GET | /api/recommend?sweat=High&use=Running | – |
| POST/GET | /api/customize | JWT |
| GET/POST/DELETE | /api/cart, /api/cart/:cartId | JWT |
| GET/POST | /api/orders, GET /api/orders/:id | JWT |
| GET/POST | /api/wishlist, /api/wishlist/toggle | JWT |

> The static frontend in `../frontend` still runs standalone on localStorage; it does not call this API yet.
