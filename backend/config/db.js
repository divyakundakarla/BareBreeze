// ============================================================
//  config/db.js — MySQL connection pool (mysql2/promise)
// ============================================================
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     Number(process.env.DB_PORT || 3306),
  user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'barebreeze',
  allowPublicKeyRetrieval: true,   // fine for a local MySQL; use SSL for a remote database
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true          // return DECIMAL columns as numbers, not strings
});

module.exports = pool;
