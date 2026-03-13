/* ============================================================
   MediNear — Utility Functions
   ============================================================ */

// ── Toast Notification ──────────────────────────────────────
function showToast(message, type = 'info', duration = 4000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-msg">${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ── Loading State ───────────────────────────────────────────
function setLoading(btn, loading, loadingText = 'Loading...') {
  if (!btn) return;
  if (loading) {
    btn._origText = btn.innerHTML;
    btn.innerHTML = `<span class="spinner"></span> ${loadingText}`;
    btn.disabled = true;
  } else {
    btn.innerHTML = btn._origText || btn.innerHTML;
    btn.disabled = false;
  }
}

// ── Auth Guard ──────────────────────────────────────────────
function requireAuth(role = null) {
  const user = API.token.get() ? API.user.get() : null;
  if (!user) {
    window.location.href = '/index.html';
    return null;
  }
  if (role && user.role !== role) {
    window.location.href = '/index.html';
    return null;
  }
  return user;
}

// ── Format ──────────────────────────────────────────────────
function formatDistance(km) {
  if (!km && km !== 0) return '—';
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)}km`;
}

function formatStock(qty) {
  if (qty === 0) return '<span class="badge badge-danger">Out of Stock</span>';
  if (qty < 10) return `<span class="badge badge-warning">${qty} left</span>`;
  return `<span class="badge badge-success">${qty} in stock</span>`;
}

function getInitials(name) {
  if (!name) return 'U';
  return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
}

// ── Debounce ────────────────────────────────────────────────
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}

// ── Get User Location ────────────────────────────────────────
function getUserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      e => reject(e),
      { timeout: 8000 }
    );
  });
}

// ── Form Validation ──────────────────────────────────────────
function clearErrors(form) {
  form.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
  form.querySelectorAll('.form-error').forEach(el => el.remove());
}

function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.classList.add('error');
  const err = document.createElement('p');
  err.className = 'form-error';
  err.textContent = message;
  field.parentNode.insertBefore(err, field.nextSibling);
}

// ── Confirm Dialog ───────────────────────────────────────────
function confirm(message, title = 'Confirm') {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal" style="max-width:400px">
        <div class="modal-header">
          <h3 style="font-size:1.1rem">${title}</h3>
        </div>
        <div class="modal-body">
          <p style="color:var(--text-secondary)">${message}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" id="confirmNo">Cancel</button>
          <button class="btn btn-danger" id="confirmYes">Confirm</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.querySelector('#confirmYes').onclick = () => { overlay.remove(); resolve(true); };
    overlay.querySelector('#confirmNo').onclick  = () => { overlay.remove(); resolve(false); };
  });
}

// ── Update Nav User ──────────────────────────────────────────
function updateNavUser(user) {
  const nameEl  = document.getElementById('navUserName');
  const avaEl   = document.getElementById('navAvatar');
  const roleEl  = document.getElementById('navUserRole');
  if (nameEl) nameEl.textContent = user?.name || 'User';
  if (avaEl)  avaEl.textContent  = getInitials(user?.name);
  if (roleEl) roleEl.textContent = user?.role || '';
}


// distance

function calculateDistance(lat1, lon1, lat2, lon2) {

  const R = 6371; // earth radius km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}


// ── Create Pharmacy Card ─────────────────────────────────────
function createPharmacyCard(store, userLat, userLng) {

  // ---- Calculate distance if user location available ----
  if (userLat && userLng && store.latitude && store.longitude) {

    const R = 6371; // Earth radius in km

    const dLat = (store.latitude - userLat) * Math.PI / 180;
    const dLon = (store.longitude - userLng) * Math.PI / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(userLat * Math.PI / 180) *
      Math.cos(store.latitude * Math.PI / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    store.distanceKm = R * c;
  }

  const card = document.createElement('div');
  card.className = 'pharmacy-card animate-in';

  card.innerHTML = `
    <div class="pharmacy-card-map">
      <div class="pharmacy-card-map-placeholder">🗺️</div>
    </div>

    <div class="pharmacy-card-body">

      <div class="pharmacy-card-name">${escHtml(store.storeName)}</div>

      <div class="pharmacy-card-meta">
        <svg width="13" height="13" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
        ${escHtml(store.address || '')}
      </div>

      <div class="pharmacy-card-meta" style="gap:14px">
        <span>📍 ${formatDistance(store.distanceKm)}</span>
        ${store.quantity != null ? formatStock(store.quantity) : ''}
      </div>

      ${store.phone ? `
      <div class="pharmacy-card-meta">
        📞 ${escHtml(store.phone)}
      </div>` : ''}

      <div class="pharmacy-card-actions">

        <button class="btn btn-outline btn-sm"
          onclick="getDirections(${store.latitude},${store.longitude},'${escHtml(store.storeName)}')">
          🧭 Directions
        </button>

        ${store.phone ? `
        <a href="tel:${escHtml(store.phone)}" class="btn btn-ghost btn-sm">
          📞 Call
        </a>` : ''}

      </div>

    </div>
  `;

  // ---- Load map preview image (optional) ----
  if (store.latitude && store.longitude) {
    API.staticMapUrl(store.latitude, store.longitude, store.storeName)
      .then(url => {
        const mapDiv = card.querySelector('.pharmacy-card-map');
        if (url && mapDiv) {
          mapDiv.innerHTML = `
            <img src="${url}" alt="Map"
            onerror="this.parentNode.innerHTML='<div class=pharmacy-card-map-placeholder>🗺️</div>'" />
          `;
        }
      })
      .catch(() => {});
  }

  return card;
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// ── Directions Modal ─────────────────────────────────────────
window.getDirections = function(destLat, destLng) {

  const url = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}&travelmode=driving`;

  window.open(url, "_blank");

};
