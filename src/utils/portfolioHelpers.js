/**
 * Portfolio helper utilities.
 * Pure functions — no side effects, no external dependencies.
 */

// ---------------------------------------------------------------------------
// ID generation
// ---------------------------------------------------------------------------

/**
 * Generates a new portfolio ID using the current timestamp.
 * @returns {string} e.g. 'p-1750000000000'
 */
export function createPortfolioId() {
  return 'p-' + Date.now();
}

// ---------------------------------------------------------------------------
// Section reordering
// ---------------------------------------------------------------------------

/**
 * Moves a section from `fromIndex` to `toIndex` within a page's sections array.
 *
 * Follows the design pseudocode exactly:
 *   1. Copy the sections array.
 *   2. Remove the element at `fromIndex`.
 *   3. Adjust `toIndex` downward by 1 if it came after `fromIndex` (because
 *      the removal shifted everything left).
 *   4. Insert at the adjusted position.
 *   5. Return a new pageData object — the original is never mutated.
 *
 * If `fromIndex === toIndex`, the original `pageData` object is returned
 * unchanged (identity / fast-path).
 *
 * Preconditions (caller's responsibility):
 *   - Both indices are in bounds [0, sections.length).
 *
 * @param {import('./types').PageData} pageData
 * @param {number} fromIndex
 * @param {number} toIndex
 * @returns {import('./types').PageData}
 */
export function reorderSections(pageData, fromIndex, toIndex) {
  if (fromIndex === toIndex) return pageData;

  const sections = [...pageData.sections];

  // Remove the dragged section.
  const [movedSection] = sections.splice(fromIndex, 1);

  // Adjust target index: if the target was to the right of the source, the
  // removal shifted everything left by one, so we compensate.
  const adjustedTarget = toIndex > fromIndex ? toIndex - 1 : toIndex;

  // Insert at the adjusted position.
  sections.splice(adjustedTarget, 0, movedSection);

  return { ...pageData, sections };
}

// ---------------------------------------------------------------------------
// Publish validation
// ---------------------------------------------------------------------------

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidSlug(slug) {
  return typeof slug === 'string' && SLUG_PATTERN.test(slug);
}

export { SLUG_PATTERN };

/**
 * The user-visible name for a portfolio.
 *
 * There is no top-level `name` field in the live schema (`data/defaultPortfolio.js`).
 * The display name lives in the `hero` block, so look there — on any page that
 * has one, not just `home`, because a user is free to move blocks around.
 *
 * @param {object} portfolio
 * @returns {string} may be empty
 */
export function getPortfolioDisplayName(portfolio) {
  const pages = portfolio?.pages;
  if (!pages || typeof pages !== 'object') return '';

  const preferredOrder = ['home', 'about', 'work', 'contact'];
  const pageSlugs = [
    ...preferredOrder.filter((slug) => pages[slug]),
    ...Object.keys(pages).filter((slug) => !preferredOrder.includes(slug)),
  ];

  for (const pageSlug of pageSlugs) {
    const blocks = pages[pageSlug]?.blocks;
    if (!Array.isArray(blocks)) continue;
    const hero = blocks.find((b) => b && b.type === 'hero' && b.visible !== false);
    const name = typeof hero?.name === 'string' ? hero.name.trim() : '';
    if (name) return name;
  }

  return '';
}

/**
 * Lists every block that is actually visible on a page.
 * A page whose blocks are all hidden still renders as a blank tab.
 */
function visibleBlocksOf(page) {
  if (!page || !Array.isArray(page.blocks)) return null;
  return page.blocks.filter((b) => b && b.visible !== false);
}

/**
 * Validates a portfolio against the *live* schema before it is published.
 *
 * Schema reference (`data/defaultPortfolio.js`):
 *   portfolio.pages[slug] = { blocks: Block[] }
 *   Block = { id, type, visible, ...typeSpecificFields }
 *
 * Checks:
 *   1. A hero name exists somewhere, so the published site is not anonymous.
 *   2. The slug is present and well-formed.
 *   3. At least one page exists.
 *   4. Every page has a well-formed `blocks` array.
 *   5. No page is left with zero visible blocks (it would render as a blank tab).
 *
 * @param {object} portfolio
 * @returns {{ valid: boolean, errors: Array<{ field: string, message: string }> }}
 */
export function validatePortfolioForPublish(portfolio) {
  const errors = [];

  if (!portfolio || typeof portfolio !== 'object') {
    return {
      valid: false,
      errors: [{ field: 'portfolio', message: 'Portfolio could not be read' }],
    };
  }

  // 1. Display name.
  if (!getPortfolioDisplayName(portfolio)) {
    errors.push({
      field: 'name',
      message: 'Add your name to a Hero block before publishing',
    });
  }

  // 2. Slug.
  if (!isValidSlug(portfolio.slug)) {
    errors.push({
      field: 'slug',
      message: 'A public address is required (lowercase letters, numbers and hyphens only)',
    });
  }

  // 3. At least one page.
  const pages = portfolio.pages;
  const pageSlugs =
    pages && typeof pages === 'object' ? Object.keys(pages).filter((s) => s !== 'resume') : [];

  if (pageSlugs.length === 0) {
    errors.push({ field: 'pages', message: 'Portfolio must have at least one page' });
    return { valid: false, errors };
  }

  for (const pageSlug of pageSlugs) {
    const visible = visibleBlocksOf(pages[pageSlug]);

    // 4. Malformed page.
    if (visible === null) {
      errors.push({ field: `pages.${pageSlug}`, message: `Page "${pageSlug}" is malformed` });
      continue;
    }

    // 5. Page with nothing visible.
    if (visible.length === 0) {
      const title = pages[pageSlug]?.title || pageSlug;
      errors.push({
        field: `pages.${pageSlug}`,
        message: `Page "${title}" has no visible blocks`,
      });
    }
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true, errors: [] };
}

// ---------------------------------------------------------------------------
// Typed error factories
// ---------------------------------------------------------------------------

/**
 * Creates a slug-conflict error with a machine-readable `.code` property.
 * @param {string} slug - The conflicting slug.
 * @returns {Error & { code: string }}
 */
export function createSlugConflictError(slug) {
  const err = new Error('SLUG_CONFLICT:' + slug);
  err.code = 'SLUG_CONFLICT';
  return err;
}

/**
 * Creates a publish-validation error carrying the validation error list.
 * @param {Array<{ field: string, message: string }>} errors
 * @returns {Error & { code: string, errors: Array<{ field: string, message: string }> }}
 */
export function createPublishValidationError(errors) {
  const err = new Error('PUBLISH_VALIDATION_FAILED');
  err.code = 'PUBLISH_VALIDATION_FAILED';
  err.errors = errors;
  return err;
}
