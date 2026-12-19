/* ═══════════════════════════════════════════
   BARE BREEZE — recommendations.js
   AI-Powered Recommendation Engine
   Footwear Management System | DBMS Project
═══════════════════════════════════════════ */

/* ─── Generate Recommendations ─── */
function generateRecommendations() {
  const profile = document.querySelector('input[name="sweat-profile"]:checked')?.value || 'Medium';
  const use     = document.getElementById('rec-use').value;

  /* Scoring Algorithm:
     - Sweat level match     → +40 pts
     - Partial sweat match   → +20 pts
     - Use case category     → +35 pts
     - Rating weight         → +5 pts per star
     - Review count weight   → up to +10 pts
  */
  const useMap = { Running: 'Runner', Casual: 'Casual', Gym: 'Sport', Formal: 'Formal' };

  const scored = PRODUCTS.map(p => {
    let score = 0;

    if (p.sweat === profile) score += 40;
    else if (
      (profile === 'High'   && p.sweat === 'Medium') ||
      (profile === 'Low'    && p.sweat === 'Medium')
    ) score += 20;

    if (p.category === useMap[use]) score += 35;

    score += p.rating * 5;
    score += Math.min(p.reviews / 10, 10);

    return { ...p, score };
  })
  .sort((a, b) => b.score - a.score)
  .slice(0, 6);

  const reasonMap = {
    Running: 'Perfect for your running sessions',
    Casual:  'Great for everyday casual wear',
    Gym:     'Engineered for gym performance',
    Formal:  'Professional & comfortable for office'
  };

  document.getElementById('rec-grid').innerHTML = scored.map(p => `
    <div class="rec-card" onclick='addToCart(${JSON.stringify(p)})'>
      <img src="${p.img}" alt="${p.name}">
      <div class="rec-card-body">
        <div class="rec-card-name">${p.name}</div>
        <div class="rec-card-price">₹${p.price.toLocaleString()}</div>
        <div class="rec-reason">✨ ${reasonMap[use]} · ${p.sweat} sweat control</div>
        <div style="font-size:11px;color:var(--text-dim);margin-top:4px;">
          Match Score: ${Math.round(p.score)}%
        </div>
      </div>
    </div>`).join('');

  showToast('Recommendations generated!', '✨', 'success');
}