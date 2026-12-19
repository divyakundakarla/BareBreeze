// models/orderModel.js — orders + order_items; placement is one ACID transaction
const pool = require('../config/db');
const CartModel = require('./cartModel');

const fmt = (o, items) => ({
  id: o.id, userId: o.user_id, subtotal: o.subtotal, discount: o.discount, total: o.total,
  status: o.status, createdAt: o.created_at,
  date: new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  items: items.map(i => ({ productId: i.product_id, name: i.product_name, price: i.unit_price, customizationId: i.customization_id }))
});

const OrderModel = {
  // Places an order from the user's cart: locks stock rows, deducts stock, writes order, clears cart.
  // Throws an Error with .status = 400/409 for business-rule failures; rolls back on any error.
  async placeFromCart(userId) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const summary = await CartModel.getSummary(userId, conn);
      if (!summary.count) throw Object.assign(new Error('Cart is empty'), { status: 400 });

      // Count requested quantity per product and lock those product rows (prevents overselling)
      const qty = {};
      summary.items.forEach(i => { qty[i.productId] = (qty[i.productId] || 0) + 1; });
      const ids = Object.keys(qty);
      const [stockRows] = await conn.query(
        `SELECT id, name, stock FROM products WHERE id IN (${ids.map(() => '?').join(',')}) FOR UPDATE`, ids);
      for (const p of stockRows) {
        if (p.stock < qty[p.id])
          throw Object.assign(new Error(`Insufficient stock for ${p.name} (only ${p.stock} left)`), { status: 409 });
      }
      for (const id of ids) await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [qty[id], id]);

      const orderId = 'BB' + Date.now() + Math.floor(Math.random() * 90 + 10);
      await conn.query('INSERT INTO orders (id,user_id,subtotal,discount,total) VALUES (?,?,?,?,?)',
        [orderId, userId, summary.subtotal, summary.discount, summary.total]);
      for (const i of summary.items) {
        await conn.query(
          'INSERT INTO order_items (order_id,product_id,product_name,unit_price,customization_id) VALUES (?,?,?,?,?)',
          [orderId, i.productId, i.name, i.price, i.customization ? i.customization.id : null]);
      }
      await CartModel.clearCart(userId, conn);
      await conn.commit();
      return this.findById(orderId);
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async getByUser(userId) {
    const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC', [userId]);
    return Promise.all(orders.map(async o => {
      const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [o.id]);
      return fmt(o, items);
    }));
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    if (!rows[0]) return null;
    const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
    return fmt(rows[0], items);
  }
};

module.exports = OrderModel;
