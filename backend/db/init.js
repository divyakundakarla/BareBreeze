// Creates the database, applies schema.sql and seeds products + demo user.
// Usage: npm run db:init   (safe to re-run)
require('dotenv').config();
const fs     = require('fs');
const path   = require('path');
const mysql  = require('mysql2/promise');
const bcrypt = require('bcryptjs');

(async () => {
  const dbName = process.env.DB_NAME || 'barebreeze';
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    allowPublicKeyRetrieval: true,
    multipleStatements: true
  });

  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await conn.query(`USE \`${dbName}\``);
  await conn.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

  const products = require('./products.seed.json');
  for (const p of products) {
    await conn.query(
      `INSERT INTO products (id,name,brand,price,type,sweat,category,rating,reviews,badge,tags,img,stock)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE name=VALUES(name), price=VALUES(price), rating=VALUES(rating),
                               reviews=VALUES(reviews), badge=VALUES(badge), img=VALUES(img)`,
      [p.id, p.name, p.brand, p.price, p.type, p.sweat, p.category, p.rating, p.reviews,
       p.badge, JSON.stringify(p.tags), p.img, p.stock]
    );
  }

  const hash = await bcrypt.hash('password123', 10);
  await conn.query(
    `INSERT IGNORE INTO users (id,name,email,password_hash) VALUES ('u001','Demo User','demo@barebreeze.com',?)`,
    [hash]
  );

  console.log(`Database "${dbName}" ready: ${products.length} products, demo user demo@barebreeze.com / password123`);
  await conn.end();
})().catch(e => { console.error('DB init failed:', e.message); process.exit(1); });
