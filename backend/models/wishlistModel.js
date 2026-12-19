// models/wishlistModel.js — wishlist table (composite PK user_id + product_id)
const pool = require('../config/db');

const WishlistModel = {
  async getWishlist(userId) {
    const [rows] = await pool.query('SELECT product_id FROM wishlist WHERE user_id = ? ORDER BY added_at', [userId]);
    return rows.map(r => r.product_id);
  },

  async toggle(userId, productId) {
    const [del] = await pool.query('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', [userId, productId]);
    let action = 'removed';
    if (!del.affectedRows) {
      await pool.query('INSERT INTO wishlist (user_id, product_id) VALUES (?,?)', [userId, productId]);
      action = 'added';
    }
    return { action, wishlist: await this.getWishlist(userId) };
  }
};

module.exports = WishlistModel;
