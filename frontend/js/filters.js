/* ═══════════════════════════════════════════
   BARE BREEZE — filters.js
   Product Rendering & Filter Engine
   Footwear Management System | DBMS Project
═══════════════════════════════════════════ */

/* ─── Render Product Cards ─── */
function renderProducts(list) {
  const grid = document.getElementById('products-grid');
  document.getElementById('product-count').textContent = list.length;

  if (!list.length) {
    grid.innerHTML = `
      <div style="color:var(--text-dim);font-size:14px;padding:40px;text-align:center;grid-column:1/-1;">
        No products found.
        <span style="color:var(--gold);cursor:pointer;" onclick="clearFilters()">Clear filters</span>
      </div>`;
    return;
  }

  grid.innerHTML = list.map(p => {
    const off    = Math.round((500 / (p.price + 500)) * 100);
    const wished = DB.wishlist.includes(p.id);
    return `
      <div class="card" data-id="${p.id}">
        ${p.badge ? `<div class="card-badge badge-${p.badge}">${p.badge.toUpperCase()}</div>` : ''}
        <div class="card-wish ${wished ? 'wished' : ''}" onclick="toggleWish(${p.id}, this)">
          ${wished ? '❤️' : '🤍'}
        </div>
        <img class="card-img" src="${p.img}" alt="${p.name}" loading="lazy">
        <div class="card-body">
          <div class="card-brand">${p.brand}</div>
          <div class="card-name">${p.name}</div>
          <div class="card-rating">
            <span class="stars">${'★'.repeat(Math.floor(p.rating))}${'☆'.repeat(5 - Math.floor(p.rating))}</span>
            <span class="rating-count">${p.rating} (${p.reviews})</span>
          </div>
          <div class="card-price">
            <span class="price-now">₹${p.price.toLocaleString()}</span>
            <span class="price-old">₹${(p.price + 500).toLocaleString()}</span>
            <span class="price-off">${off}% off</span>
          </div>
          <div class="card-tags">
            ${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}
            <span class="tag">Sweat: ${p.sweat}</span>
          </div>
          <div class="card-actions">
            <button class="btn-cart" onclick='addToCart(${JSON.stringify(p)})'>Add to Cart</button>
            <button class="btn-custom" onclick='openCustomModal(${JSON.stringify(p)})'>✏️ Custom</button>
          </div>
        </div>
      </div>`;
  }).join('');
}

/* ─── Filter Engine ─── */
function filterProducts() {
  const search      = document.getElementById('search').value.toLowerCase();
  const sweatChecked = [...document.querySelectorAll('.filter-sweat:checked')].map(e => e.value);
  const catChecked   = [...document.querySelectorAll('.filter-cat:checked')].map(e => e.value);
  const maxPrice     = parseInt(document.getElementById('price-slider').value);
  const sort         = document.querySelector('.sort-select').value;

  let filtered = PRODUCTS.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search) || p.tags.some(t => t.toLowerCase().includes(search));
    const matchSweat  = sweatChecked.length ? sweatChecked.includes(p.sweat) : true;
    const matchCat    = catChecked.length   ? catChecked.includes(p.category) : true;
    const matchPrice  = p.price <= maxPrice;
    return matchSearch && matchSweat && matchCat && matchPrice;
  });

  if (sort === 'price-asc')  filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  else if (sort === 'rating')     filtered.sort((a, b) => b.rating - a.rating);
  else if (sort === 'newest')     filtered.sort((a, b) => b.id - a.id);

  renderProducts(filtered);
}

/* ─── Attach checkbox listeners ─── */
document.querySelectorAll('.filter-sweat, .filter-cat').forEach(f => {
  f.addEventListener('change', filterProducts);
});

/* ─── Price Label ─── */
function updatePriceLabel() {
  document.getElementById('price-val').textContent =
    '₹' + parseInt(document.getElementById('price-slider').value).toLocaleString();
}

/* ─── Clear All Filters ─── */
function clearFilters() {
  document.querySelectorAll('.filter-sweat, .filter-cat').forEach(f => f.checked = false);
  document.getElementById('price-slider').value = 5000;
  document.getElementById('price-val').textContent = '₹5,000';
  document.getElementById('search').value = '';
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  filterProducts();
  showToast('Filters cleared', '🔄');
}

/* ─── Size Filter Toggle ─── */
function toggleSizeFilter(el) {
  el.classList.toggle('active');
  filterProducts();
}

/* ─── View: Grid / List ─── */
function setView(type, btn) {
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('products-grid').classList.toggle('list-view', type === 'list');
}

/* ─── Scroll to Product Grid ─── */
function scrollToProducts() {
  document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' });
}