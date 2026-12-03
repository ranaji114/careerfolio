import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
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
    <input
      value={draft}
      placeholder="Untitled portfolio"
      aria-label="Portfolio name"
      onChange={(e) => setDraftSynced(e.target.value)}
      style={{
        background: 'transparent',
        border: `1px solid ${focused ? '#3a3a35' : 'transparent'}`,
        borderRadius: 6,
        color: '#f0f0ec',
        fontSize: 14,
        fontWeight: 700,
        padding: '4px 8px',
        width: 220,
        outline: 'none',
        cursor: 'text',
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => { setFocused(false); commit(); }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') { setDraftSynced(value); e.currentTarget.blur(); }
      }}
    />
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
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        title="Switch template"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          background: '#171715', border: '1px solid #2c2c28', borderRadius: 999,
          color: '#c9cac0', fontSize: 12, fontWeight: 600, padding: '6px 13px', cursor: 'pointer',
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: active?.accent || '#a3e635', flexShrink: 0 }} />
        {active?.name || 'Template'}
        <span style={{ color: '#666', fontSize: 10 }}>▾</span>
      </button>

      {open && (
        <div
          style={{
            position: 'absolute', top: 'calc(100% + 8px)', left: 0, zIndex: 500,
            width: 420, maxWidth: '80vw', maxHeight: 420, overflowY: 'auto',
            background: '#141412', border: '1px solid #2c2c28', borderRadius: 14,
            padding: 12, boxShadow: '0 18px 50px rgba(0,0,0,0.55)',
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10,
          }}
        >
          {templates.map((tmpl) => {
            const locked = !isPro && !freeTemplateIds.has(tmpl.id);
            const selected = portfolio?.templateId === tmpl.id;
            return (
              <button
                key={tmpl.id}
                onClick={() => pick(tmpl.id)}
                title={locked ? 'Pro template — upgrade to unlock' : tmpl.name}
                style={{
                  textAlign: 'left', cursor: 'pointer', borderRadius: 10, overflow: 'hidden',
                  border: selected ? '1px solid #a3e635' : '1px solid #2a2a26',
                  background: '#0f0f0d', padding: 0,
                }}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px' }}>
                  <span style={{ fontSize: 10.5, color: '#8a8a84', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {tmpl.tone}
                  </span>
                  {selected && <em style={{ fontSize: 9.5, fontWeight: 800, color: '#a3e635', fontStyle: 'normal' }}>✓ Selected</em>}
                  {locked && !selected && <em style={{ fontSize: 9.5, fontWeight: 800, color: '#e8b34b', fontStyle: 'normal' }}>Pro ✦</em>}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Left panel: section navigator ───────────────────────────────────────────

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

  const handleAdd = (blockType) => {
    onAddBlock(activePage, blockType);
    setAddOpen(false);
  };

  const hasResume = Boolean(portfolio?.resume);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div className="ep-panel-header" style={{ padding: '12px 16px' }}>
        <span>Sections</span>
        <button
          className="ep-add-btn"
          style={{ margin: 0, padding: '4px 10px', fontSize: 11 }}
          onClick={() => setAddOpen((o) => !o)}
          title="Add a section to this page"
        >
          {addOpen ? '× Cancel' : '+ Add section'}
        </button>
      </div>

      {addOpen && (
        <div className="ep-add-picker" style={{ padding: '12px 14px' }}>
          <p className="ep-picker-label">Add to “{PAGE_META[activePage]?.label}” page</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {ADD_MENU_ORDER.map((type) => (
              <button
                key={type}
                className="ep-picker-item"
                style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', fontSize: 12 }}
                onClick={() => handleAdd(type)}
              >
                <span className="ep-picker-icon">{BLOCK_ICONS[type]}</span>
                <span>{BLOCK_LABELS[type]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {PAGES.map((pageKey) => {
          const blocks = portfolio?.pages?.[pageKey]?.blocks || [];
          const pageActive = activePage === pageKey;
          const meta = PAGE_META[pageKey];
          return (
            <div key={pageKey}>
              <button
                onClick={() => onChangePage(pageKey)}
                style={{
                  width: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 16px', background: pageActive ? '#181816' : 'transparent',
                  border: 'none', borderBottom: '1px solid #1e1e1c', cursor: 'pointer', textAlign: 'left',
                  color: pageActive ? '#f0f0ec' : '#9a9a92',
                }}
              >
                <span style={{ fontSize: 13, color: pageActive ? '#a3e635' : '#666' }}>{meta.icon}</span>
                <strong style={{ fontSize: 12.5, fontWeight: 700 }}>{meta.label}</strong>
                <span style={{ marginLeft: 'auto', fontSize: 10, fontFamily: 'DM Mono, monospace', color: '#555' }}>
                  {blocks.length}
                </span>
              </button>

              {blocks.map((block, idx) => {
                const isActive = pageActive && activeBlockId === block.id;
                return (
                  <div
                    key={block.id}
                    className={`ep-block-item${isActive ? ' active' : ''}`}
                    style={{ paddingLeft: 34 }}
                    onClick={() => {
                      if (!pageActive) onChangePage(pageKey);
                      onSelectBlock(block.id);
                    }}
                  >
                    <span className="ep-block-icon">{BLOCK_ICONS[block.type] || '◻'}</span>
                    <div className="ep-block-item-info">
                      <strong>{BLOCK_LABELS[block.type] || block.type}</strong>
                    </div>
                    <div className="ep-block-item-actions">
                      {idx > 0 && (
                        <button
                          className="ep-icon-btn"
                          title="Move up"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!pageActive) return;
                            const next = [...blocks];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            onReorderBlocks(pageKey, next);
                          }}
                        >
                          ↑
                        </button>
                      )}
                      {idx < blocks.length - 1 && (
                        <button
                          className="ep-icon-btn"
                          title="Move down"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!pageActive) return;
                            const next = [...blocks];
                            [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                            onReorderBlocks(pageKey, next);
                          }}
                        >
                          ↓
                        </button>
                      )}
                      <button
                        className="ep-icon-btn ep-remove"
                        title="Remove section"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveBlock(pageKey, block.id);
                        }}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}

        {hasResume && (
          <button
            onClick={onOpenResume}
            style={{
              width: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 8,
              margin: '14px 0 16px', padding: '10px 16px', background: 'transparent', border: 'none',
              borderTop: '1px solid #242420', cursor: 'pointer', textAlign: 'left', color: '#9a9a92',
            }}
            title="Open the full-screen resume builder"
          >
            <span style={{ fontSize: 13 }}>📄</span>
            <strong style={{ fontSize: 12.5, fontWeight: 700 }}>Resume</strong>
            <span style={{ marginLeft: 'auto', fontSize: 10, color: '#666' }}>Studio ↗</span>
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
    <div className="builder-v2">
      {/* ── Top bar ── */}
      <header className="bv2-topbar">
        <div className="bv2-topbar-left">
          <button className="bv2-back" onClick={onBack} title="Back to dashboard">← Back</button>
          <PortfolioName portfolio={portfolio} onUpdate={onUpdate} />
          <TemplatePill
            portfolio={portfolio}
            isPro={isPro}
            onSelect={handleTemplateSelect}
            onUpgrade={onUpgrade}
          />
        </div>

        <div className="bv2-topbar-actions">
          <button
            onClick={() => setShowAIAssistant(true)}
            title="Paste your details — AI structures them into your portfolio (works offline)"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'linear-gradient(135deg, #1e291e 0%, #173819 100%)',
              color: '#a3e635', border: '1px solid #4ade8055',
              fontSize: 12, fontWeight: 800, padding: '7px 14px', borderRadius: 8, cursor: 'pointer',
            }}
          >
            ✨ AI Assistant
          </button>
          <button
            className="bv2-preview-btn"
            onClick={onPreview}
            title="Open full-screen preview"
          >
            👁 Preview
          </button>
          <span className={`bv2-pub-badge${portfolio?.published ? ' live' : ''}`}>
            {portfolio?.published ? '● Live' : '○ Draft'}
          </span>
          <button className="button button-lime bv2-publish-btn" onClick={onPublish}>
            {portfolio?.published ? 'Unpublish' : 'Publish ✦'}
          </button>
        </div>
      </header>

      {/* ── Body: navigator · live preview · block editor ── */}
      <div className="bv2-body">
        {/* Left — section navigator */}
        <aside className="bv2-left">
          <SectionNavigator
            portfolio={portfolio}
            activePage={activePage}
            activeBlockId={activeBlockId}
            onChangePage={handleChangePage}
            onSelectBlock={setActiveBlockId}
            onAddBlock={handleAddBlock}
            onRemoveBlock={handleRemoveBlock}
            onReorderBlocks={handleReorderBlocks}
            onOpenResume={() => setTab('resume')}
          />
        </aside>

        {/* Center — live preview, always visible */}
        <div className={`bv2-preview-area${previewMode === 'mobile' ? ' mobile' : ''}`}>
          <div className="bv2-preview-tabs">
            {PAGES.map((pg) => (
              <button
                key={pg}
                className={`bv2-preview-tab${activePage === pg ? ' active' : ''}`}
                style={activePage === pg ? { color: t?.accent, borderBottomColor: t?.accent } : {}}
                onClick={() => handleChangePage(pg)}
              >
                {PAGE_META[pg].label}
              </button>
            ))}
            <div className="bv2-preview-toggle">
              <button
                className={previewMode === 'desktop' ? 'active' : ''}
                onClick={() => setPreviewMode('desktop')}
                title="Desktop preview"
              >
                ⬜
              </button>
              <button
                className={previewMode === 'mobile' ? 'active' : ''}
                onClick={() => setPreviewMode('mobile')}
                title="Mobile preview"
              >
                ▯
              </button>
            </div>
          </div>

          <div className={`bv2-preview-frame${previewMode === 'mobile' ? ' mobile-frame' : ''}`}>
            <div className="bv2-preview-scroll">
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

        {/* Right — focused block editor */}
        <aside
          style={{
            width: 360,
            maxWidth: '100%',
            flexShrink: 0,
            background: '#121210',
            borderLeft: '1px solid #242420',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {activeBlock ? (
            <BlockEditor
              block={activeBlock}
              onChange={(nextData) => handleUpdateBlock(activeBlock.id, () => nextData)}
              onClose={() => setActiveBlockId(null)}
            />
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 28, textAlign: 'center' }}>
              <div style={{ fontSize: 26, marginBottom: 10, opacity: 0.7 }}>✎</div>
              <p style={{ margin: 0, fontSize: 13, color: '#8a8a84', lineHeight: 1.6 }}>
                Select a section on the left
                <br />
                — or click any block in the preview —
                <br />
                to edit it here.
              </p>
            </div>
          )}
        </aside>
      </div>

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
