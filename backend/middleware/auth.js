// ============================================================
//  middleware/auth.js
//  JWT Authentication Middleware
// ============================================================

const jwt = require('jsonwebtoken');
const SECRET = require('../config/secret');

function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ success: false, message: 'No token provided' });

  const token = header.split(' ')[1]; // Bearer <token>
  if (!token) return res.status(401).json({ success: false, message: 'Malformed token' });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded; // { id, name, email }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

module.exports = authMiddleware;