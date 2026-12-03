/**
 * Cloudflare cloud-sync layer for Careerfolio.
 *
 * The app stays 100% functional with localStorage alone (local demo mode).
 * When a Cloudflare Pages deployment with the /api Function + D1 binding is
 * live, this module transparently upgrades the experience:
 *
 *   • Accounts + passwords live in D1 (PBKDF2-hashed, HMAC-signed sessions).
 *   • Portfolio edits sync to the cloud (write-behind queue, debounced).
 *   • Published portfolios are served from the database on public URLs.
 *
 * Every cloud call fails soft: on any error the app falls back to local
 * behaviour, so the demo never breaks because the backend is missing.
 */

const TOKEN_KEY = 'cf-token';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

// ── Health detection ──────────────────────────────────────────────────────────

let healthPromise = null;

export function cloudHealth() {
  if (!healthPromise) {
    healthPromise = (async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 3000);
        const res = await fetch('/api/health', { signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok) return false;
        const data = await res.json();
        return !!(data && data.ok && data.db);
      } catch {
        return false;
      }
    })();
  }
  return healthPromise;
}

// ── Token ─────────────────────────────────────────────────────────────────────

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY) || null; } catch { return null; }
}
export function setToken(token) {
  try { localStorage.setItem(TOKEN_KEY, token); } catch { /* ignore */ }
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
}

async function api(path, { method = 'GET', body, auth = true, timeoutMs = 10000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const headers = { 'content-type': 'application/json' };
    if (auth) {
      const token = getToken();
      if (token) headers.authorization = `Bearer ${token}`;
    }
    const res = await fetch(path, {
      method,
      headers,
      body: body != null ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

// ── Cloud API surface ─────────────────────────────────────────────────────────

export const cloud = {
  async signup({ name, email, password }) {
    const data = await api('/api/auth/signup', { method: 'POST', body: { name, email, password }, auth: false });
    setToken(data.token);
    return data.user;
  },
  async login({ email, password }) {
    const data = await api('/api/auth/login', { method: 'POST', body: { email, password }, auth: false });
    setToken(data.token);
    return data.user;
  },
  async me() {
    const data = await api('/api/auth/me');
    return data.user;
  },
  async listPortfolios() {
    const data = await api('/api/portfolios');
    return Array.isArray(data.portfolios) ? data.portfolios : [];
  },
  async upsertPortfolio(portfolio) {
    const data = await api(`/api/portfolios/${encodeURIComponent(portfolio.id)}`, {
      method: 'PUT',
      body: portfolio,
    });
    return data.portfolio;
  },
  async deletePortfolio(id) {
    await api(`/api/portfolios/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
  async getPublicPortfolio(slug) {
    const data = await api(`/api/public/${encodeURIComponent(slug)}`, { auth: false });
    return data.portfolio || null;
  },
};

export async function fetchPublicPortfolio(slug) {
  if (await cloudHealth()) {
    try {
      const remote = await cloud.getPublicPortfolio(slug);
      if (remote) return remote;
    } catch { /* fall through to local */ }
  }
  return null;
}

// ── Current session helper (shared with the store) ────────────────────────────

export function readCloudSession() {
  try {
    const raw = localStorage.getItem('cf-user');
    const session = raw ? JSON.parse(raw) : null;
    return session && session.cloud && getToken() ? session : null;
  } catch {
    return null;
  }
}

// ── Write-behind sync queue ───────────────────────────────────────────────────
//
// `pushList(next)` diffs against the last synced snapshot and queues the
// changed/new portfolios for upload plus the missing ones for deletion.
// Uploads are debounced and replayed sequentially; failures are retried once
// on the next push. Nothing here blocks or throws into the UI.

const PUSH_DEBOUNCE_MS = 1200;

const lastSynced = new Map(); // id -> updatedAt
const pendingUpserts = new Map(); // id -> portfolio
const pendingDeletes = new Set();
let pushTimer = null;
let draining = false;

export function primeSyncSnapshot(list) {
  if (!Array.isArray(list)) return;
  for (const p of list) {
    if (p && p.id) lastSynced.set(p.id, p.updatedAt || p.createdAt || '');
  }
}

export function resetSyncSnapshot() {
  lastSynced.clear();
  pendingUpserts.clear();
  pendingDeletes.clear();
}

function scheduleDrain() {
  if (pushTimer) return;
  pushTimer = setTimeout(async () => {
    pushTimer = null;
    if (draining) return;
    draining = true;
    try {
      const session = readCloudSession();
      if (!session) return;

      for (const id of pendingDeletes) {
        pendingDeletes.delete(id);
        try { await cloud.deletePortfolio(id); } catch { /* retried next push */ }
      }
      for (const [id, portfolio] of pendingUpserts) {
        pendingUpserts.delete(id);
        try {
          const saved = await cloud.upsertPortfolio(portfolio);
          if (saved && saved.id) lastSynced.set(saved.id, saved.updatedAt || '');
        } catch (err) {
          // 401/403 → token invalid, drop queue to avoid hammering.
          if (err.status === 401 || err.status === 403) {
            pendingUpserts.clear();
            return;
          }
          pendingUpserts.set(id, portfolio); // retry on next push
        }
      }
    } finally {
      draining = false;
    }
  }, PUSH_DEBOUNCE_MS);
}

export function pushList(next) {
  if (!Array.isArray(next)) return;
  const session = readCloudSession();
  if (!session) return;

  const seen = new Set();
  for (const p of next) {
    if (!p || !p.id) continue;
    seen.add(p.id);
    const stamp = p.updatedAt || p.createdAt || '';
    const synced = lastSynced.get(p.id);
    if (synced === undefined) {
      // Never synced → upload if it is not the shared seed demo.
      if (p.id !== 'ankur-rana-featured') pendingUpserts.set(p.id, p);
    } else if (stamp && stamp !== synced) {
      pendingUpserts.set(p.id, p);
    }
  }
  for (const id of lastSynced.keys()) {
    if (!seen.has(id)) {
      lastSynced.delete(id);
      pendingUpserts.delete(id);
      pendingDeletes.add(id);
    }
  }
  if (pendingUpserts.size > 0 || pendingDeletes.size > 0) scheduleDrain();
}
