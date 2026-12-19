// models/cartModel.js — cart_items table joined with products/customizations
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/db');

const ITEMS_SQL = `
  SELECT c.id AS cartId, c.product_id AS productId, c.customization_id AS customizationId, c.added_at AS addedAt,
         p.name, p.type, p.img,
         COALESCE(cu.total_price, p.price) AS price,
         cu.color, cu.size, cu.material, cu.engrave
  FROM cart_items c
  JOIN products p ON p.id = c.product_id
  LEFT JOIN customizations cu ON cu.id = c.customization_id
  WHERE c.user_id = ?
  ORDER BY c.added_at, c.id`;

const shape = r => ({
  cartId: r.cartId, productId: r.productId, name: r.name, type: r.type, img: r.img,
  price: r.price, addedAt: r.addedAt,
  customization: r.customizationId
    ? { id: r.customizationId, color: r.color, size: r.size, material: r.material, engrave: r.engrave }
    : null
});

const CartModel = {
  async getCart(userId, conn = pool) {
    const [rows] = await conn.query(ITEMS_SQL, [userId]);
    return rows.map(shape);
  },

  async addItem(userId, product, customizationId = null) {
    const id = uuidv4();
    await pool.query('INSERT INTO cart_items (id,user_id,product_id,customization_id) VALUES (?,?,?,?)',
      [id, userId, product.id, customizationId]);
    return { cartId: id, productId: product.id, name: product.name, price: product.price, customizationId };
  },

  async removeItem(userId, cartId) {
    const [r] = await pool.query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [cartId, userId]);
    return r.affectedRows > 0;
  },

  async clearCart(userId, conn = pool) {
    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);
  },

  summarize(items) {
    const subtotal = items.reduce((s, i) => s + Number(i.price), 0);
    const discount = subtotal > 2500 ? Math.round(subtotal * 0.1) : 0;
    return { items, subtotal, discount, total: subtotal - discount, count: items.length };
  },

  async getSummary(userId, conn = pool) {
    return this.summarize(await this.getCart(userId, conn));
  }
};

module.exports = CartModel;
