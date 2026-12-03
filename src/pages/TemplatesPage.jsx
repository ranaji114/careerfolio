import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { templates } from '../data/templates';
import PortfolioRenderer from '../templates/PortfolioRenderer';
import { makeDemoPortfolio } from '../data/demoPortfolio';

const CATEGORIES = [
  { id: 'all', label: 'All Templates', icon: '✦', desc: 'Browse all 23 handcrafted layouts — every card below is a real, live-rendered demo' },
  { id: 'student', label: 'Students & Freshers', icon: '🎓', desc: 'Coursework, projects, and objective-driven layouts' },
  { id: 'developer', label: 'Software Engineers', icon: '⚡', desc: 'Code-first, CLI terminals, and system architecture grids' },
  { id: 'designer', label: 'Designers & UI/UX', icon: '🎨', desc: 'Visual case studies, bento decks, and asymmetric galleries' },
  { id: 'minimal', label: 'Swiss & Minimalist', icon: '📐', desc: 'Clean typography, catalog indexes, and quiet editorial styles' },
  { id: 'pro', label: 'Pro Bespoke ✦', icon: '✨', desc: 'Animated neon cyberpunk, quantum nebula, and luxury layouts' },
];

// ─── Live Preview Constants ───────────────────────────────────────────────────

// Fixed design-space viewport every demo is rendered into, then scaled down.
const PREVIEW_VIEWPORT = { width: 1280, height: 800 };
// Fallback scale until the ResizeObserver reports the real container width.
const PREVIEW_FALLBACK_SCALE = 0.24;
const DEMO_PAGES = ['home', 'work', 'about', 'contact'];

// ─── Hooks ────────────────────────────────────────────────────────────────────

/**
 * Lazy-viewport hook: flips to true once the element comes near the viewport
 * (200px margin) and stays true, so live demos mount exactly once and never
 * flicker in and out while scrolling the gallery.
 */
function useInView(rootMargin = '200px') {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (inView) return undefined;
    const el = ref.current;
    if (!el) return undefined;

    // Very old browsers / exotic embeds: degrade to always-on.
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [inView, rootMargin]);

  return [ref, inView];
}

/**
 * Measures a container's width and returns the uniform scale that fits a
 * fixed design-space width into it (design width ÷ container width).
 */
function useFitScale(designWidth) {
  const ref = useRef(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const update = () => {
      const width = el.clientWidth;
      if (width > 0) setScale(width / designWidth);
    };
    update();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [designWidth]);

  return [ref, scale];
}

// ─── Static Wireframe (pre-mount fallback) ────────────────────────────────────

function TemplateWireframe({ template }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '14px 16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            flexShrink: 0,
            background: template.accent,
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          }}
        />
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
              color: template.ink,
            }}
          >
            {template.name}
          </div>
          <div
            style={{
              fontSize: 11,
              opacity: 0.8,
              marginTop: 2,
              maxWidth: 190,
              color: template.muted || template.ink,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {template.tone}
          </div>
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', gap: 6 }}>
          {DEMO_PAGES.map((p) => (
            <span
              key={p}
              style={{
                fontSize: 9.5,
                fontFamily: "'DM Mono', monospace",
                border: `1px solid ${template.accent}44`,
                color: template.ink,
                padding: '2px 8px',
                borderRadius: 12,
                background: 'rgba(0,0,0,0.2)',
              }}
            >
              {p}
            </span>
          ))}
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 8.5,
            fontFamily: "'DM Mono', monospace",
            letterSpacing: '0.1em',
            opacity: 0.55,
            color: template.ink,
          }}
        >
          ⟳ LIVE DEMO LOADS ON SCROLL
        </div>
      </div>
    </div>
  );
}

// ─── Live Scaled Preview (per card) ───────────────────────────────────────────

