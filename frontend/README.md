# Bare Breeze — Frontend
## Footwear Management System | DBMS Project

---

## Folder Structure

```
bare-breeze-frontend/
│
├── index.html               ← Main entry point (open this in browser)
│
├── css/
│   └── style.css            ← All styles, variables, layout, components
│
├── js/
│   ├── db.js                ← Simulated database layer (localStorage)
│   ├── products.js          ← Product catalog data
│   ├── cart.js              ← Cart engine & order management
│   ├── customization.js     ← Shoe customization modal logic
│   ├── recommendations.js   ← AI recommendation scoring algorithm
│   ├── filters.js           ← Product filter & render engine
│   ├── auth.js              ← User authentication & wishlist
│   └── main.js              ← App init, navigation, toast utilities
│
└── README.md                ← This file
```

---

## How to Run

Simply open `index.html` in any modern browser.
No server or build tools required.

---

## Features

| Feature | File |
|---|---|
| Splash / cover screen | `main.js` |
| Product listing & filtering | `filters.js` |
| Cart & checkout | `cart.js` |
| Order management | `cart.js` → `db.js` |
| Shoe customization | `customization.js` |
| AI recommendations | `recommendations.js` |
| Login / Register | `auth.js` → `db.js` |
| Wishlist | `auth.js` → `db.js` |
| Data persistence | `db.js` (localStorage) |

---

## JavaScript Load Order

The scripts in `index.html` must be loaded in this order:

1. `db.js` — database must be available first
2. `products.js` — catalog data
3. `cart.js` — uses DB
4. `customization.js` — uses cart functions
5. `recommendations.js` — uses PRODUCTS data
6. `filters.js` — uses PRODUCTS + renders cards
7. `auth.js` — uses DB
8. `main.js` — calls filterProducts() on init

---

*DBMS Project — Bare Breeze Footwear Management System*



<!-- http://localhost:5000/api/products
http://localhost:5000/api/products?sweat=High
http://localhost:5000/api/recommend?sweat=High&use=Running -->