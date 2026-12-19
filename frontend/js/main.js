/* ═══════════════════════════════════════════
   BARE BREEZE — main.js
   App Initialisation, Navigation & Utilities
   Footwear Management System | DBMS Project
═══════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   COVER / SPLASH SCREEN
═══════════════════════════════════════════ */
setTimeout(enterSite, 4000);   /* Auto-dismiss after 4 seconds */

function enterSite() {
  const cover = document.getElementById('cover');
  cover.style.opacity    = '0';
  cover.style.transition = '0.8s';
  setTimeout(() => {
    cover.style.display = 'none';
    document.getElementById('main').style.display = 'block';
  }, 800);
}

/* ═══════════════════════════════════════════
   TAB NAVIGATION
═══════════════════════════════════════════ */
function openTab(name) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));

  document.getElementById('tab-' + name).classList.add('active');

  const tabs = [...document.querySelectorAll('.nav-tab')];
  const map  = { shop: 0, recommend: 1, orders: 2, about: 3 };
  if (map[name] !== undefined) tabs[map[name]]?.classList.add('active');

  if (name === 'orders') renderOrders();
}

/* ═══════════════════════════════════════════
   TOAST NOTIFICATIONS
═══════════════════════════════════════════ */
function showToast(msg, icon = 'ℹ️', type = '') {
  const container = document.getElementById('toast');
  const toast     = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icon}</span><span>${msg}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity    = '0';
    toast.style.transition = '0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ═══════════════════════════════════════════
   CLOSE MODALS ON OUTSIDE CLICK
═══════════════════════════════════════════ */
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', function (e) {
    if (e.target === this) this.classList.remove('open');
  });
});

/* ═══════════════════════════════════════════
   RESTORE SESSION (if user was logged in)
═══════════════════════════════════════════ */
if (DB.currentUser) {
  document.getElementById('user-label').textContent = DB.currentUser.name.split(' ')[0];
}

/* ═══════════════════════════════════════════
   INITIALISE APP
═══════════════════════════════════════════ */
filterProducts();   /* Load products on page start */