function TemplateLivePreview({ template }) {
  const [containerRef, inView] = useInView('200px');
  const [fitRef, fitScale] = useFitScale(PREVIEW_VIEWPORT.width);

  // Only clone + mount the real layout once the card is near the viewport.
  const demoPortfolio = useMemo(
    () => (inView ? makeDemoPortfolio(template) : null),
    [inView, template]
  );

  const scale = fitScale > 0 ? fitScale : PREVIEW_FALLBACK_SCALE;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        flex: 1,
        minHeight: 0,
        marginTop: 12,
        borderRadius: 12,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.08)',
        background: template.card || template.bg,
        aspectRatio: '16 / 10',
      }}
    >
      {demoPortfolio ? (
        <>
          <div
            ref={fitRef}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: fitScale > 0 ? 1 : 0,
              transition: 'opacity 0.3s ease',
            }}
          >
            <div
              style={{
                width: PREVIEW_VIEWPORT.width,
                height: PREVIEW_VIEWPORT.height,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                pointerEvents: 'none',
              }}
            >
              <PortfolioRenderer portfolio={demoPortfolio} page="home" />
            </div>
          </div>

          <span
            style={{
              position: 'absolute',
              right: 8,
              bottom: 8,
              zIndex: 3,
              pointerEvents: 'none',
              fontSize: 8.5,
              fontWeight: 700,
              fontFamily: "'DM Mono', monospace",
              letterSpacing: '0.1em',
              padding: '3px 8px',
              borderRadius: 999,
              color: '#7AF844',
              background: 'rgba(0,0,0,0.55)',
              border: '1px solid rgba(122,248,68,0.35)',
              backdropFilter: 'blur(4px)',
            }}
          >
            ● LIVE DEMO
          </span>
        </>
      ) : (
        <TemplateWireframe template={template} />
      )}
    </div>
  );
}

// ─── Full-Screen Live Demo Browser (modal) ────────────────────────────────────

