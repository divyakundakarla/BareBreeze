# Bare Breeze — Footwear Management System

An online footwear store built for a DBMS course, with shoe customization and personalised recommendations.

## Features
- Browse and filter shoes, sandals and slippers by type, sweat level, category and price
- Register and log in with JWT authentication and bcrypt-hashed passwords
- Cart, checkout, order history and wishlist
- Shoe customization (colour, size, material, engraving) with live pricing
- Rule-based recommendations scored by sweat level, intended use, ratings and reviews

## Project structure
| Folder / file | What it is |
|---|---|
| `backend/` | Node.js + Express REST API backed by MySQL |
| `frontend/` | HTML, CSS and JavaScript storefront (runs standalone) |
| `footwear_sql.sql` | Database design: 10 tables, 10 analytical queries, stored procedure, trigger, view |
| `ER.py` | ER diagram generator (Python, Graphviz) |

## Database highlights
- Foreign keys, CHECK constraints and indexes
- Orders are placed in one transaction: stock rows are locked, stock is deducted, the order is saved and the cart is cleared. If any step fails, everything rolls back, so the same pair can't be sold twice

## Run the backend
```bash
cd backend
npm install
cp .env.example .env     # set JWT_SECRET and your MySQL password
npm run db:init          # creates the database and seeds 21 products
npm start                # http://localhost:5000
```
Demo login: `demo@barebreeze.com` / `password123`

## Run the frontend
Open `frontend/index.html` in a browser. It currently runs on its own using localStorage and is not yet connected to the API.

## Tech stack
Node.js, Express, MySQL, JWT, bcrypt, HTML, CSS, JavaScript
