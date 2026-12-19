/* ═══════════════════════════════════════════
   BARE BREEZE — db.js
   Simulated Database Layer (Frontend Storage)
   Footwear Management System | DBMS Project
═══════════════════════════════════════════ */

const DB = {
  /* ─── Load from localStorage ─── */
  users: JSON.parse(localStorage.getItem('bb_users') || '[]'),
  orders: JSON.parse(localStorage.getItem('bb_orders') || '[]'),
  currentUser: JSON.parse(localStorage.getItem('bb_current') || 'null'),
  wishlist: JSON.parse(localStorage.getItem('bb_wishlist') || '[]'),

  /* ─── Save Methods ─── */
  saveUsers()   { localStorage.setItem('bb_users',   JSON.stringify(this.users)); },
  saveOrders()  { localStorage.setItem('bb_orders',  JSON.stringify(this.orders)); },
  saveWishlist(){ localStorage.setItem('bb_wishlist', JSON.stringify(this.wishlist)); },
  saveUser(u)   {
    localStorage.setItem('bb_current', JSON.stringify(u));
    this.currentUser = u;
  },

  /* ─── User Queries ─── */
  findUser(email) {
    return this.users.find(u => u.email === email);
  },

  addUser(name, email, pass) {
    const user = {
      id: Date.now(),
      name,
      email,
      password: pass,
      createdAt: new Date().toISOString()
    };
    this.users.push(user);
    this.saveUsers();
    return user;
  },

  /* ─── Order Queries ─── */
  addOrder(items, total) {
    const order = {
      id: 'BB' + Date.now(),
      userId: this.currentUser?.id,
      items,
      total,
      status: 'Processing',
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric'
      })
    };
    this.orders.push(order);
    this.saveOrders();
    return order;
  },

  getUserOrders() {
    if (!this.currentUser) return [];
    return this.orders.filter(o => o.userId === this.currentUser.id);
  }
};