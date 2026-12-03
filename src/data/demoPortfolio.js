// ─── Demo Portfolio Factory ───────────────────────────────────────────────────
// Produces a fully-populated, ready-to-render portfolio for every template in
// the gallery, cloned from the rich seed content. Clones are cached per
// template id on a module-level Map so card re-renders and the live demo modal
// reuse the exact same object (stable references, zero re-cloning cost).

import { seedPortfolio, BLOCK_TYPES } from './defaultPortfolio';

/** template.id → cloned demo portfolio */
const cloneCache = new Map();

function deepClone(value) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // structuredClone can refuse exotic values; fall through to JSON.
    }
  }
  return JSON.parse(JSON.stringify(value));
}

function findBlock(page, type) {
  const blocks = page?.blocks;
  if (!Array.isArray(blocks)) return null;
  return blocks.find((b) => b && b.type === type) || null;
}

/**
 * The seed's Work page ships with an intentionally empty projects block.
 * Mirror the Home projects into it so the demo's Work tab reads like a real,
 * fully browsable site instead of an empty state.
 */
function hydrateDemoPages(clone) {
  const homeProjects = findBlock(clone.pages?.home, BLOCK_TYPES.PROJECTS)?.projects;
  const workProjectsBlock = findBlock(clone.pages?.work, BLOCK_TYPES.PROJECTS);

  if (
    workProjectsBlock &&
    Array.isArray(homeProjects) &&
    homeProjects.length > 0 &&
    (!Array.isArray(workProjectsBlock.projects) || workProjectsBlock.projects.length === 0)
  ) {
    workProjectsBlock.projects = homeProjects;
  }
}

/**
 * Build (or fetch from cache) the demo portfolio for a template.
 * @param {{ id: string }} template - an entry from '../data/templates'
 * @returns {object} portfolio shaped for PortfolioRenderer
 */
export function makeDemoPortfolio(template) {
  const templateId = template?.id;
  if (!templateId) {
    // Defensive: no template id — render the pristine seed rather than crash.
    return deepClone(seedPortfolio);
  }

  const cached = cloneCache.get(templateId);
  if (cached) return cached;

  const clone = deepClone(seedPortfolio);
  clone.id = `demo-${templateId}`;
  clone.slug = `demo-${templateId}`;
  clone.templateId = templateId;
  clone.published = true;
  hydrateDemoPages(clone);

  cloneCache.set(templateId, clone);
  return clone;
}
