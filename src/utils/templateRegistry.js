import { templates, getTemplate } from '../data/templates.js';

export const TEMPLATE_FIELD = 'templateId';
export const DEFAULT_TEMPLATE_ID = 'bento';

const registeredIds = new Set(templates.map((t) => t.id));

export function isRegisteredTemplateId(id) {
  return registeredIds.has(id);
}

/**
 * Resolves a portfolio's template id to a registered template, falling back to
 * the default design for unknown/legacy ids.
 */
export function resolveTemplateId(id) {
  return isRegisteredTemplateId(id) ? id : DEFAULT_TEMPLATE_ID;
}

/**
 * Normalises a portfolio's template fields in place-free (returns a new object):
 * folds the legacy `template` string field into `templateId` and resolves both
 * through the registry so unknown ids never reach the renderer.
 */
export function normalizeTemplateFields(portfolio, _source) {
  if (!portfolio || typeof portfolio !== 'object') return portfolio;
  const legacy = portfolio.template;
  const rawId = portfolio.templateId || legacy || DEFAULT_TEMPLATE_ID;
  const resolved = resolveTemplateId(rawId);
  if (!legacy && resolved === rawId) return portfolio;
  const next = { ...portfolio, templateId: resolved };
  delete next.template;
  return next;
}

export function normalizePortfolioList(list) {
  if (!Array.isArray(list)) return list;
  return list.map((p) => normalizeTemplateFields(p));
}

export { getTemplate };
