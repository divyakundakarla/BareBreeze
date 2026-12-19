// models/productModel.js — product queries using parameterised SQL
const pool = require('../config/db');
const { toProduct } = require('../utils');

const SORTS = {
  'price-asc':  'price ASC',
  'price-desc': 'price DESC',
  'rating':     'rating DESC',
  'newest':     'id DESC'
};

const ProductModel = {
  async getAll() {
    const [rows] = await pool.query('SELECT * FROM products');
    return rows.map(toProduct);
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
    return toProduct(rows[0]) || null;
  },

  async filter({ search, type, sweat, category, maxPrice, sort }) {
    const where = [], args = [];
    if (search) {
      const like = `%${search}%`;
      where.push('(name LIKE ? OR type LIKE ? OR category LIKE ? OR tags LIKE ?)');
      args.push(like, like, like, like);
    }
    if (type)     { where.push('type = ?');     args.push(type); }
    if (sweat)    { where.push('sweat = ?');    args.push(sweat); }
    if (category) { where.push('category = ?'); args.push(category); }
    if (maxPrice && !Number.isNaN(parseInt(maxPrice))) { where.push('price <= ?'); args.push(parseInt(maxPrice)); }

    const sql = `SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''}` +
                (SORTS[sort] ? ` ORDER BY ${SORTS[sort]}` : ' ORDER BY id');   // whitelist => no SQL injection
    const [rows] = await pool.query(sql, args);
    return rows.map(toProduct);
  },

  async getByType(type) {
    const [rows] = await pool.query('SELECT * FROM products WHERE type = ? ORDER BY id', [type]);
    return rows.map(toProduct);
  }
};

module.exports = ProductModel;
