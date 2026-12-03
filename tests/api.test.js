// E2E-style smoke tests for the Cloudflare Pages Function API
// (functions/api/[[route]].js) against an in-memory D1 emulation.
// Covers: health, signup/login validation + auth, token auth, portfolio
// upsert/list/delete, ownership, slug uniqueness, and public published reads.

import { describe, it, expect } from 'vitest';
import { onRequest } from '../functions/api/[[route]].js';

const SECRET = 'test-secret';

function makeDb() {
  const users = [];
  const portfolios = [];
  const now = () => new Date().toISOString();

  const eq = (a, b) => a === b;

  function apply(sql, args) {
    // SELECT id FROM users WHERE email = ?
    if (sql.startsWith('SELECT id FROM users WHERE email')) {
      const u = users.find((u) => eq(u.email, args[0]));
      return { first: u ? { id: u.id } : null };
    }
    if (sql.startsWith('SELECT * FROM users WHERE email')) {
      return { first: users.find((u) => eq(u.email, args[0])) || null };
    }
    if (sql.startsWith('SELECT * FROM users WHERE id')) {
      return { first: users.find((u) => eq(u.id, args[0])) || null };
    }
    if (sql.startsWith('INSERT INTO users')) {
      users.push({
        id: args[0], email: args[1], name: args[2], password_hash: args[3],
        salt: args[4], plan: args[5], created_at: args[6],
      });
      return { run: { success: true } };
    }
    if (sql.startsWith('SELECT * FROM portfolios WHERE slug = ? AND published')) {
      return {
        first: portfolios.find((p) => eq(p.slug, args[0]) && p.published === 1) || null,
      };
    }
    if (sql.startsWith('SELECT * FROM portfolios WHERE user_id')) {
      return {
        all: portfolios
          .filter((p) => eq(p.user_id, args[0]))
          .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))),
      };
    }
    if (sql.startsWith('SELECT id, user_id FROM portfolios WHERE id')) {
      return { first: portfolios.find((p) => eq(p.id, args[0])) || null };
    }
    if (sql.startsWith('SELECT id FROM portfolios WHERE slug = ? AND id != ?')) {
      return { first: portfolios.find((p) => eq(p.slug, args[0]) && !eq(p.id, args[1])) || null };
    }
    if (sql.startsWith('UPDATE portfolios')) {
      const p = portfolios.find((p) => eq(p.id, args[6]) && eq(p.user_id, args[7]));
      if (p) {
        p.slug = args[0]; p.name = args[1]; p.template_id = args[2];
        p.published = args[3]; p.data = args[4]; p.updated_at = args[5];
      }
      return { run: { success: !!p } };
    }
    if (sql.startsWith('INSERT INTO portfolios')) {
      portfolios.push({
        id: args[0], user_id: args[1], slug: args[2], name: args[3],
        template_id: args[4], published: args[5], data: args[6],
        created_at: args[7], updated_at: args[8],
      });
      return { run: { success: true } };
    }
    if (sql.startsWith('SELECT * FROM portfolios WHERE id = ? AND user_id')) {
      return { first: portfolios.find((p) => eq(p.id, args[0]) && eq(p.user_id, args[1])) || null };
    }
    if (sql.startsWith('DELETE FROM portfolios')) {
      const idx = portfolios.findIndex((p) => eq(p.id, args[0]) && eq(p.user_id, args[1]));
      if (idx >= 0) portfolios.splice(idx, 1);
      return { run: { success: idx >= 0 } };
    }
    throw new Error('Unexpected SQL in test mock: ' + sql);
  }

  return {
    _users: users,
    _portfolios: portfolios,
    prepare(sql) {
      return {
        bind(...args) {
          const result = apply(sql, args);
          return {
            first: async () => ('first' in result ? result.first : null),
            all: async () => ({ results: result.all || [] }),
            run: async () => result.run || { success: true },
          };
        },
      };
    },
  };
}

function makeEnv() {
  return { DB: makeDb(), AUTH_SECRET: SECRET };
}

