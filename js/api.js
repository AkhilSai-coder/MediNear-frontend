/* ============================================================
   MediNear — API Client
   Connects to Spring Boot backend on http://localhost:8080
   ============================================================ */

const API = (() => {
  const BASE = 'http://localhost:8080';

  // ── Token management ──────────────────────────────────────
  const token = {
    get()     { return localStorage.getItem('mn_token'); },
    set(v)    { localStorage.setItem('mn_token', v); },
    remove()  { localStorage.removeItem('mn_token'); },
  };

  const user = {
    get()     { try { return JSON.parse(localStorage.getItem('mn_user')); } catch { return null; } },
    set(v)    { localStorage.setItem('mn_user', JSON.stringify(v)); },
    remove()  { localStorage.removeItem('mn_user'); },
  };

  // ── Base fetch ────────────────────────────────────────────
  async function req(method, path, body = null, auth = true) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && token.get()) headers['Authorization'] = `Bearer ${token.get()}`;

    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(`${BASE}${path}`, opts);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg = data?.message || data?.error || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return data;
  }

  // ── AUTH ──────────────────────────────────────────────────
  async function login(email, password) {
    const data = await req('POST', '/api/auth/login', { email, password }, false);
    token.set(data.data.token);
    user.set(data.data);
    return data.data;
  }

  async function register(payload) {
    const data = await req('POST', '/api/auth/register', payload, false);
    token.set(data.data.token);
    user.set(data.data);
    return data.data;
  }

  function logout() { token.remove(); user.remove(); }

  // ── STORES ────────────────────────────────────────────────
  async function registerStore(storeData) {
    const data = await req('POST', '/api/stores', storeData);
    return data.data;
  }

  async function getMyStores() {
    const data = await req('GET', '/api/stores/my');
    return data.data;
  }

  async function deleteStore(id) {
    const data = await req('DELETE', `/api/stores/${id}`);
    return data;
  }

  // ── INVENTORY ─────────────────────────────────────────────
  async function upsertInventory(storeId, medicineName, quantity) {
    const data = await req('PUT', '/api/inventory', { storeId, medicineName, quantity });
    return data.data;
  }

  async function getStoreInventory(storeId) {
    const data = await req('GET', `/api/inventory/store/${storeId}`);
    return data.data;
  }

  async function deleteInventory(inventoryId) {
    const data = await req('DELETE', `/api/inventory/${inventoryId}`);
    return data;
  }

  // ── MEDICINES ─────────────────────────────────────────────
  async function searchNearby(medicine, latitude, longitude, radius = 5, page = 0, size = 10) {
    const params = new URLSearchParams({ medicine, latitude, longitude, radius, page, size });
    const data = await req('GET', `/api/medicines/nearby?${params}`, null, false);
    return data.data;
  }

  async function autocomplete(q) {
    const data = await req('GET', `/api/medicines/autocomplete?q=${encodeURIComponent(q)}`, null, false);
    return data.data;
  }

  // ── AI CHAT ───────────────────────────────────────────────
  async function aiChat(message, latitude = null, longitude = null) {
    const body = { message };
    if (latitude !== null)  body.latitude  = latitude;
    if (longitude !== null) body.longitude = longitude;
    const data = await req('POST', '/api/ai/chat', body, false);
    return data.data;
  }

  // ── MAPS ──────────────────────────────────────────────────
  async function getRoute(originLat, originLng, destLat, destLng, mode = 'driving') {
    const params = new URLSearchParams({ originLat, originLng, destLat, destLng, mode });
    const data = await req('GET', `/api/maps/route?${params}`, null, false);
    return data.data;
  }

  async function staticMapUrl(lat, lng, label = 'Pharmacy') {
    const params = new URLSearchParams({ lat, lng, label });
    const data = await req('GET', `/api/maps/static-url?${params}`, null, false);
    return data.data;
  }

  return {
    token, user,
    login, register, logout,
    registerStore, getMyStores, deleteStore,
    upsertInventory, getStoreInventory, deleteInventory,
    searchNearby, autocomplete,
    aiChat,
    getRoute, staticMapUrl,
  };
})();
