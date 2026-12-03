// ═══════════════════════════════════════════════════════════════════════════
// CAREERFOLIO CLOUD API — Cloudflare Pages Function (single catch-all router)
//
// Deployed automatically with Pages from /functions. Storage: Cloudflare D1
// (SQLite). Auth: PBKDF2-SHA256 password hashing + HMAC-signed tokens.
//
// Routes:
//   GET  /api/health                 → { ok, db }
//   POST /api/auth/signup            → { token, user }
//   POST /api/auth/login             → { token, user }
//   GET  /api/auth/me                → { user }
//   GET  /api/portfolios             → { portfolios: [...] }        (auth)
//   PUT  /api/portfolios/:id         → { portfolio }                (auth, upsert)
//   DELETE /api/portfolios/:id       → { ok }                       (auth)
//   GET  /api/public/:slug           → { portfolio }                (published only)
// ═══════════════════════════════════════════════════════════════════════════

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const PBKDF2_ITERATIONS = 100000;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });

const b64url = {
  encode: (bytes) => {
    let bin = '';
    for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
};

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function bytesToHex(bytes) {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256,
  );
  return bytesToHex(bits);
}

async function hmac(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return b64url.encode(sig);
}

async function createToken(userId, secret) {
  const payload = b64url.encode(new TextEncoder().encode(JSON.stringify({ uid: userId, exp: Date.now() + TOKEN_TTL_SECONDS * 1000 })));
  const sig = await hmac(secret, payload);
  return `${payload}.${sig}`;
}