const req = (path, { method = 'GET', body, token } = {}) =>
  new Request(`https://careerfolio.pages.dev${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body != null ? JSON.stringify(body) : undefined,
  });

const call = (env, path, opts) => onRequest({ request: req(path, opts), env });

const j = async (res) => ({ status: res.status, ...(await res.json()) });

async function signupAndLogin(env, email = 'user@test.dev') {
  const signup = await call(env, '/api/auth/signup', {
    method: 'POST',
    body: { name: 'Test User', email, password: 'hunter22' },
  });
  expect(signup.status).toBe(200);
  const { token, user } = await signup.json();
  expect(user.email).toBe(email);
  expect(token).toBeTruthy();
  return { token, user };
}

const SAMPLE_PORTFOLIO = (over = {}) => ({
  id: 'p-1',
  slug: 'test-user',
  name: 'Test User',
  templateId: 'bento',
  published: false,
  pages: { home: { blocks: [] }, work: { blocks: [] }, about: { blocks: [] }, contact: { blocks: [] } },
  ...over,
});

describe('health', () => {
  it('fails soft when D1 is not bound', async () => {
    const res = await call({}, '/api/health');
    expect(res.status).toBe(503);
  });
  it('reports ok with a database', async () => {
    const { status } = await j(await call(makeEnv(), '/api/health'));
    expect(status).toBe(200);
  });
});

describe('auth', () => {
  it('rejects invalid email and short passwords', async () => {
    const env = makeEnv();
    expect((await j(await call(env, '/api/auth/signup', { method: 'POST', body: { name: 'A', email: 'nope', password: 'hunter22' } }))).status).toBe(400);
    expect((await j(await call(env, '/api/auth/signup', { method: 'POST', body: { name: 'A', email: 'a@b.dev', password: '123' } }))).status).toBe(400);
  });

  it('signs up, prevents duplicates, logs in, rejects wrong password', async () => {
    const env = makeEnv();
    const { token } = await signupAndLogin(env);

    const dup = await j(await call(env, '/api/auth/signup', {
      method: 'POST',
      body: { name: 'Test User', email: 'user@test.dev', password: 'hunter22' },
    }));
    expect(dup.status).toBe(409);

    const bad = await j(await call(env, '/api/auth/login', {
      method: 'POST',
      body: { email: 'user@test.dev', password: 'wrong-password' },
    }));
    expect(bad.status).toBe(401);

    const me = await j(await call(env, '/api/auth/me', { token }));
    expect(me.status).toBe(200);
    expect(me.user.email).toBe('user@test.dev');
  });

  it('requires a valid token for portfolio routes', async () => {
    const env = makeEnv();
    expect((await j(await call(env, '/api/portfolios'))).status).toBe(401);
    expect((await j(await call(env, '/api/portfolios', { token: 'garbage.token' }))).status).toBe(401);
  });
});

describe('portfolios', () => {
  it('upserts, lists, enforces slug uniqueness, and deletes', async () => {
    const env = makeEnv();
    const { token } = await signupAndLogin(env);

    const up = await j(await call(env, '/api/portfolios/p-1', {
      method: 'PUT',
      token,
      body: SAMPLE_PORTFOLIO(),
    }));
    expect(up.status).toBe(200);
    expect(up.portfolio.slug).toBe('test-user');
    expect(up.portfolio.templateId).toBe('bento');

    // Update the same id
    const up2 = await j(await call(env, '/api/portfolios/p-1', {
      method: 'PUT',
      token,
      body: SAMPLE_PORTFOLIO({ name: 'Renamed' }),
    }));
    expect(up2.portfolio.name).toBe('Renamed');

    // Another user cannot overwrite it
    const { token: token2 } = await signupAndLogin(env, 'other@test.dev');
    const forbidden = await j(await call(env, '/api/portfolios/p-1', {
      method: 'PUT',
      token: token2,
      body: SAMPLE_PORTFOLIO(),
    }));
    expect(forbidden.status).toBe(403);

    // Slug collision gets suffixed for the second owner
    const up3 = await j(await call(env, '/api/portfolios/p-2', {
      method: 'PUT',
      token: token2,
      body: SAMPLE_PORTFOLIO({ id: 'p-2', slug: 'test-user' }),
    }));
    expect(up3.portfolio.slug).not.toBe('test-user');

    // Listing only returns the owner's rows
    const mine = await j(await call(env, '/api/portfolios', { token }));
    expect(mine.status).toBe(200);
    expect(mine.portfolios.map((p) => p.id).sort()).toEqual(['p-1']);

    // Delete + verify gone
    await call(env, '/api/portfolios/p-1', { method: 'DELETE', token });
    const after = await j(await call(env, '/api/portfolios', { token }));
    expect(after.portfolios).toHaveLength(0);
  });

  it('publishes and serves the public route; drafts stay hidden', async () => {
    const env = makeEnv();
    const { token } = await signupAndLogin(env);

    await call(env, '/api/portfolios/p-1', {
      method: 'PUT',
      token,
      body: SAMPLE_PORTFOLIO({ published: false }),
    });
    expect((await j(await call(env, '/api/public/test-user'))).status).toBe(404);

    await call(env, '/api/portfolios/p-1', {
      method: 'PUT',
      token,
      body: SAMPLE_PORTFOLIO({ published: true }),
    });
    const pub = await j(await call(env, '/api/public/test-user'));
    expect(pub.status).toBe(200);
    expect(pub.portfolio.id).toBe('p-1');
    expect(pub.portfolio.published).toBe(true);

    // Unpublishing removes it from the public route again
    await call(env, '/api/portfolios/p-1', {
      method: 'PUT',
      token,
      body: SAMPLE_PORTFOLIO({ published: false }),
    });
    expect((await j(await call(env, '/api/public/test-user'))).status).toBe(404);
  });
});
