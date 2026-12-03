import '../editor/editor.css';
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PortfolioRenderer from '../templates/PortfolioRenderer';
import { templates, freeTemplateIds, getTemplate } from '../data/templates';
import { createBlock, BLOCK_TYPES } from '../data/defaultPortfolio';
import ResumeBuilder from '../components/resume/ResumeBuilder';
import BlockEditor, { BLOCK_LABELS, BLOCK_ICONS } from '../editor/EditorPanel';
import EditorAIAssistant from '../components/shared/EditorAIAssistant';

const PAGES = ['home', 'work', 'about', 'contact'];

const PAGE_META = {
  home: { label: 'Home', icon: '⌂' },
  work: { label: 'Work', icon: '◈' },
  about: { label: 'About', icon: '◉' },
  contact: { label: 'Contact', icon: '✉' },
};

// Order used by the '+ Add section' menu.
const ADD_MENU_ORDER = [
  BLOCK_TYPES.HERO,
  BLOCK_TYPES.ABOUT,
  BLOCK_TYPES.PROJECTS,
  BLOCK_TYPES.SKILLS,
  BLOCK_TYPES.TIMELINE,
  BLOCK_TYPES.BOOKS,
  BLOCK_TYPES.RESEARCH,
  BLOCK_TYPES.TESTIMONIALS,
  BLOCK_TYPES.CONTACT,
  BLOCK_TYPES.CONTACT_FORM,
  BLOCK_TYPES.BLOG,
  BLOCK_TYPES.QUOTE,
  BLOCK_TYPES.CUSTOM_TEXT,
  BLOCK_TYPES.STATS,
  BLOCK_TYPES.DIVIDER,
];

// ─── Portfolio display name (kept in sync with the hero block) ───────────────

function findHeroBlock(portfolio) {
  const pages = portfolio?.pages;
  if (!pages || typeof pages !== 'object') return null;
  for (const key of PAGES) {
    const blocks = pages[key]?.blocks;
    if (!Array.isArray(blocks)) continue;
    const hero = blocks.find((b) => b && b.type === BLOCK_TYPES.HERO);
    if (hero) return { hero, pageKey: key };
  }
  return null;
}

// ─── Inline-editable portfolio name (top bar) ────────────────────────────────

