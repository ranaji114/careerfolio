import { useState, useCallback, useRef, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { emptyPortfolio, seedPortfolio } from '../data/defaultPortfolio';
import {
  STORAGE_KEYS,
  readLocal,
  writeLocalSync,
  removeLocal,
  createDebouncedPersister,
} from '../utils/storage';
import {
  validatePortfolioForPublish,
  createPublishValidationError,
  createSlugConflictError,
  getPortfolioDisplayName,
  isValidSlug,
} from '../utils/portfolioHelpers';
import { slugify } from '../utils/slugify';
import { normalizePortfolioList } from '../utils/templateRegistry';
import {
  cloud,
  cloudHealth,
  clearToken,
  readCloudSession,
  pushList,
  primeSyncSnapshot,
  resetSyncSnapshot,
} from '../utils/cloudSync';

/**
 * ════════════════════════════════════════════════════════════════════════════
 * THE SINGLE SOURCE OF TRUTH FOR CAREERFOLIO STATE
 * ════════════════════════════════════════════════════════════════════════════
 *
 * This module replaces the former `src/contexts/*` architecture, which was
 * never mounted and modelled a different, incompatible data shape
 * (`pages.*.sections[]` + `hidden`) that the renderer does not understand.
 *
 * Behaviour ported over from that dead implementation:
 *   • debounced persistence          (was PortfolioStoreContext.saveTimer)
 *   • publish validation             (was PortfolioStoreContext.publishPortfolio)
 *   • slug collision detection      (was PortfolioStoreContext.publishPortfolio)
 *   • undo / redo                   (was EditorContext.undoStack)
 *
 * Behaviour deliberately NOT ported:
 *   • `deepMerge` — superseded. `update(id, updater)` hands the caller the live
 *     portfolio object and takes a full replacement back. A partial deep-merge
 *     would be strictly less expressive here, and its "replace arrays wholesale"
 *     behaviour is a footgun around `blocks` (a merge that omitted `blocks`
 *     would silently wipe a page).
 *
 * Persistence contract (see utils/storage.js for the rationale):
 *   • React state updates immediately on every mutation.
 *   • The localStorage write is debounced (~500 ms).
 *   • Pending writes are flushed on unmount and on `beforeunload`.
 *   • Untouched portfolios are not re-serialised (per-object JSON cache).
 */

// ─── Auth ─────────────────────────────────────────────────────────────────────
//
// ⚠️  LOCAL DEMO AUTH — DEVELOPMENT FALLBACK ONLY. NOT PRODUCTION AUTH.
//
// Accounts are a JSON array in this browser's localStorage and passwords are
// compared verbatim (see `signin`). There is no server, no hashing and no
// session token, so:
//   • anyone with access to the browser profile can read every password,
//   • clearing site data deletes every account,
//   • accounts cannot be used to protect anything.
//
// This exists so the builder can be exercised without a backend. It must be
// replaced by the Supabase Auth design in `supabase/schema.sql` before this is
// deployed for real users. Do not describe it to users as secure.

/** Strips the password out of an account so it is never kept in a session. */
function toSession(account) {
  if (!account || typeof account !== 'object') return null;
  const { password, ...safe } = account;
  void password;
  return safe;
}

export function useAuth() {
  // Re-read through toSession: sessions written by earlier builds stored the
  // password inline, so this also scrubs those on first load.
  const [user, setUser] = useState(() => toSession(readLocal(STORAGE_KEYS.session, null)));

  const login = useCallback((account) => {
    const session = toSession(account);
    setUser(session);
    writeLocalSync(STORAGE_KEYS.session, session);
  }, []);

  const logout = useCallback(() => {
    if (readCloudSession()) {
      clearToken();
      resetSyncSnapshot();
    }
    setUser(null);
    removeLocal(STORAGE_KEYS.session);
  }, []);

  /**
   * Cloud-first auth: when the Cloudflare API is reachable, accounts are
   * created/verified in D1 (hashed passwords, signed sessions). When it is
   * not — local development, offline — we fall back to the local demo store.
   */
  const register = useCallback(
    async (name, email, password) => {
      const normalized = String(email ?? '').trim().toLowerCase();

      if (await cloudHealth()) {
        try {
          const cloudUser = await cloud.signup({
            name: String(name ?? '').trim(),
            email: normalized,
            password,
          });
          const session = {
            id: cloudUser.id,
            name: cloudUser.name,
            email: cloudUser.email,
            plan: cloudUser.plan || 'free',
            cloud: true,
          };
          login(session);
          return { account: session };
        } catch (err) {
          // Validation/conflict errors are real answers; infrastructure
          // failures fall through to the local demo store.
          if (err && (err.status === 400 || err.status === 409)) {
            return { error: err.message };
          }
        }
      }

      const accounts = readLocal(STORAGE_KEYS.accounts, []);
      if (accounts.some((a) => a.email === normalized)) {
        return { error: 'An account with this email already exists.' };
      }

      const account = {
        id: `u-${nanoid(8)}`,
        name: String(name ?? '').trim(),
        email: normalized,
        password, // ⚠️ plaintext by necessity of the local demo store — see above
        plan: 'free',
        joinedAt: new Date().toISOString(),
      };

      writeLocalSync(STORAGE_KEYS.accounts, [...accounts, account]);
      login(account);
      return { account: toSession(account) };
    },
    [login],
  );

  const signin = useCallback(
    async (email, password) => {
      const normalized = String(email ?? '').trim().toLowerCase();

      if (await cloudHealth()) {
        try {
          const cloudUser = await cloud.login({ email: normalized, password });
          const session = {
            id: cloudUser.id,
            name: cloudUser.name,
            email: cloudUser.email,
            plan: cloudUser.plan || 'free',
            cloud: true,
          };
          login(session);
          return { account: session };
        } catch (err) {
          if (err && (err.status === 400 || err.status === 401)) {
            return { error: err.message };
          }
        }
      }

      const accounts = readLocal(STORAGE_KEYS.accounts, []);
      const account = accounts.find((a) => a.email === normalized && a.password === password);

      if (!account) return { error: 'Email or password does not match.' };
      login(account);
      return { account: toSession(account) };
    },
    [login],
  );

  const upgradePlan = useCallback((plan) => {
    setUser((prev) => {
      if (!prev) return prev;
      const accounts = readLocal(STORAGE_KEYS.accounts, []);
      writeLocalSync(
        STORAGE_KEYS.accounts,
        accounts.map((a) => (a.id === prev.id ? { ...a, plan } : a)),
      );
      const next = toSession({ ...prev, plan });
      writeLocalSync(STORAGE_KEYS.session, next);
      return next;
    });
  }, []);

  return { user, login, logout, register, signin, upgradePlan };
}

// ─── Portfolios ───────────────────────────────────────────────────────────────

const MAX_HISTORY = 50;
const PERSIST_DEBOUNCE_MS = 500;

export function usePortfolios(userId) {
  const storageKey = userId ? STORAGE_KEYS.portfolios(userId) : null;

  const listRef = useRef([]);
  const historyRef = useRef({ past: [], future: [] });
  const keyRef = useRef(storageKey);
  keyRef.current = storageKey;

  const persisterRef = useRef(null);
  if (persisterRef.current === null) {
    persisterRef.current = createDebouncedPersister(PERSIST_DEBOUNCE_MS);
  }

  /**
   * Loads the portfolio list for a key, seeding the demo portfolio once.
   *
   * Read-time normalisation: portfolios written by older builds carry a stale
   * `template` field (or a `templateId` that is no longer registered) and every
   * renderer reads `templateId` only — so without this step a stored template
   * selection is silently ignored and the portfolio renders as the fallback
   * design forever. `normalizePortfolioList` folds the legacy field into
   * `templateId` and deletes it. If anything changed we persist the cleaned
   * list immediately so the migration happens exactly once.
   */
  const loadFor = useCallback((key) => {
    if (!key) return [seedPortfolio];

    const saved = readLocal(key, null);
    if (Array.isArray(saved) && saved.length > 0) {
      const normalized = normalizePortfolioList(saved, `localStorage ${key}`);
      if (normalized !== saved) {
        writeLocalSync(key, normalized);
        primeSyncSnapshot(normalized);
        return normalized;
      }
      primeSyncSnapshot(saved);
      return saved;
    }

    // First sign-in for this account: seed once, synchronously. This is a
    // discrete event, not a keystroke, so it does not need debouncing.
    const initial = [seedPortfolio];
    writeLocalSync(key, initial);
    return initial;
  }, []);

  const [portfolios, setPortfoliosState] = useState(() => loadFor(storageKey));
  const [historyFlags, setHistoryFlags] = useState({ canUndo: false, canRedo: false });
  const [prevKey, setPrevKey] = useState(storageKey);

  // Account switch. React's documented "derive state during render" escape
  // hatch — `setState` during render of the same component re-runs the render
  // immediately instead of committing an inconsistent tree.
  //
  // No flush is needed here: the persister captures its storage key at schedule
  // time, so a write still pending for the previous account lands on that
  // account's key, never on the new one.
  if (prevKey !== storageKey) {
    setPrevKey(storageKey);
    const next = loadFor(storageKey);
    listRef.current = next;
    historyRef.current = { past: [], future: [] };
    setPortfoliosState(next);
    setHistoryFlags({ canUndo: false, canRedo: false });
  }

  // Never lose the final debounced write.
  useEffect(() => {
    const flush = () => persisterRef.current.flush();
    window.addEventListener('beforeunload', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);

  // ── Internal mutation core ──

  /** Applies an already-computed list: state now, persistence debounced. */
  const applyList = useCallback((next) => {
    listRef.current = next;
    setPortfoliosState(next);
    if (keyRef.current) {
      persisterRef.current.schedule(keyRef.current, next);
    }
    // Cloud sync: queue changed/new/deleted portfolios for the D1 backend.
    // Fails soft — no-op when there is no cloud session or the API is down.
    pushList(next);
  }, []);

  const syncHistoryFlags = useCallback(() => {
    const { past, future } = historyRef.current;
    const next = { canUndo: past.length > 0, canRedo: future.length > 0 };
    setHistoryFlags((prev) =>
      prev.canUndo === next.canUndo && prev.canRedo === next.canRedo ? prev : next,
    );
  }, []);

  /**
   * Single funnel for every list mutation.
   * `recordHistory: false` is used when the change is itself an undo/redo or a
   * wholesale replacement, which must not push onto the past stack.
   */
  const commit = useCallback(
    (updater, { recordHistory = true } = {}) => {
      const previous = listRef.current;
      const next = typeof updater === 'function' ? updater(previous) : updater;
      if (!next || next === previous) return previous;

      if (recordHistory) {
        historyRef.current = {
          past: [...historyRef.current.past.slice(-(MAX_HISTORY - 1)), previous],
          future: [],
        };
      }

      applyList(next);
      syncHistoryFlags();
      return next;
    },
    [applyList, syncHistoryFlags],
  );

  // Cloud pull-in: when signed in with a cloud account, fetch the remote
  // portfolio list and merge (newer updatedAt wins; local-only items stay).
  // Defined after `commit` so the dependency never hits its temporal dead zone.
  useEffect(() => {
    const session = readCloudSession();
    if (!session || !keyRef.current) return undefined;
    let cancelled = false;
    (async () => {
      try {
        if (!(await cloudHealth())) return;
        const remote = await cloud.listPortfolios();
        if (cancelled || !Array.isArray(remote) || remote.length === 0) return;
        primeSyncSnapshot(remote);
        commit(
          (prev) => {
            const byId = new Map(prev.map((p) => [p.id, p]));
            for (const item of remote) {
              if (!item || !item.id) continue;
              const local = byId.get(item.id);
              if (!local || String(item.updatedAt || '') > String(local.updatedAt || '')) {
                byId.set(item.id, normalizePortfolioList([item], 'cloud')[0] || item);
              }
            }
            return [...byId.values()];
          },
          { recordHistory: false },
        );
      } catch {
        /* offline / API down — local data remains the source of truth */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [storageKey, commit]);

  // ── Undo / redo ──

  const undo = useCallback(() => {
    const { past, future } = historyRef.current;
    if (past.length === 0) return;

    const previous = past[past.length - 1];
    historyRef.current = {
      past: past.slice(0, -1),
      future: [...future, listRef.current].slice(-MAX_HISTORY),
    };
    applyList(previous);
    syncHistoryFlags();
  }, [applyList, syncHistoryFlags]);

  const redo = useCallback(() => {
    const { past, future } = historyRef.current;
    if (future.length === 0) return;

    const next = future[future.length - 1];
    historyRef.current = {
      past: [...past, listRef.current].slice(-MAX_HISTORY),
      future: future.slice(0, -1),
    };
    applyList(next);
    syncHistoryFlags();
  }, [applyList, syncHistoryFlags]);

  // ── CRUD ──

  const create = useCallback(
    (userData = {}) => {
      const portfolio = emptyPortfolio(userData);
      commit((prev) => [...prev, portfolio]);
      return portfolio.id;
    },
    [commit],
  );

  const update = useCallback(
    (id, updater) => {
      commit((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const next = typeof updater === 'function' ? updater(p) : { ...p, ...updater };
          if (!next || next === p) return p;
          return { ...next, updatedAt: new Date().toISOString() };
        }),
      );
    },
    [commit],
  );

  const remove = useCallback(
    (id) => {
      commit((prev) => prev.filter((p) => p.id !== id));
    },
    [commit],
  );

  const duplicate = useCallback(
    (id) => {
      const original = listRef.current.find((p) => p.id === id);
      if (!original) return null;

      const copy = {
        ...JSON.parse(JSON.stringify(original)),
        id: nanoid(10),
        slug: original.slug ? `${original.slug}-copy` : '',
        published: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      commit((prev) => [...prev, copy]);
      return copy.id;
    },
    [commit],
  );

  /**
   * Inserts a caller-supplied portfolio object (used by the AI starter
   * generator). Normalises the invariants the rest of the app relies on:
   * a guaranteed id, timestamps, and no duplicate ids. Fields the caller
   * provides — including `published` — are preserved as-is.
   */
  const addCustomPortfolio = useCallback(
    (portfolio) => {
      if (!portfolio || typeof portfolio !== 'object') return null;

      const id = portfolio.id || nanoid(10);
      const now = new Date().toISOString();

      commit((prev) => {
        if (prev.some((p) => p.id === id)) return prev;
        return [
          ...prev,
          {
            ...portfolio,
            id,
            createdAt: portfolio.createdAt || now,
            updatedAt: now,
          },
        ];
      });

      return id;
    },
    [commit],
  );

  // ── Publishing ──

  /** Derives a free slug, appending -2/-3… when the base is taken. */
  const resolveSlug = useCallback((portfolio, base) => {
    const taken = new Set(
      listRef.current
        .filter((p) => p.id !== portfolio.id && p.slug)
        .map((p) => p.slug),
    );

    if (isValidSlug(base) && !taken.has(base)) return base;

    const root = isValidSlug(base) ? base : 'portfolio';
    if (!taken.has(root)) return root;

    for (let n = 2; n < 500; n += 1) {
      const candidate = `${root}-${n}`;
      if (!taken.has(candidate)) return candidate;
    }
    return `${root}-${nanoid(6)}`;
  }, []);

  /**
   * Validates and publishes. Unlike the previous boolean toggle this refuses to
   * publish an unnamed portfolio or one with a blank page.
   * @returns {{ slug: string, url: string }} `url` matches the `/p/:slug` public
   *   route resolved by `utils/publicRouting.js`.
   * @throws {Error} PUBLISH_VALIDATION_FAILED | SLUG_CONFLICT
   */
  const publish = useCallback(
    (id) => {
      const portfolio = listRef.current.find((p) => p.id === id);
      if (!portfolio) throw new Error('Portfolio not found: ' + id);

      // Keep an explicitly chosen slug; otherwise derive one from the hero name
      // so the public URL is not the bare "/p/".
      const current = isValidSlug(portfolio.slug) ? portfolio.slug : '';
      const base = current || slugify(getPortfolioDisplayName(portfolio)) || `portfolio-${id}`;
      const slug = resolveSlug(portfolio, base);

      const candidate = { ...portfolio, slug, published: true };

      // Throws if a *published* portfolio already owns the slug.
      if (listRef.current.some((p) => p.id !== id && p.published && p.slug === slug)) {
        throw createSlugConflictError(slug);
      }

      const validation = validatePortfolioForPublish(candidate);
      if (!validation.valid) throw createPublishValidationError(validation.errors);

      commit((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, slug, published: true, updatedAt: new Date().toISOString() } : p,
        ),
      );

      return { slug, url: `/p/${slug}` };
    },
    [commit, resolveSlug],
  );

  const unpublish = useCallback(
    (id) => {
      commit((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, published: false, updatedAt: new Date().toISOString() } : p,
        ),
      );
    },
    [commit],
  );

  const getPortfolio = useCallback((id) => listRef.current.find((p) => p.id === id) ?? null, []);

  return {
    portfolios,
    create,
    update,
    remove,
    duplicate,
    addCustomPortfolio,
    publish,
    unpublish,
    getPortfolio,
    undo,
    redo,
    canUndo: historyFlags.canUndo,
    canRedo: historyFlags.canRedo,
  };
}