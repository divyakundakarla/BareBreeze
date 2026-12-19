/* ═══════════════════════════════════════════
   BARE BREEZE — auth.js
   User Authentication Engine
   Footwear Management System | DBMS Project
═══════════════════════════════════════════ */

/* ─── Open / Close Auth Modal ─── */
function openAuth() {
  if (DB.currentUser) {
    showToast(`Logged out. Bye ${DB.currentUser.name}! 👋`, '👤');
    DB.currentUser = null;
    localStorage.removeItem('bb_current');
    document.getElementById('user-label').textContent = 'Login';
    return;
  }
  document.getElementById('auth-modal').classList.add('open');
}

function closeAuth() {
  document.getElementById('auth-modal').classList.remove('open');
}

/* ─── Switch between Login / Register tabs ─── */
function switchAuth(tab) {
  document.querySelectorAll('.auth-tab').forEach((t, i) =>
    t.classList.toggle('active',
      (i === 0 && tab === 'login') || (i === 1 && tab === 'register')
    )
  );
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
  document.getElementById('form-' + tab).classList.add('active');
}

/* ─── Login ─── */
function loginUser() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;

  if (!email || !pass) { showToast('Fill all fields!', '⚠️', 'error'); return; }

  const user = DB.findUser(email);
  if (!user || user.password !== pass) {
    showToast('Invalid email or password', '❌', 'error');
    return;
  }

  DB.saveUser(user);
  document.getElementById('user-label').textContent = user.name.split(' ')[0];
  showToast(`Welcome back, ${user.name}! 🎉`, '👤', 'success');
  closeAuth();
}

/* ─── Register ─── */
function registerUser() {
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-pass').value;

  if (!name || !email || !pass) { showToast('Fill all fields!', '⚠️', 'error'); return; }
  if (pass.length < 6)          { showToast('Password must be 6+ characters', '⚠️', 'error'); return; }
  if (DB.findUser(email))       { showToast('Email already registered!', '❌', 'error'); return; }

  const user = DB.addUser(name, email, pass);
  DB.saveUser(user);
  document.getElementById('user-label').textContent = user.name.split(' ')[0];
  showToast(`Account created! Welcome, ${name}! 🎉`, '✅', 'success');
  closeAuth();
}

/* ─── Wishlist Toggle ─── */
function toggleWish(id, el) {
  const idx = DB.wishlist.indexOf(id);
  if (idx > -1) {
    DB.wishlist.splice(idx, 1);
    el.textContent = '🤍';
    el.classList.remove('wished');
    showToast('Removed from wishlist', '🤍');
  } else {
    DB.wishlist.push(id);
    el.textContent = '❤️';
    el.classList.add('wished');
    showToast('Added to wishlist!', '❤️');
  }
  DB.saveWishlist();
}