function PortfolioName({ portfolio, onUpdate }) {
  const found = findHeroBlock(portfolio);
  const value = found?.hero?.name || portfolio?.slug || '';
  const [draft, setDraft] = useState(value);
  const [focused, setFocused] = useState(false);
  // Latest-draft ref so blur/commit never reads a stale closure (Escape key).
  const draftRef = useRef(value);
  const setDraftSynced = (v) => { draftRef.current = v; setDraft(v); };

  // Keep the draft in sync when the underlying name changes elsewhere
  // (e.g. the AI assistant applying a new name).
  useEffect(() => {
    if (!focused) {
      draftRef.current = value;
      setDraft(value);
    }
  }, [value, focused]);

  const commit = () => {
    setFocused(false);
    const next = draftRef.current.trim();
    if (!found || next === value) return;
    onUpdate((p) => {
      const pages = { ...(p.pages || {}) };
      for (const key of PAGES) {
        const blocks = pages[key]?.blocks;
        if (!Array.isArray(blocks)) continue;
        const idx = blocks.findIndex((b) => b && b.type === BLOCK_TYPES.HERO);
        if (idx >= 0) {
          pages[key] = {
            ...pages[key],
            blocks: blocks.map((b) => (b && b.type === BLOCK_TYPES.HERO ? { ...b, name: next } : b)),
          };
          break;
        }
      }
      return { ...p, pages };
    });
  };

  return (
    <div className="cfx-name-wrap">
      <input
        className="cfx-name"
        value={draft}
        placeholder="Untitled portfolio"
        aria-label="Portfolio name"
        onChange={(e) => setDraftSynced(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => { setFocused(false); commit(); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') { setDraftSynced(value); e.currentTarget.blur(); }
        }}
      />
      <span className="cfx-name-pencil">✎</span>
    </div>
  );
}

// ─── Template switcher pill + dropdown ───────────────────────────────────────

function TemplatePill({ portfolio, isPro, onSelect, onUpgrade }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const active = getTemplate(portfolio?.templateId);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const pick = (templateId) => {
    const locked = !isPro && !freeTemplateIds.has(templateId);
    if (locked) { onUpgrade?.(); return; }
    onSelect(templateId);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="cfx-tmpl-wrap">
      <button
        className="cfx-tmpl-pill"
        onClick={() => setOpen((o) => !o)}
        title="Switch template"
      >
        <span className="cfx-tmpl-dot" style={{ background: active?.accent || '#7af844' }} />
        <span className="cfx-tmpl-name">{active?.name || 'Template'}</span>
        <span className="cfx-tmpl-caret">▾</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="cfx-tmpl-menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            {templates.map((tmpl) => {
              const locked = !isPro && !freeTemplateIds.has(tmpl.id);
              const selected = portfolio?.templateId === tmpl.id;
              return (
                <button
                  key={tmpl.id}
                  onClick={() => pick(tmpl.id)}
                  title={locked ? 'Pro template — upgrade to unlock' : tmpl.name}
                  className={`cfx-tmpl-card${selected ? ' selected' : ''}`}
                >
                  <div
                    style={{
                      background: tmpl.bg, color: tmpl.ink, padding: '14px 12px',
                      minHeight: 64, display: 'flex', flexDirection: 'column', gap: 4,
                    }}
                  >
                    <span style={{ fontSize: 9, fontFamily: 'DM Mono, monospace', color: tmpl.accent, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {tmpl.type}
                    </span>
                    <strong style={{ fontSize: 12.5 }}>{tmpl.name}</strong>
                    <i style={{ display: 'block', width: 26, height: 3, borderRadius: 2, background: tmpl.accent }} />
                  </div>
                  <div className="cfx-tmpl-card-meta">
                    <span className="cfx-tmpl-card-tone">{tmpl.tone}</span>
                    {selected && <em className="cfx-tmpl-card-flag sel">✓ Selected</em>}
                    {locked && !selected && <em className="cfx-tmpl-card-flag pro">Pro ✦</em>}
                  </div>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Left rail: page tiles + section navigator ───────────────────────────────

const railListVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03 } },
};
const railItemVariants = {
  hidden: { opacity: 0, x: -6 },
  show: { opacity: 1, x: 0, transition: { duration: 0.18, ease: 'easeOut' } },
};
const addMenuVariants = {
  hidden: { opacity: 0, y: 6, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.16, ease: 'easeOut', staggerChildren: 0.025 } },
};
const addItemVariants = {
  hidden: { opacity: 0, y: 5 },
  show: { opacity: 1, y: 0, transition: { duration: 0.15, ease: 'easeOut' } },
};

function SectionNavigator({
  portfolio,
  activePage,
  activeBlockId,
  onChangePage,
  onSelectBlock,
  onAddBlock,
  onRemoveBlock,
  onReorderBlocks,
  onOpenResume,
}) {
  const [addOpen, setAddOpen] = useState(false);
  const addWrapRef = useRef(null);

  // Escape / outside-click closes the add-section popover.
  useEffect(() => {
    if (!addOpen) return;
    const onDocClick = (e) => {
      if (addWrapRef.current && !addWrapRef.current.contains(e.target)) setAddOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setAddOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [addOpen]);

  const handleAdd = (blockType) => {
    onAddBlock(activePage, blockType);
    setAddOpen(false);
  };

  const hasResume = Boolean(portfolio?.resume);

  return (
    <div className="cfx-rail-inner">
      <div className="cfx-rail-label">Pages</div>
      <div className="cfx-rail-pages">
        {PAGES.map((pageKey) => {
          const blocks = portfolio?.pages?.[pageKey]?.blocks || [];
          const pageActive = activePage === pageKey;
          const meta = PAGE_META[pageKey];
          return (
            <button
              key={pageKey}
              className={`cfx-page-tile${pageActive ? ' active' : ''}`}
              onClick={() => onChangePage(pageKey)}
              title={`${meta.label} — ${blocks.length} section${blocks.length === 1 ? '' : 's'}`}
            >
              <span className="cfx-page-tile-icon">{meta.icon}</span>
              <span className="cfx-page-tile-label">{meta.label}</span>
              <span className="cfx-page-tile-count">{blocks.length}</span>
            </button>
          );
        })}
      </div>

      <div className="cfx-rail-label">Sections · {PAGE_META[activePage]?.label}</div>

      <div className="cfx-rail-blocks">
        <motion.div
          key={activePage}
          variants={railListVariants}
          initial="hidden"
          animate="show"
        >
          {(portfolio?.pages?.[activePage]?.blocks || []).map((block, idx) => {
            const isActive = activeBlockId === block.id;
            return (
              <motion.div
                key={block.id}
                variants={railItemVariants}
                className={`cfx-block-row${isActive ? ' active' : ''}`}
                onClick={() => onSelectBlock(block.id)}
              >
                <span className="cfx-block-row-icon">{BLOCK_ICONS[block.type] || '◻'}</span>
                <span className="cfx-block-row-label">{BLOCK_LABELS[block.type] || block.type}</span>
                <div className="cfx-block-row-actions">
                  {idx > 0 && (
                    <button
                      className="cfx-rail-btn"
                      title="Move up"
                      onClick={(e) => {
                        e.stopPropagation();
                        const next = [...(portfolio?.pages?.[activePage]?.blocks || [])];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        onReorderBlocks(activePage, next);
                      }}
                    >
                      ↑
                    </button>
                  )}
                  {idx < (portfolio?.pages?.[activePage]?.blocks || []).length - 1 && (
                    <button
                      className="cfx-rail-btn"
                      title="Move down"
                      onClick={(e) => {
                        e.stopPropagation();
                        const next = [...(portfolio?.pages?.[activePage]?.blocks || [])];
                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                        onReorderBlocks(activePage, next);
                      }}
                    >
                      ↓
                    </button>
                  )}
                  <button
                    className="cfx-rail-btn danger"
                    title="Remove section"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveBlock(activePage, block.id);
                    }}
                  >
                    ✕
                  </button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* '+ Add section' ghost row + floating popover */}
        <div className="cfx-add-wrap" ref={addWrapRef}>
          <button
            className={`cfx-add-row${addOpen ? ' open' : ''}`}
            onClick={() => setAddOpen((o) => !o)}
            title="Add a section to this page"
          >
            <span className="cfx-add-plus">+</span>
            <span className="cfx-add-row-label">Add section</span>
          </button>

          <AnimatePresence>
            {addOpen && (
              <motion.div
                className="cfx-add-menu"
                variants={addMenuVariants}
                initial="hidden"
                animate="show"
                exit="hidden"
              >
                <p className="cfx-add-menu-label">Add to “{PAGE_META[activePage]?.label}” page</p>
                {ADD_MENU_ORDER.map((type) => (
                  <motion.button
                    key={type}
                    variants={addItemVariants}
                    className="cfx-add-item"
                    onClick={() => handleAdd(type)}
                  >
                    <span className="cfx-add-item-icon">{BLOCK_ICONS[type]}</span>
                    <span>{BLOCK_LABELS[type]}</span>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {hasResume && (
          <button className="cfx-resume-row" onClick={onOpenResume} title="Open the full-screen resume builder">
            <span>📄</span>
            <span className="cfx-resume-row-label">Resume</span>
            <span className="cfx-resume-row-tag">Studio ↗</span>
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main builder page ───────────────────────────────────────────────────────

export default function BuilderPage({
  portfolio,
  isPro,
  onUpdate,
  onPublish,
  onBack,
  onUpgrade,
  onPreview,
  initialTab = 'editor',
}) {
  const [activePage, setActivePage] = useState('home');
  const [activeBlockId, setActiveBlockId] = useState(null);
  const [tab, setTab] = useState(initialTab === 'resume' ? 'resume' : 'editor'); // 'editor' | 'resume'
  const [previewMode, setPreviewMode] = useState('desktop'); // 'desktop' | 'mobile'
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false); // bottom-sheet / overlay toggle (<820px)

  const t = getTemplate(portfolio?.templateId);

  // ── Derived: the block currently being edited ──
  const activeBlock = useMemo(() => {
    if (!activeBlockId) return null;
    const blocks = portfolio?.pages?.[activePage]?.blocks;
    return Array.isArray(blocks) ? blocks.find((b) => b && b.id === activeBlockId) || null : null;
  }, [portfolio, activePage, activeBlockId]);

  // ── Block operations ──
  const handleUpdateBlock = useCallback((blockId, updater) => {
    onUpdate((p) => {
      const pageData = p.pages?.[activePage];
      if (!pageData || !Array.isArray(pageData.blocks)) return p;
      return {
        ...p,
        pages: {
          ...p.pages,
          [activePage]: {
            ...pageData,
            blocks: pageData.blocks.map((b) =>
              b && b.id === blockId ? { ...b, ...updater(b) } : b
            ),
          },
        },
      };
    });
  }, [onUpdate, activePage]);

  const handleAddBlock = useCallback((page, blockType) => {
    const block = createBlock(blockType);
    onUpdate((p) => {
      const pageData = p.pages?.[page] || { blocks: [] };
      return {
        ...p,
        pages: {
          ...p.pages,
          [page]: {
            ...pageData,
            blocks: [...(pageData.blocks || []), block],
          },
        },
      };
    });
    setActivePage(page);
    setActiveBlockId(block.id);
    setInspectorOpen(true); // no-op above 820px (the class only applies to the overlay)
  }, [onUpdate]);

  const handleRemoveBlock = useCallback((page, blockId) => {
    onUpdate((p) => {
      const pageData = p.pages?.[page];
      if (!pageData || !Array.isArray(pageData.blocks)) return p;
      return {
        ...p,
        pages: {
          ...p.pages,
          [page]: {
            ...pageData,
            blocks: pageData.blocks.filter((b) => !b || b.id !== blockId),
          },
        },
      };
    });
    if (activeBlockId === blockId) setActiveBlockId(null);
  }, [onUpdate, activeBlockId]);

  const handleReorderBlocks = useCallback((page, newBlocks) => {
    onUpdate((p) => ({
      ...p,
      pages: {
        ...p.pages,
        [page]: { ...(p.pages?.[page] || {}), blocks: newBlocks },
      },
    }));
  }, [onUpdate]);

  const handleTemplateSelect = useCallback((templateId) => {
    onUpdate((p) => ({ ...p, templateId }));
  }, [onUpdate]);

  // When a block is clicked in the live preview
  const handleEditBlockFromPreview = useCallback((blockId) => {
    setActiveBlockId(blockId);
    setTab('editor');
    setInspectorOpen(true); // no-op above 820px
  }, []);

  const handleSelectBlock = useCallback((blockId) => {
    setActiveBlockId(blockId);
    setInspectorOpen(true); // no-op above 820px
  }, []);

  const handleChangePage = useCallback((pg) => {
    setActivePage(pg);
    setActiveBlockId(null);
  }, []);

  // ── Full-screen resume studio ──
  if (tab === 'resume') {
    return (
      <ResumeBuilder
        portfolio={portfolio}
        isPro={isPro}
        onUpdatePortfolio={onUpdate}
        onUpgrade={onUpgrade}
        onBack={() => setTab('editor')}
      />
    );
  }

  return (
    <div className={`cfx-editor${inspectorOpen ? ' inspector-open' : ''}`}>
      {/* ── Top bar ── */}
      <header className="cfx-topbar">
        <div className="cfx-topbar-left">
          <button className="cfx-back" onClick={onBack} title="Back to dashboard" aria-label="Back to dashboard">←</button>
          <PortfolioName portfolio={portfolio} onUpdate={onUpdate} />
          <TemplatePill
            portfolio={portfolio}
            isPro={isPro}
            onSelect={handleTemplateSelect}
            onUpgrade={onUpgrade}
          />
        </div>

        <div className={`cfx-status${portfolio?.published ? ' live' : ''}`}>
          <span className="cfx-status-dot" />
          <span className="cfx-status-text">{portfolio?.published ? 'Live' : 'Draft'}</span>
        </div>

        <div className="cfx-topbar-actions">
          <button
            className="cfx-ai-btn"
            onClick={() => setShowAIAssistant(true)}
            title="Paste your details — AI structures them into your portfolio (works offline)"
          >
            ✨ AI Assistant
          </button>
          <button className="cfx-ghost-btn" onClick={onPreview} title="Open full-screen preview">
            👁 Preview
          </button>
          <button className="cfx-publish-btn" onClick={onPublish}>
            {portfolio?.published ? 'Unpublish' : 'Publish ✦'}
          </button>
        </div>
      </header>

      {/* ── Body: rail · live preview · block editor ── */}
      <div className="cfx-body">
        {/* Left — page + section navigator */}
        <aside className="cfx-rail">
          <SectionNavigator
            portfolio={portfolio}
            activePage={activePage}
            activeBlockId={activeBlockId}
            onChangePage={handleChangePage}
            onSelectBlock={handleSelectBlock}
            onAddBlock={handleAddBlock}
            onRemoveBlock={handleRemoveBlock}
            onReorderBlocks={handleReorderBlocks}
            onOpenResume={() => setTab('resume')}
          />
        </aside>

        {/* Center — live preview inside a device frame */}
        <main className="cfx-canvas">
          <div className={`cfx-device${previewMode === 'mobile' ? ' mobile' : ''}`}>
            <div className="cfx-device-head">
              <div className="cfx-page-pills">
                {PAGES.map((pg) => (
                  <button
                    key={pg}
                    className={`cfx-page-pill${activePage === pg ? ' active' : ''}`}
                    style={activePage === pg && t?.accent ? { color: t.accent } : undefined}
                    onClick={() => handleChangePage(pg)}
                  >
                    {activePage === pg && (
                      <motion.span
                        layoutId="cfx-page-pill-bg"
                        className="cfx-page-pill-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="cfx-page-pill-label">{PAGE_META[pg].label}</span>
                  </button>
                ))}
              </div>

              <div className="cfx-device-tools">
                <div className="cfx-seg">
                  <button
                    className={`cfx-seg-btn${previewMode === 'desktop' ? ' active' : ''}`}
                    onClick={() => setPreviewMode('desktop')}
                    title="Desktop preview"
                  >
                    {previewMode === 'desktop' && (
                      <motion.span
                        layoutId="cfx-seg-bg"
                        className="cfx-seg-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="cfx-seg-icon">⬜</span>
                  </button>
                  <button
                    className={`cfx-seg-btn${previewMode === 'mobile' ? ' active' : ''}`}
                    onClick={() => setPreviewMode('mobile')}
                    title="Mobile preview"
                  >
                    {previewMode === 'mobile' && (
                      <motion.span
                        layoutId="cfx-seg-bg"
                        className="cfx-seg-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="cfx-seg-icon">▯</span>
                  </button>
                </div>
                <button
                  className="cfx-inspector-fab"
                  onClick={() => setInspectorOpen((o) => !o)}
                  title="Toggle section editor"
                >
                  ✎
                </button>
              </div>
            </div>

            <div className="cfx-device-screen">
              <div className="cfx-preview-scroll">
                <PortfolioRenderer
                  portfolio={portfolio}
                  page={activePage}
                  editMode
                  onEditBlock={handleEditBlockFromPreview}
                  onChangePage={handleChangePage}
                  isPro={isPro}
                />
              </div>
            </div>
          </div>
        </main>

        {/* Right — focused block editor */}
        <aside className="cfx-inspector">
          <AnimatePresence mode="wait" initial={false}>
            {activeBlock ? (
              <motion.div
                key={activeBlock.id}
                className="cfx-inspector-body"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <BlockEditor
                  block={activeBlock}
                  onChange={(nextData) => handleUpdateBlock(activeBlock.id, () => nextData)}
                  onClose={() => setActiveBlockId(null)}
                />
              </motion.div>
            ) : (
              <motion.div
                key="cfx-inspector-empty"
                className="cfx-inspector-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="cfx-empty-art">✎</div>
                <p className="cfx-empty-text">
                  Select a section on the left
                  <br />
                  — or click any block in the preview —
                  <br />
                  to edit it here.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>

      {/* scrim behind the inspector overlay (visible <820px) */}
      {inspectorOpen && (
        <div className="cfx-scrim" onClick={() => setInspectorOpen(false)} />
      )}

      {/* ── Modals ── */}
      {showAIAssistant && (
        <EditorAIAssistant
          onUpdate={onUpdate}
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </div>
  );
}
