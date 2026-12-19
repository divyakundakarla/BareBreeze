/* ═══════════════════════════════════════════
   BARE BREEZE — cart.js
   Cart Engine & Order Management
   Footwear Management System | DBMS Project
═══════════════════════════════════════════ */

let cart = [];

/* ─── Add Item to Cart ─── */
function addToCart(item, customization = null) {
  const cartItem = { ...item, cartId: Date.now(), customization };
  cart.push(cartItem);
  updateCartUI();
  showToast(`${item.name} added to cart!`, '🛒', 'success');
  document.getElementById('cart-drawer').classList.add('open');
}

/* ─── Remove Item from Cart ─── */
function removeFromCart(cartId) {
  cart = cart.filter(i => i.cartId !== cartId);
  updateCartUI();
  showToast('Item removed', '🗑️');
}

/* ─── Re-render Cart UI ─── */
function updateCartUI() {
  const count = cart.length;
  document.getElementById('count').textContent = count;

  const list   = document.getElementById('cart-items-list');
  const footer = document.getElementById('cart-footer');

  if (!count) {
    list.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <div>Your cart is empty</div>
      </div>`;
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'block';

  let subtotal = 0;
  list.innerHTML = cart.map(i => {
    subtotal += i.price;
    const meta = i.customization
      ? `${i.customization.color} · ${i.customization.size} · ${i.customization.material}`
      : 'Standard · UK 8';
    return `
      <div class="cart-item">
        <img class="cart-item-img" src="${i.img}" alt="${i.name}">
        <div class="cart-item-info">
          <div class="cart-item-name">${i.name}</div>
          <div class="cart-item-meta">${meta}</div>
          <div class="cart-item-price">₹${i.price.toLocaleString()}</div>
          <button class="cart-item-remove" onclick="removeFromCart(${i.cartId})">Remove</button>
        </div>
      </div>`;
  }).join('');

  const discount = subtotal > 2500 ? Math.round(subtotal * 0.1) : 0;
  document.getElementById('cart-subtotal').textContent = '₹' + subtotal.toLocaleString();
  document.getElementById('cart-discount').textContent = discount ? '-₹' + discount.toLocaleString() : '₹0';
  document.getElementById('cart-total').textContent    = '₹' + (subtotal - discount).toLocaleString();
}

/* ─── Toggle Cart Drawer ─── */
function toggleCart() {
  document.getElementById('cart-drawer').classList.toggle('open');
}

/* ─── Place Order ─── */
function placeOrder() {
  if (!DB.currentUser) {
    showToast('Please login to place order!', '⚠️', 'error');
    openAuth();
    return;
  }
  if (!cart.length) { showToast('Cart is empty!', '⚠️'); return; }

  const total = cart.reduce((s, i) => s + i.price, 0);
  const order = DB.addOrder([...cart], total);
  cart = [];
  updateCartUI();
  toggleCart();
  showToast(`Order ${order.id} placed! 🎉`, '✅', 'success');
  setTimeout(() => { openTab('orders'); }, 1000);
}

/* ─── Render Orders Page ─── */
function renderOrders() {
  const orders    = DB.getUserOrders();
  const container = document.getElementById('order-cards');

  if (!orders.length) {
    container.innerHTML = `
      <div style="color:var(--text-dim);font-size:14px;padding:40px;text-align:center;grid-column:1/-1;">
        No orders yet. <span style="color:var(--gold);cursor:pointer;" onclick="openTab('shop')">Start shopping →</span>
      </div>`;
    return;
  }

  container.innerHTML = orders.map(o => {
    const statuses = { Processing: 'processing', Shipped: 'shipping', Delivered: 'delivered' };
    const sc = statuses[o.status] || 'processing';
    return `
      <div class="order-card">
        <div class="order-card-header">
          <span class="order-id">Order #${o.id}</span>
          <span class="order-date">${o.date}</span>
        </div>
        <div class="order-items-list">
          ${o.items.slice(0, 2).map(i => `
            <div class="order-item-row">
              <img src="${i.img}" alt="${i.name}">
              <div class="order-item-row-info">
                <strong>${i.name}</strong>
                <span>₹${i.price.toLocaleString()}</span>
              </div>
            </div>`).join('')}
          ${o.items.length > 2
            ? `<div style="font-size:12px;color:var(--text-dim);padding:8px 0;">+${o.items.length - 2} more items</div>`
            : ''}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="order-status status-${sc}">${o.status}</span>
          <strong style="color:var(--gold);">₹${o.total.toLocaleString()}</strong>
        </div>
      </div>`;
  }).join('');
}