async function verifyToken(token, secret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = await hmac(secret, payload);
  if (sig !== expected) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(
      Uint8Array.from(atob(payload.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))),
    );
    if (!data.uid || Date.now() > data.exp) return null;
    return data.uid;
  } catch {
    return null;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeSlug(raw, fallback = 'portfolio') {
  const slug = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || fallback;
}

const publicUser = (row) => ({ id: row.id, name: row.name, email: row.email, plan: row.plan });

const rowToPortfolio = (row) => {
  let data = {};
  try { data = JSON.parse(row.data || '{}'); } catch { data = {}; }
  return {
    ...data,
    id: row.id,
    slug: row.slug,
    templateId: row.template_id,
    published: !!row.published,
    name: row.name,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
  };
};

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const secret = env.AUTH_SECRET || 'dev-only-insecure-secret-change-me';

  if (!env.DB) {
    return json({ error: 'Database not configured. Bind a D1 database as "DB".' }, 503);
  }
  const db = env.DB;

  // ── Health ────────────────────────────────────────────────────────────────
  if (path === '/api/health' && method === 'GET') {
    return json({ ok: true, db: true, time: new Date().toISOString() });
  }

  // ── Auth: signup ──────────────────────────────────────────────────────────
  if (path === '/api/auth/signup' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const name = String(body.name || '').trim().slice(0, 80);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!name) return json({ error: 'Name is required.' }, 400);
    if (!EMAIL_RE.test(email)) return json({ error: 'Please enter a valid email address.' }, 400);
    if (password.length < 6) return json({ error: 'Password must be at least 6 characters.' }, 400);

    const existing = await db.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (existing) return json({ error: 'An account with this email already exists.' }, 409);

    const id = crypto.randomUUID();
    const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
    const passwordHash = await hashPassword(password, salt);
    await db
      .prepare('INSERT INTO users (id, email, name, password_hash, salt, plan, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(id, email, name, passwordHash, salt, 'free', new Date().toISOString())
      .run();

    const token = await createToken(id, secret);
    return json({ token, user: { id, name, email, plan: 'free' } });
  }

  // ── Auth: login ───────────────────────────────────────────────────────────
  if (path === '/api/auth/login' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    const row = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    if (!row) return json({ error: 'Email or password does not match.' }, 401);

    const hash = await hashPassword(password, row.salt);
    if (hash !== row.password_hash) return json({ error: 'Email or password does not match.' }, 401);

    const token = await createToken(row.id, secret);
    return json({ token, user: publicUser(row) });
  }

  // ── Auth: me ──────────────────────────────────────────────────────────────
  if (path === '/api/auth/me' && method === 'GET') {
    const uid = await verifyToken((request.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''), secret);
    if (!uid) return json({ error: 'Not authenticated.' }, 401);
    const row = await db.prepare('SELECT * FROM users WHERE id = ?').bind(uid).first();
    if (!row) return json({ error: 'Account not found.' }, 404);
    return json({ user: publicUser(row) });
  }

  // ── Public: published portfolio by slug (no auth) ─────────────────────────
  const publicMatch = path.match(/^\/api\/public\/([^/]+)$/);
  if (publicMatch && method === 'GET') {
    const slug = decodeURIComponent(publicMatch[1]).toLowerCase();
    const row = await db
      .prepare('SELECT * FROM portfolios WHERE slug = ? AND published = 1 LIMIT 1')
      .bind(slug)
      .first();
    if (!row) return json({ error: 'Portfolio not found.' }, 404);
    return json({ portfolio: rowToPortfolio(row) });
  }

  // ── Everything below requires auth ────────────────────────────────────────
  const uid = await verifyToken((request.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''), secret);
  if (!uid) return json({ error: 'Not authenticated.' }, 401);

  // ── Portfolios: list ──────────────────────────────────────────────────────
  if (path === '/api/portfolios' && method === 'GET') {
    const { results } = await db
      .prepare('SELECT * FROM portfolios WHERE user_id = ? ORDER BY updated_at DESC')
      .bind(uid)
      .all();
    return json({ portfolios: (results || []).map(rowToPortfolio) });
  }

  // ── Portfolios: upsert ────────────────────────────────────────────────────
  const upsertMatch = path.match(/^\/api\/portfolios\/([^/]+)$/);
  if (upsertMatch && method === 'PUT') {
    const id = decodeURIComponent(upsertMatch[1]);
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return json({ error: 'Invalid portfolio payload.' }, 400);

    const existing = await db
      .prepare('SELECT id, user_id FROM portfolios WHERE id = ?')
      .bind(id)
      .first();
    if (existing && existing.user_id !== uid) return json({ error: 'Not allowed.' }, 403);

    // Slug: sanitise, make unique across all users (public URLs are global).
    let slug = sanitizeSlug(body.slug || body.name || id);
    const taken = await db
      .prepare('SELECT id FROM portfolios WHERE slug = ? AND id != ?')
      .bind(slug, id)
      .first();
    if (taken) slug = `${slug}-${id.slice(0, 6).toLowerCase().replace(/[^a-z0-9]/g, '')}`;

    const now = new Date().toISOString();
    const dataJson = JSON.stringify({
      ...body,
      id,
      slug,
      templateId: body.templateId || 'bento',
      published: body.published ? 1 : 0,
      updatedAt: now,
    });

    if (existing) {
      await db
        .prepare('UPDATE portfolios SET slug = ?, name = ?, template_id = ?, published = ?, data = ?, updated_at = ? WHERE id = ? AND user_id = ?')
        .bind(slug, String(body.name || '').slice(0, 120), body.templateId || 'bento', body.published ? 1 : 0, dataJson, now, id, uid)
        .run();
    } else {
      await db
        .prepare('INSERT INTO portfolios (id, user_id, slug, name, template_id, published, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, uid, slug, String(body.name || '').slice(0, 120), body.templateId || 'bento', body.published ? 1 : 0, dataJson, now, now)
        .run();
    }

    const row = await db.prepare('SELECT * FROM portfolios WHERE id = ? AND user_id = ?').bind(id, uid).first();
    return json({ portfolio: row ? rowToPortfolio(row) : null });
  }

  // ── Portfolios: delete ────────────────────────────────────────────────────
  const deleteMatch = path.match(/^\/api\/portfolios\/([^/]+)$/);
  if (deleteMatch && method === 'DELETE') {
    const id = decodeURIComponent(deleteMatch[1]);
    await db.prepare('DELETE FROM portfolios WHERE id = ? AND user_id = ?').bind(id, uid).run();
    return json({ ok: true });
  }

  return json({ error: 'Not found.' }, 404);
}
