// ---------- Shared helpers ----------

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

function showMsg(el, text, type) {
  el.textContent = text;
  el.className = `form-msg ${type}`;
}

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

// ---------- Nav: reflect logged-in state ----------

async function renderNav() {
  const slot = document.getElementById('nav-auth-slot');
  if (!slot) return;
  try {
    const me = await api('/api/me');
    slot.innerHTML = `
      <span>Hi, ${me.username}</span>
      <a href="/dashboard.html">Dashboard</a>
      <button id="logout-btn">Log out</button>
    `;
    document.getElementById('logout-btn').addEventListener('click', async () => {
      await api('/api/logout', { method: 'POST' });
      window.location.href = '/index.html';
    });
  } catch {
    slot.innerHTML = `
      <a href="/login.html">Log in</a>
      <a href="/register.html" class="btn btn-primary">Create account</a>
    `;
  }
}

// ---------- Marketplace listings ----------

function cartridgeCard(listing, { showRemove = false } = {}) {
  return `
    <div class="cartridge" data-id="${listing.id}">
      <span class="game-tag">${escapeHtml(listing.game)}</span>
      <h3>${escapeHtml(listing.title)}</h3>
      <p class="desc">${escapeHtml(listing.description)}</p>
      <div class="meta">
        <span class="seller">by ${escapeHtml(listing.seller_name)}</span>
        <span class="price">${money(listing.price)}</span>
      </div>
      ${showRemove ? `<button class="remove-btn" data-remove="${listing.id}">Remove listing</button>` : ''}
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

async function loadMarketplace() {
  const grid = document.getElementById('listings-grid');
  const count = document.getElementById('listings-count');
  if (!grid) return;
  const listings = await api('/api/listings');
  count.textContent = `${listings.length} account${listings.length === 1 ? '' : 's'} listed`;
  grid.innerHTML = listings.length
    ? listings.map((l) => cartridgeCard(l)).join('')
    : '<div class="empty-state">No accounts listed yet. Be the first to sell one.</div>';
}

document.addEventListener('DOMContentLoaded', () => {
  renderNav();
  loadMarketplace();
});
