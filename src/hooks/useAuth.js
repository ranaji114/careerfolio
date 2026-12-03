/**
 * Compatibility barrel.
 *
 * `components/shared/Header.jsx` and `components/shared/UpgradeModal.jsx` import
 * `useAuth` from here. Those components are not part of the current route tree,
 * but the imports must keep resolving, so this re-exports the live hook instead
 * of reintroducing a second auth implementation.
 *
 * New code should import directly from `./usePortfolioStore.js`.
 */
export { useAuth } from './usePortfolioStore.js';
