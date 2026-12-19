// models/UserModel.js — users table (MySQL)
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/db');

const toUser = r => r && { id: r.id, name: r.name, email: r.email, password: r.password_hash, createdAt: r.created_at };

const UserModel = {
  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    return toUser(rows[0]) || null;
  },
  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return toUser(rows[0]) || null;
  },
  async create({ name, email, password }) {
    const id = uuidv4();
    const hash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (id,name,email,password_hash) VALUES (?,?,?,?)',
      [id, name, email.toLowerCase(), hash]);
    return this.findById(id);
  },
  validatePassword: (plain, hashed) => bcrypt.compare(plain, hashed),
  safeUser({ password, ...safe }) { return safe; }
};

module.exports = UserModel;
