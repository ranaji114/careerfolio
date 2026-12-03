/**
 * Namespaced local persistence adapter for the CareerFolio store.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * DEVELOPMENT-ONLY STORAGE. NOT PRODUCTION-GRADE PERSISTENCE OR AUTH.
 * ─────────────────────────────────────────────────────────────────────────────
 * Everything here targets `localStorage`, which is:
 *   • plaintext — any script on this origin can read every value,
 *   • per-origin, per-browser — there is no server and no sync,
 *   • bounded (~5 MB) — writes fail silently once the quota is hit.
 *
 * This is acceptable for the local MVP demo only. The intended production design
 * lives in `supabase/schema.sql` (Postgres + RLS + real auth). Do not describe
 * local auth or local storage to end users as secure.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Writes are debounced so that high-frequency interactions (typing in the block
 * editor, dragging a field) do not re-serialise the whole portfolio list on
 * every keystroke.
 */

// ─── Keys ──────────────────────────────────────────────────────────────────────
// These key names are load-bearing: existing user data already lives under
// them, and `utils/publicRouting.js` scans for the `cf-portfolios` prefix.
// Changing a value here orphans real user data.

export const STORAGE_KEYS = {
  /** Active session (must never contain a password — see `toSession`). */
  session: 'cf-user',
  /** Local demo account list. */
  accounts: 'cf-accounts',
  /** Per-user portfolio list. */
  portfolios: (userId) => `cf-portfolios-${userId}`,
  /** Per-user "has completed onboarding" flag. */
  onboardingDone: (userId) => `cf-onboarding-done-${userId}`,
};

// ─── Synchronous primitives ───────────────────────────────────────────────────

export function readLocal(key, fallback) {
  if (!key) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeLocalSync(key, value) {
  if (!key) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Quota exceeded or storage disabled (private mode). The app keeps working
    // from React state; only durability across reloads is lost.
    return false;
  }
}

export function removeLocal(key) {
  if (!key) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

// ─── Serialisation with a per-portfolio cache ──────────────────────────────────
//
// Portfolios can carry large base64 avatar data URLs. Re-running
// `JSON.stringify` over the entire list on every keystroke re-encodes those
// blobs constantly. Because portfolio updates are immutable, an untouched
// portfolio keeps the *same object identity*, so we can memoise its JSON in a
// WeakMap and only re-serialise the portfolio that actually changed.
//
// WeakMap (rather than a Map keyed by id) means evicted portfolios are
// collected automatically — no unbounded cache growth.

const portfolioJsonCache = new WeakMap();

export function serializePortfolios(list) {
  if (!Array.isArray(list)) return '[]';
  const parts = new Array(list.length);

  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    const cacheable = item !== null && typeof item === 'object';

    if (cacheable) {
      const cached = portfolioJsonCache.get(item);
      if (cached !== undefined) {
        parts[i] = cached;
        continue;
      }
    }

    const json = JSON.stringify(item) ?? 'null';
    if (cacheable) portfolioJsonCache.set(item, json);
    parts[i] = json;
  }

  return `[${parts.join(',')}]`;
}

// ─── Debounced persister ──────────────────────────────────────────────────────

/**
 * Creates a debounced writer for a single logical value.
 *
 * Semantics:
 *   • Only the most recent value is kept — intermediate states are superseded,
 *     so there is no unbounded queue.
 *   • The storage key is captured at `schedule()` time. If the user signs out
 *     or switches accounts before the timer fires, the pending write still lands
 *     on the key it was scheduled for, so one user's data can never be written
 *     under another user's key.
 *   • `flush()` writes any pending value immediately. Call it on unmount and on
 *     `beforeunload` so the final edit is never lost.
 *
 * @param {number} delay debounce window in ms
 */
export function createDebouncedPersister(delay = 500) {
  let timer = null;
  let pending = null; // { key, value }

  function flush() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (pending === null) return;

    const { key, value } = pending;
    pending = null;

    if (!key) return;
    try {
      window.localStorage.setItem(key, serializePortfolios(value));
    } catch {
      // See writeLocalSync — state stays correct, durability does not.
    }
  }

  function schedule(key, value) {
    // Superseding is only safe within one key. If the key changes — the user
    // switched accounts — the pending write for the previous key must land
    // first, or the last edit of the account being left behind is lost.
    if (pending !== null && pending.key !== key) flush();

    pending = { key, value };
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(flush, delay);
  }

  function cancel() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    pending = null;
  }

  return { schedule, flush, cancel };
}