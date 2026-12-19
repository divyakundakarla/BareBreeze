// ============================================================
//  controllers/authController.js
//  Handles Login & Register logic
// ============================================================

const jwt       = require('jsonwebtoken');
const UserModel = require('../models/UserModel');
const SECRET    = require('../config/secret');

const AuthController = {

  // POST /api/auth/register
  async register(req, res) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password)
        return res.status(400).json({ success: false, message: 'All fields are required' });

      if (!/^\S+@\S+\.\S+$/.test(email))
        return res.status(400).json({ success: false, message: 'Invalid email address' });

      if (password.length < 6)
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });

      if (await UserModel.findByEmail(email))
        return res.status(409).json({ success: false, message: 'Email already registered' });

      const user  = await UserModel.create({ name, email, password });
      const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, SECRET, { expiresIn: '7d' });

      return res.status(201).json({ success: true, message: 'Account created', token, user: UserModel.safeUser(user) });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY')
        return res.status(409).json({ success: false, message: 'Email already registered' });
      console.error(err);
      return res.status(500).json({ success: false, message: 'Internal server error' });
    }
  },

  // POST /api/auth/login
  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password)
        return res.status(400).json({ success: false, message: 'Email and password required' });

      const user = await UserModel.findByEmail(email);
      if (!user)
        return res.status(401).json({ success: false, message: 'Invalid email or password' });

      const valid = await UserModel.validatePassword(password, user.password);
      if (!valid)
        return res.status(401).json({ success: false, message: 'Invalid email or password' });

      const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, SECRET, { expiresIn: '7d' });

      return res.json({ success: true, message: 'Login successful', token, user: UserModel.safeUser(user) });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // GET /api/auth/me  (protected)
  async getMe(req, res) {
    const user = await UserModel.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.json({ success: true, user: UserModel.safeUser(user) });
  }
};

module.exports = AuthController;