function TemplateDemoModal({ template, onClose, onUse, onOpenStandalone }) {
  const [demoPage, setDemoPage] = useState('home');

  const demoPortfolio = useMemo(() => makeDemoPortfolio(template), [template]);

  // Escape closes; body scroll is locked while the demo is open.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="tmpl-demo-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${template.name} live demo`}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(4, 8, 6, 0.88)',
        backdropFilter: 'blur(10px)',
        display: 'grid',
        placeItems: 'center',
        padding: '2.5vh 2.5vw',
      }}
    >
      <motion.div
        className="tmpl-demo-shell"
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 28, scale: 0.97 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(1240px, 95vw)',
          height: 'min(880px, 95vh)',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 18,
          overflow: 'hidden',
          background: '#0b0e14',
          border: '1px solid #1e293b',
          boxShadow: '0 32px 80px rgba(0,0,0,0.85)',
        }}
      >
        {/* ── Browser chrome bar ── */}
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            flexWrap: 'wrap',
            padding: '10px 16px',
            background: '#0d121f',
            borderBottom: '1px solid #1e293b',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div className="tmpl-mac-dots">
              <span />
              <span />
              <span />
            </div>
            <strong
              style={{
                fontSize: 14,
                letterSpacing: '-0.02em',
                color: '#f1f5f9',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {template.name}
            </strong>
            <span
              className={template.premium ? 'tmpl-badge-pro' : 'tmpl-badge-free'}
            >
              {template.premium ? 'PRO ✦' : 'FREE'}
            </span>
          </div>

          {/* Page tabs — synced with the demo's own internal nav */}
          <div
            style={{
              display: 'flex',
              gap: 4,
              margin: '0 auto',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid #1e293b',
              borderRadius: 10,
              padding: 3,
            }}
          >
            {DEMO_PAGES.map((pg) => {
              const isActive = demoPage === pg;
              return (
                <button
                  key={pg}
                  onClick={() => setDemoPage(pg)}
                  style={{
                    cursor: 'pointer',
                    fontSize: 11,
                    fontWeight: isActive ? 800 : 500,
                    fontFamily: "'DM Mono', monospace",
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    padding: '5px 14px',
                    borderRadius: 7,
                    border: `1px solid ${isActive ? 'rgba(122,248,68,0.4)' : 'transparent'}`,
                    background: isActive ? 'rgba(122,248,68,0.12)' : 'transparent',
                    color: isActive ? '#7AF844' : '#94a3b8',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {pg.charAt(0).toUpperCase() + pg.slice(1)}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              className="button button-outline"
              style={{ fontSize: 12, padding: '7px 12px' }}
              onClick={onOpenStandalone}
            >
              ↗ Standalone
            </button>
            <button
              className="button button-lime"
              style={{ fontSize: 12, padding: '7px 14px' }}
              onClick={onUse}
            >
              Use this template →
            </button>
            <button
              className="tmpl-modal-close"
              style={{ position: 'static', width: 28, height: 28 }}
              aria-label="Close live demo"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </header>

        {/* ── Live demo viewport ── */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            background: '#070a10',
          }}
        >
          <PortfolioRenderer
            portfolio={demoPortfolio}
            page={demoPage}
            onChangePage={setDemoPage}
          />
        </div>
      </motion.div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TemplatesPage({
  user,
  onUseTemplate,
  onPreviewTemplate,
  onOpenAI,
  onRequireAuth,
  onUpgrade,
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewModalTemplate, setPreviewModalTemplate] = useState(null);

  const closePreviewModal = useCallback(() => setPreviewModalTemplate(null), []);

  // Filter logic
  const filteredTemplates = templates.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tone.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'pro') return t.premium;
    if (selectedCategory === 'student') {
      return (
        t.type.toLowerCase().includes('student') ||
        t.id === 'split' ||
        t.id === 'material' ||
        t.id === 'clay' ||
        t.layoutType === 'split'
      );
    }
    if (selectedCategory === 'developer') {
      return (
        t.type.toLowerCase().includes('dev') ||
        t.type.toLowerCase().includes('dark') ||
        t.type.toLowerCase().includes('bento') ||
        t.type.toLowerCase().includes('cyber') ||
        t.type.toLowerCase().includes('hud') ||
        t.type.toLowerCase().includes('ai') ||
        t.layoutType === 'terminal' ||
        t.layoutType === 'bento' ||
        t.layoutType === 'dark' ||
        t.layoutType === 'cyber' ||
        t.layoutType === 'hud' ||
        t.layoutType === 'aiui'
      );
    }
    if (selectedCategory === 'designer') {
      return (
        t.type.toLowerCase().includes('design') ||
        t.type.toLowerCase().includes('visual') ||
        t.type.toLowerCase().includes('creator') ||
        t.type.toLowerCase().includes('glass') ||
        t.type.toLowerCase().includes('aurora') ||
        t.type.toLowerCase().includes('3d') ||
        t.type.toLowerCase().includes('liquid') ||
        t.type.toLowerCase().includes('floating') ||
        t.layoutType === 'creator' ||
        t.layoutType === 'glass' ||
        t.layoutType === 'aurora' ||
        t.layoutType === 'threeD' ||
        t.layoutType === 'liquid' ||
        t.layoutType === 'floating'
      );
    }
    if (selectedCategory === 'minimal') {
      return (
        t.type.toLowerCase().includes('minimal') ||
        t.type.toLowerCase().includes('swiss') ||
        t.type.toLowerCase().includes('material') ||
        t.type.toLowerCase().includes('writer') ||
        t.type.toLowerCase().includes('consult') ||
        t.id === 'minimal' ||
        t.id === 'swiss' ||
        t.id === 'material' ||
        t.layoutType === 'minimal' ||
        t.layoutType === 'swiss' ||
        t.layoutType === 'magazine'
      );
    }
    return true;
  });

  const handleAction = (template) => {
    if (!user) {
      onRequireAuth('Please sign in or create a free account to use this template.');
      return;
    }
    if (template.premium && user.plan === 'free') {
      onUpgrade();
      return;
    }
    onUseTemplate(template);
  };

  return (
    <main className="templates-page-root">
      {/* ── Top Header & Hero ── */}
      <section className="tmpl-hero">
        <div className="tmpl-hero-inner">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="tmpl-kicker">✦ THE ARCHITECTURAL GALLERY</span>
            <h1>Every template is a complete, distinct engineering website.</h1>
            <p className="tmpl-hero-desc">
              Not just color tweaks. Each card is a real, live-rendered demo of the actual layout —
              custom multi-page navigation, bespoke typography, micro-interactions, and instant
              synchronization with your verified 1-page ATS resume.
            </p>
          </motion.div>

          {/* Search Bar */}
          <div className="tmpl-search-bar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search templates by name, style (e.g. Bento, Terminal, Minimal, Student)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="tmpl-search-clear" onClick={() => setSearchQuery('')}>
                ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── Category Filter Strip ── */}
      <section className="tmpl-filters-wrap">
        <div className="tmpl-filters-scroll">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                className={`tmpl-filter-pill ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <span className="tmpl-cat-icon">{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Template Grid ── */}
      <section className="tmpl-grid-section">
        <div className="tmpl-grid-header">
          <div>
            <h2>
              {CATEGORIES.find((c) => c.id === selectedCategory)?.label || 'Templates'}
              <span className="tmpl-count-badge">{filteredTemplates.length} layouts</span>
            </h2>
            <p className="tmpl-grid-sub">
              {CATEGORIES.find((c) => c.id === selectedCategory)?.desc}
            </p>
          </div>

          <div className="tmpl-header-actions">
            <button
              className="button button-dark"
              onClick={() => {
                if (!user) {
                  onRequireAuth('Sign in to synthesize your portfolio with AI.');
                  return;
                }
                onOpenAI();
              }}
            >
              ⚡ Synthesize with AI
            </button>
          </div>
        </div>

        {filteredTemplates.length === 0 ? (
          <div className="tmpl-empty-state">
            <div className="tmpl-empty-icon">🔍</div>
            <h3>No templates match "{searchQuery}"</h3>
            <p>Try searching for different keywords or clear your active filters.</p>
            <button
              className="button button-outline"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div
            className="tmpl-cards-grid"
            layout
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.05 } },
            }}
          >
            {filteredTemplates.map((template) => (
              <motion.article
                key={template.id}
                className={`tmpl-card ${template.premium ? 'tmpl-card-pro' : ''}`}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
              >
                {/* Live Demo Preview Header */}
                <div
                  className="tmpl-card-preview"
                  style={{
                    background: template.bg,
                    color: template.ink,
                    borderColor: template.border || 'rgba(255,255,255,0.08)',
                  }}
                  onClick={() => setPreviewModalTemplate(template)}
                >
                  <div className="tmpl-preview-topbar">
                    <div className="tmpl-mac-dots">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="tmpl-preview-arch">
                      {template.layoutType.toUpperCase()} · 4 PAGES
                    </span>
                    {template.premium ? (
                      <span className="tmpl-badge-pro">PRO ✦</span>
                    ) : (
                      <span className="tmpl-badge-free">FREE</span>
                    )}
                  </div>

                  {/* Real, live-rendered template (lazy-mounted near the viewport) */}
                  <TemplateLivePreview template={template} />
                </div>

                {/* Card Meta & Actions */}
                <div className="tmpl-card-info">
                  <div className="tmpl-card-meta-top">
                    <div>
                      <span className="tmpl-card-type">{template.type}</span>
                      <h3 className="tmpl-card-title">{template.name}</h3>
                    </div>
                    {/* Color Swatch */}
                    <div className="tmpl-swatch-row" title="Template Color Palette">
                      <span style={{ background: template.bg }} />
                      <span style={{ background: template.card }} />
                      <span style={{ background: template.accent }} />
                    </div>
                  </div>

                  <p className="tmpl-card-tone">{template.tone}</p>

                  <div className="tmpl-card-footer">
                    <button
                      className="tmpl-btn-preview"
                      onClick={() => setPreviewModalTemplate(template)}
                    >
                      👁 Live Demo
                    </button>
                    <button
                      className={`button ${template.premium ? 'button-lime' : 'button-dark'} tmpl-btn-use`}
                      onClick={() => handleAction(template)}
                    >
                      {template.premium ? 'Use Pro Layout ✦' : 'Use Template →'}
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </section>

      {/* ── Full-Screen Live Demo Browser ── */}
      <AnimatePresence>
        {previewModalTemplate && (
          <TemplateDemoModal
            key={`demo-${previewModalTemplate.id}`}
            template={previewModalTemplate}
            onClose={closePreviewModal}
            onUse={() => {
              const t = previewModalTemplate;
              setPreviewModalTemplate(null);
              handleAction(t);
            }}
            onOpenStandalone={() => {
              const t = previewModalTemplate;
              setPreviewModalTemplate(null);
              onPreviewTemplate(t);
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
