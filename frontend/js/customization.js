/* ═══════════════════════════════════════════
   BARE BREEZE — customization.js
   Shoe Customization Engine
   Footwear Management System | DBMS Project
═══════════════════════════════════════════ */

let currentCustomItem = null;
let customExtra = 0;

/* ─── Open Customization Modal ─── */
function openCustomModal(product) {
  currentCustomItem = product;
  customExtra = 0;

  document.getElementById('custom-img').src           = product.img;
  document.getElementById('custom-name-label').textContent = product.name;
  document.getElementById('custom-total').textContent  = '₹' + product.price.toLocaleString();
  document.getElementById('engrave-text').value        = '';

  document.querySelectorAll('.color-dot').forEach((d, i) => d.classList.toggle('selected', i === 0));
  document.querySelectorAll('.size-opt').forEach((s, i) => s.classList.toggle('active', i === 2));
  document.querySelectorAll('.material-opt').forEach((m, i) => m.classList.toggle('active', i === 0));

  document.getElementById('custom-modal').classList.add('open');
}

/* ─── Close Customization Modal ─── */
function closeCustomModal() {
  document.getElementById('custom-modal').classList.remove('open');
}

/* ─── Color Selection ─── */
function selectColor(el) {
  document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('selected'));
  el.classList.add('selected');
}

/* ─── Size Selection ─── */
function selectSize(el) {
  document.querySelectorAll('.size-opt').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
}

/* ─── Material Selection ─── */
function selectMaterial(el, extra) {
  document.querySelectorAll('.material-opt').forEach(m => m.classList.remove('active'));
  el.classList.add('active');
  customExtra = extra;
  updateCustomTotal();
}

/* ─── Recalculate Custom Price ─── */
function updateCustomTotal() {
  if (!currentCustomItem) return;
  const total = currentCustomItem.price + customExtra;
  document.getElementById('custom-total').textContent = '₹' + total.toLocaleString();
}

/* ─── Add Customized Item to Cart ─── */
function addCustomToCart() {
  if (!currentCustomItem) return;

  const color    = document.querySelector('.color-dot.selected')?.dataset.color || 'Midnight Black';
  const size     = document.querySelector('.size-opt.active')?.textContent      || 'UK 8';
  const material = document.querySelector('.material-opt.active strong')?.textContent || 'Standard';
  const engrave  = document.getElementById('engrave-text').value;

  const customized = {
    ...currentCustomItem,
    price: currentCustomItem.price + customExtra,
    customization: { color, size, material, engrave }
  };

  addToCart(customized, customized.customization);
  closeCustomModal();
}