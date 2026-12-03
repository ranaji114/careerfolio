import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

// ── color helper: tokens may be hex or any css color ────────────────────────
function hexToRgb(hex) {
  if (typeof hex !== 'string') return null;
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function withAlpha(color, a) {
  const rgb = hexToRgb(color);
  if (!rgb) return color;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}
function pickContrast(color, fallback = '#ffffff') {
  const rgb = hexToRgb(color);
  if (!rgb) return fallback;
  const [r, g, b] = rgb;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#2b2d42' : '#ffffff';
}

const NAV_PAGES = ['home', 'work', 'about', 'contact'];
const NAV_LABELS = { home: 'Home 🏠', work: 'Work 🚀', about: 'About 🧩', contact: 'Contact ✨' };

const CLAY_SHADOW =
  '10px 10px 24px rgba(80,80,160,0.16), -6px -6px 16px rgba(255,255,255,0.85), inset 2px 2px 6px rgba(255,255,255,0.9), inset -2px -2px 6px rgba(90,90,160,0.08)';
const CLAY_SHADOW_SMALL =
  '6px 6px 14px rgba(80,80,160,0.14), -4px -4px 10px rgba(255,255,255,0.8), inset 1px 1px 4px rgba(255,255,255,0.9), inset -1px -1px 4px rgba(90,90,160,0.06)';
const CLAY_PRESSED =
  'inset 4px 4px 10px rgba(80,80,160,0.24), inset -3px -3px 8px rgba(255,255,255,0.65)';

// Stiff-spring stagger: a parent that fires children one after another
const popParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};
const popItem = {
  hidden: { opacity: 0, y: 34, scale: 0.9 },
  show: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring', stiffness: 380, damping: 19, mass: 0.9 },
  },
};
const popSelf = (i = 0) => ({
  initial: 'hidden',
  whileInView: 'show',
  viewport: { once: true, margin: '-60px' },
  variants: {
    hidden: popItem.hidden,
    show: { ...popItem.show, transition: { ...popItem.show.transition, delay: i * 0.06 } },
  },
});

// Overshooting bounce for section titles — a true squish-and-settle
const bounceTitle = {
  initial: { opacity: 0, y: 30, scale: 0.85 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, margin: '-60px' },
  transition: { type: 'spring', stiffness: 460, damping: 13, mass: 0.8 },
};

export default function ClayLayout({
  portfolio,
  page = 'home',
  t,
  editMode,
  onEditBlock,
  onChangePage,
  isPro,
  onOpenRecruiterHUD,
}) {
  const currentPage = NAV_PAGES.includes(page) ? page : 'home';

  const all = NAV_PAGES.flatMap((p) => portfolio?.pages?.[p]?.blocks || []);
  const hero = all.find((b) => b.type === BLOCK_TYPES.HERO) || {};
  const projectsBlock = all.find((b) => b.type === BLOCK_TYPES.PROJECTS) || {};
  const skillsBlock = all.find((b) => b.type === BLOCK_TYPES.SKILLS) || {};
  const aboutBlock = all.find((b) => b.type === BLOCK_TYPES.ABOUT) || {};
  const timelineBlock = all.find((b) => b.type === BLOCK_TYPES.TIMELINE) || {};
  const booksBlock = all.find((b) => b.type === BLOCK_TYPES.BOOKS) || {};
  const researchBlock = all.find((b) => b.type === BLOCK_TYPES.RESEARCH) || {};
  const contactBlock = all.find((b) => b.type === BLOCK_TYPES.CONTACT) || {};
  const testimonialsBlock = all.find((b) => b.type === BLOCK_TYPES.TESTIMONIALS) || {};

  const projects = projectsBlock.projects || [];
  const skills = skillsBlock.categories || [];
  const timeline = timelineBlock.items || [];
  const books = booksBlock.books || [];
  const research = researchBlock.papers || [];
  const links = contactBlock.links || [];
  const stats = hero.showStats && hero.stats?.length ? hero.stats : [];
  const testimonials = testimonialsBlock.items || [];

  const name = hero.name || 'Your Name';
  const role = hero.role || 'Your headline.';
  const accent = t.accent || '#7c83fd';
  const onAccent = pickContrast(accent);
  const contactEmail = contactBlock.email || hero.email || '';

  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formSent, setFormSent] = useState(false);
  const [formError, setFormError] = useState('');

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) { setFormError('Please fill in all fields.'); return; }
    try {
      const existing = JSON.parse(localStorage.getItem('cf-contact-submissions') || '[]');
      existing.push({ id: Date.now(), portfolioId: portfolio.id, ...formData, submittedAt: new Date().toISOString() });
      localStorage.setItem('cf-contact-submissions', JSON.stringify(existing));
    } catch {}
    setFormSent(true); setFormError(''); setFormData({ name: '', email: '', message: '' });
  };

  // puffy clay card
  const clay = { background: t.card, borderRadius: 32, boxShadow: CLAY_SHADOW };
  // chunky pressable button
  const clayBtn = (filled) => ({
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: '15px 32px', borderRadius: 24,
    background: filled ? accent : t.card,
    color: filled ? onAccent : t.ink,
    fontFamily: t.fonts?.body, fontSize: 15, fontWeight: 800,
    border: filled ? 'none' : `1px solid ${t.border}`,
    boxShadow: filled
      ? '6px 6px 16px rgba(80,80,160,0.28), -4px -4px 10px rgba(255,255,255,0.7), inset 2px 2px 6px rgba(255,255,255,0.35)'
      : CLAY_SHADOW_SMALL,
    cursor: 'pointer', textDecoration: 'none',
    transition: 'transform 0.12s ease, box-shadow 0.12s ease',
  });
  // puffy pill
  const puff = (label, i) => (
    <span
      key={i}
      className="clay-pill"
      style={{
        display: 'inline-block', padding: '10px 20px', borderRadius: 999,
        background: t.card, boxShadow: CLAY_SHADOW_SMALL,
        color: accent, fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
  // tilted decorative clay shape behind a tile
  const blob = (i) => {
    const variants = [
      { width: 90, height: 90, borderRadius: 28, top: -26, right: -20, rotate: -14, alpha: 0.22 },
      { width: 70, height: 70, borderRadius: '50%', bottom: -22, left: -16, rotate: 0, alpha: 0.16 },
      { width: 110, height: 110, borderRadius: 36, bottom: -30, right: -30, rotate: 18, alpha: 0.12 },
    ];
    const v = variants[i % variants.length];
    return (
      <span
        aria-hidden="true"
        className="clay-float"
        style={{
          position: 'absolute', width: v.width, height: v.height, borderRadius: v.borderRadius,
          background: withAlpha(accent, v.alpha),
          top: v.top, right: v.right, bottom: v.bottom, left: v.left,
          zIndex: 0, pointerEvents: 'none',
          animationDelay: `${(i % 5) * 0.9}s`,
          animationDuration: `${7 + (i % 4) * 1.7}s`,
        }}
      />
    );
  };

  // Floating clay shapes — slow independent drifts, scattered decoratively
  const FloatShape = ({ size = 40, radius = 14, top, left, right, bottom, alpha = 0.18, delay = 0, duration = 8, rotate = 0 }) => (
    <span
      aria-hidden="true"
      className="clay-float"
      style={{
        position: 'absolute', width: size, height: size, borderRadius: radius,
        background: withAlpha(accent, alpha),
        boxShadow: `inset 2px 2px 5px ${withAlpha('#ffffff', 0.55)}, inset -2px -2px 5px ${withAlpha('#5a5aa0', 0.1)}`,
        top, left, right, bottom, zIndex: 0, pointerEvents: 'none',
        transform: `rotate(${rotate}deg)`,
        animationDelay: `${delay}s`, animationDuration: `${duration}s`,
      }}
    />
  );

  // Confetti-like static scatter of clay shapes for the hero
  const heroScatter = [
    { size: 46, radius: 16, top: '6%', left: '2%', alpha: 0.22, delay: 0, duration: 7.5, rotate: -12 },
    { size: 26, radius: '50%', top: '18%', left: '10%', alpha: 0.3, delay: 1.4, duration: 9 },
    { size: 60, radius: 22, top: '68%', left: '4%', alpha: 0.14, delay: 0.7, duration: 11 },
    { size: 34, radius: '50%', top: '8%', right: '6%', alpha: 0.2, delay: 2.1, duration: 8.2 },
    { size: 52, radius: 18, top: '74%', right: '3%', alpha: 0.18, delay: 0.4, duration: 9.6, rotate: 16 },
    { size: 22, radius: 8, top: '38%', right: '12%', alpha: 0.26, delay: 2.8, duration: 7 },
    { size: 18, radius: '50%', top: '50%', left: '8%', alpha: 0.3, delay: 1.1, duration: 10.4 },
  ];

  // Micro-bouncing section title — emoji bounces on its own spring
  const sectionHead = (emoji, txt) => (
    <motion.div {...bounceTitle} style={{ marginBottom: 30, display: 'flex', alignItems: 'center', gap: 14 }}>
      <motion.span
        aria-hidden="true"
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.4 }}
        style={{ fontSize: 26, display: 'inline-block' }}
      >
        {emoji}
      </motion.span>
      <h2 style={{ fontFamily: t.fonts?.heading, fontSize: 28, fontWeight: 800, margin: 0, letterSpacing: '-0.01em' }}>{txt}</h2>
    </motion.div>
  );

  const ProjectTile = ({ p, i }) => (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{
        hidden: { opacity: 0, y: 40, scale: 0.92 },
        show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 340, damping: 18, delay: (i % 3) * 0.09 } },
      }}
      style={{ position: 'relative', marginTop: i % 2 === 1 ? 18 : 0 }}
    >
      {blob(i)}
      <motion.div
        whileHover={{ y: -8, rotate: i % 2 ? 0.6 : -0.6, scale: 1.015 }}
        whileTap={{ scale: 0.985, y: -2 }}
        transition={{ type: 'spring', stiffness: 320, damping: 17 }}
        style={{
          ...clay, position: 'relative', zIndex: 1,
          padding: 32, display: 'flex', flexDirection: 'column', gap: 15,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <h3 style={{ fontFamily: t.fonts?.heading, fontSize: 24, fontWeight: 800, margin: 0 }}>{p.title || 'Untitled'}</h3>
          {p.status ? (
            <span
              style={{
                padding: '7px 16px', borderRadius: 999, fontSize: 11, fontWeight: 800,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                background: withAlpha(accent, 0.18), color: accent,
                boxShadow: 'inset 1px 1px 3px rgba(255,255,255,0.7)',
              }}
            >
              {p.status}
            </span>
          ) : null}
        </div>
        {p.tag ? <div style={{ fontSize: 12.5, fontWeight: 700, color: t.muted, letterSpacing: '0.06em' }}>{p.tag}</div> : null}
        {p.description ? <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.7, color: t.muted }}>{p.description}</p> : null}
        {Array.isArray(p.highlights) && p.highlights.length > 0 ? (
          <ul style={{ margin: 0, paddingLeft: 22, display: 'flex', flexDirection: 'column', gap: 7 }}>
            {p.highlights.map((h, j) => (
              <li key={j} style={{ fontSize: 14.5, lineHeight: 1.6, color: t.muted }}>✨ {h}</li>
            ))}
          </ul>
        ) : null}
        {Array.isArray(p.tech) && p.tech.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{p.tech.map((c, j) => puff(c, j))}</div>
        ) : null}
        {(p.github || p.demo) && (
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6 }}>
            {p.demo ? <motion.a href={p.demo} target="_blank" rel="noreferrer" style={clayBtn(true)} className="clay-btn" whileHover={{ y: -3 }} whileTap={{ y: 4, scale: 0.97, boxShadow: CLAY_PRESSED }} transition={{ type: 'spring', stiffness: 500, damping: 24 }}>Open demo ↗</motion.a> : null}
            {p.github ? <motion.a href={p.github} target="_blank" rel="noreferrer" style={clayBtn(false)} className="clay-btn" whileHover={{ y: -3 }} whileTap={{ y: 4, scale: 0.97, boxShadow: CLAY_PRESSED }} transition={{ type: 'spring', stiffness: 500, damping: 24 }}>🧩 GitHub</motion.a> : null}
          </div>
        )}
      </motion.div>
    </motion.div>
  );

  // Clay avatar with a slowly rotating, animated accent ring
  const ClayAvatar = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.25 }}
      style={{ flexShrink: 0, position: 'relative' }}
    >
      {/* outer dashed orbit — spins forever */}
      <motion.span
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute', inset: -18, borderRadius: '50%',
          border: `2px dashed ${withAlpha(accent, 0.45)}`,
          display: 'block', pointerEvents: 'none',
        }}
      />
      {/* gradient ring — rotates the opposite way, giving a shimmering halo */}
      <motion.span
        aria-hidden="true"
        animate={{ rotate: -360 }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute', inset: -8, borderRadius: '50%',
          background: `conic-gradient(from 0deg, transparent 0%, ${withAlpha(accent, 0.55)} 18%, transparent 38%, transparent 62%, ${withAlpha(accent, 0.35)} 80%, transparent 100%)`,
          WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 5px), #000 calc(100% - 4px))',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 5px), #000 calc(100% - 4px))',
          display: 'block', pointerEvents: 'none',
        }}
      />
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          width: 210, height: 210, borderRadius: '50%', overflow: 'hidden',
          border: `8px solid ${t.card}`,
          boxShadow: `${CLAY_SHADOW}, 0 0 0 3px ${withAlpha(accent, 0.35)}`,
        }}
      >
        <img src={hero.avatar} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </motion.div>
      <motion.span
        animate={{ scale: [1, 1.18, 1], rotate: [0, 14, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'absolute', bottom: -6, right: -6, fontSize: 34, display: 'inline-block' }}
      >
        ✨
      </motion.span>
    </motion.div>
  );

  return (
    <div className="clay-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .clay-root { -webkit-font-smoothing: antialiased; overflow-x: hidden; }
        .clay-btn:active { transform: translateY(4px) scale(0.98) !important; box-shadow: inset 3px 3px 8px rgba(80,80,160,0.25), inset -2px -2px 6px rgba(255,255,255,0.6) !important; }
        .clay-pill { transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease; cursor: default; }
        .clay-pill:hover { transform: translateY(-4px) scale(1.05); }
        .clay-pill:active { transform: translateY(1px) scale(0.97); box-shadow: ${CLAY_PRESSED}; }
        /* independent slow float for decorative clay shapes */
        .clay-float { animation: clay-float 9s ease-in-out infinite; will-change: transform; }
        @keyframes clay-float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33%      { transform: translateY(-14px) rotate(5deg); }
          66%      { transform: translateY(-5px) rotate(-4deg); }
        }
        .clay-navbtn {
          border: none; background: transparent; cursor: pointer; border-radius: 20px;
          font-size: 14px; font-weight: 800; padding: 12px 20px; color: inherit;
          font-family: inherit; transition: transform 0.12s ease, box-shadow 0.12s ease, color 0.2s ease;
        }
        .clay-navbtn:hover { transform: translateY(-2px); }
        .clay-navbtn:active { transform: scale(0.94) translateY(2px); box-shadow: ${CLAY_PRESSED}; }
        .clay-input {
          width: 100%; padding: 16px 22px; border-radius: 20px; font-size: 15px;
          border: 1px solid ${t.border}; background: ${t.bg}; color: ${t.ink};
          outline: none; font-family: inherit; box-sizing: border-box;
          box-shadow: inset 3px 3px 8px rgba(80,80,160,0.1), inset -2px -2px 6px rgba(255,255,255,0.7);
          transition: box-shadow 0.2s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .clay-input:focus { box-shadow: inset 3px 3px 8px rgba(80,80,160,0.1), inset -2px -2px 6px rgba(255,255,255,0.7), 0 0 0 3px ${withAlpha(accent, 0.25)}; transform: scale(1.01); }
        .clay-stat { transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); cursor: default; }
        .clay-stat:hover { transform: translateY(-6px) scale(1.04); }
        .clay-stat:active { transform: translateY(0) scale(0.99); }
        .clay-paper:hover { transform: translateY(-5px) !important; }
        @media (prefers-reduced-motion: reduce) {
          .clay-float { animation: none; }
        }
        @media (max-width: 768px) {
          .clay-display { font-size: 44px !important; }
          .clay-cols { grid-template-columns: 1fr !important; }
          .clay-hero { flex-direction: column-reverse !important; align-items: flex-start !important; }
        }
      `}</style>

      {/* ── Chunky clay nav ────────────────────────────────────────────────── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, padding: '20px 20px 12px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <motion.button
            onClick={() => onChangePage && onChangePage('home')}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 480, damping: 22 }}
            style={{
              fontFamily: t.fonts?.heading, fontSize: 20, fontWeight: 800, background: 'none',
              border: 'none', color: t.ink, cursor: 'pointer', padding: 0,
              display: 'flex', alignItems: 'center', gap: 8,
            }}
          >
            <motion.span
              aria-hidden="true"
              animate={{ rotate: [0, -12, 10, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 3 }}
              style={{ display: 'inline-block' }}
            >
              🚀
            </motion.span>
            {name}
          </motion.button>
          <nav
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              background: t.card, borderRadius: 26, padding: 6, boxShadow: CLAY_SHADOW,
              border: `1px solid ${t.border}`,
            }}
          >
            {NAV_PAGES.map((p) => {
              const active = p === currentPage;
              return (
                <button
                  key={p}
                  className="clay-navbtn"
                  onClick={() => onChangePage && onChangePage(p)}
                  style={
                    active
                      ? { background: accent, color: onAccent, boxShadow: 'inset 2px 2px 6px rgba(0,0,0,0.18), inset -1px -1px 4px rgba(255,255,255,0.3)' }
                      : { color: t.muted }
                  }
                >
                  {NAV_LABELS[p]}
                </button>
              );
            })}
          </nav>
          {typeof onOpenRecruiterHUD === 'function' && (
            <motion.button
              onClick={onOpenRecruiterHUD}
              className="clay-btn clay-navbtn"
              whileHover={{ y: -3 }}
              whileTap={{ y: 3, scale: 0.96, boxShadow: CLAY_PRESSED }}
              transition={{ type: 'spring', stiffness: 500, damping: 24 }}
              style={{
                ...clayBtn(false),
                padding: '11px 22px', fontSize: 13, color: accent,
              }}
            >
              Quick Scan ✨
            </motion.button>
          )}
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 24px 90px' }}>
        {/* ═══════════════ HOME ═══════════════ */}
        {currentPage === 'home' && (
          <div>
            {/* Hero with spring entrance, confetti shape scatter, animated avatar ring */}
            <section style={{ padding: '64px 0 48px', position: 'relative' }}>
              {/* confetti-like static shape scatter */}
              <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
                {heroScatter.map((s, i) => (
                  <FloatShape key={i} {...s} />
                ))}
              </div>
              <div className="clay-hero" style={{ display: 'flex', gap: 48, alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
                <motion.div
                  initial="hidden"
                  animate="show"
                  variants={popParent}
                  style={{ maxWidth: 640 }}
                >
                  {hero.location ? (
                    <motion.div variants={popItem}>
                      <span style={{ display: 'inline-block', marginBottom: 18, padding: '9px 20px', borderRadius: 999, background: t.card, boxShadow: CLAY_SHADOW_SMALL, fontSize: 13.5, fontWeight: 700, color: t.muted }}>
                        📍 {hero.location}
                      </span>
                    </motion.div>
                  ) : null}
                  <motion.h1
                    variants={popItem}
                    className="clay-display"
                    style={{ fontFamily: t.fonts?.heading, fontSize: 58, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.08, margin: '0 0 16px' }}
                  >
                    {name}
                  </motion.h1>
                  <motion.p variants={popItem} style={{ fontSize: 21, fontWeight: 800, color: accent, margin: '0 0 12px' }}>{role}</motion.p>
                  {hero.tagline ? (
                    <motion.p variants={popItem} style={{ fontSize: 16.5, lineHeight: 1.75, color: t.muted, margin: '0 0 30px' }}>{hero.tagline}</motion.p>
                  ) : null}
                  <motion.div variants={popItem} style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <motion.button
                      onClick={() => onChangePage && onChangePage('work')}
                      className="clay-btn"
                      style={clayBtn(true)}
                      whileHover={{ y: -4, scale: 1.03 }}
                      whileTap={{ y: 5, scale: 0.96, boxShadow: CLAY_PRESSED }}
                      transition={{ type: 'spring', stiffness: 480, damping: 20 }}
                    >
                      {hero.ctaLabel || 'View my work'} 🚀
                    </motion.button>
                    <motion.button
                      onClick={() => onChangePage && onChangePage('contact')}
                      className="clay-btn"
                      style={clayBtn(false)}
                      whileHover={{ y: -4, scale: 1.03 }}
                      whileTap={{ y: 5, scale: 0.96, boxShadow: CLAY_PRESSED }}
                      transition={{ type: 'spring', stiffness: 480, damping: 20 }}
                    >
                      {hero.secondaryLabel || "Let's talk"} ✨
                    </motion.button>
                  </motion.div>
                </motion.div>
                {hero.avatar ? <ClayAvatar /> : null}
              </div>

              {stats.length > 0 && (
                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  variants={popParent}
                  style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 54, position: 'relative', zIndex: 1 }}
                >
                  {stats.map((s, i) => (
                    <motion.div
                      key={i}
                      variants={popItem}
                      className="clay-stat"
                      style={{ ...clay, padding: '22px 32px', borderRadius: 26, minWidth: 140 }}
                    >
                      <div style={{ fontFamily: t.fonts?.heading, fontSize: 34, fontWeight: 800, color: accent }}>{s.value}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: t.muted, marginTop: 4 }}>{s.label}</div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </section>

            {/* Projects — stiff spring stagger */}
            {projects.length > 0 && (
              <section style={{ padding: '44px 0' }}>
                {sectionHead('🧩', projectsBlock.heading || 'Selected Work')}
                <div className="clay-cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 26 }}>
                  {projects.slice(0, 4).map((p, i) => <ProjectTile key={p.id || i} p={p} i={i} />)}
                </div>
              </section>
            )}

            {/* Skills — puffy pill clusters */}
            {skills.length > 0 && (
              <section style={{ padding: '44px 0' }}>
                {sectionHead('✨', skillsBlock.heading || 'Toolkit')}
                <div className="clay-cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24 }}>
                  {skills.map((cat, i) => (
                    <motion.div
                      key={i}
                      {...popSelf(i)}
                      whileHover={{ y: -6, scale: 1.015 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      style={{ ...clay, padding: 30 }}
                    >
                      <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span aria-hidden="true">{['🌟', '🎨', '⚙️', '🛠️', '🧠'][i % 5]}</span> {cat.label}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        {(cat.items || []).map((s, j) => puff(s, j))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {testimonials.length > 0 && (
              <section style={{ padding: '44px 0' }}>
                {sectionHead('💬', testimonialsBlock.heading || 'Testimonials')}
                <div className="clay-cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
                  {testimonials.map((tm, i) => (
                    <motion.blockquote
                      key={i}
                      {...popSelf(i)}
                      whileHover={{ y: -6, rotate: i % 2 ? 0.5 : -0.5 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      style={{ ...clay, padding: 30, margin: 0 }}
                    >
                      <p style={{ fontSize: 15.5, lineHeight: 1.75, margin: '0 0 16px' }}>“{tm.quote || tm.text}”</p>
                      <footer style={{ fontSize: 13.5, fontWeight: 800, color: accent }}>
                        {tm.author || tm.name}{tm.role ? <span style={{ color: t.muted, fontWeight: 700 }}> · {tm.role}</span> : null}
                      </footer>
                    </motion.blockquote>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ═══════════════ WORK ═══════════════ */}
        {currentPage === 'work' && (
          <div style={{ paddingTop: 24 }}>
            <motion.h1
              {...bounceTitle}
              className="clay-display"
              style={{ fontFamily: t.fonts?.heading, fontSize: 50, fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 10px' }}
            >
              {projectsBlock.heading || 'Work'} 🚀
            </motion.h1>
            {projectsBlock.subheading ? (
              <motion.p {...popSelf(1)} style={{ fontSize: 17, color: t.muted, margin: '0 0 40px' }}>{projectsBlock.subheading}</motion.p>
            ) : <div style={{ height: 28 }} />}
            {projects.length === 0 ? (
              <motion.div {...popSelf(2)} style={{ ...clay, padding: 56, textAlign: 'center' }}>
                <motion.div
                  animate={{ rotate: [0, -8, 8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                  style={{ fontSize: 44, marginBottom: 14, display: 'inline-block' }}
                >
                  🧱
                </motion.div>
                <p style={{ margin: 0, fontSize: 16, color: t.muted, fontWeight: 700 }}>Still sculpting this section — projects land here soon!</p>
              </motion.div>
            ) : (
              <div className="clay-cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 26 }}>
                {projects.map((p, i) => <ProjectTile key={p.id || i} p={p} i={i} />)}
              </div>
            )}
          </div>
        )}

        {/* ═══════════════ ABOUT ═══════════════ */}
        {currentPage === 'about' && (
          <div style={{ paddingTop: 24 }}>
            <motion.h1
              {...bounceTitle}
              className="clay-display"
              style={{ fontFamily: t.fonts?.heading, fontSize: 50, fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 36px' }}
            >
              {aboutBlock.heading || 'About me'} 🧩
            </motion.h1>
            <motion.div
              {...popSelf(1)}
              whileHover={{ y: -4, scale: 1.008 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              style={{ ...clay, padding: '42px 46px', background: withAlpha(accent, 0.12), position: 'relative', overflow: 'hidden' }}
            >
              <FloatShape size={90} radius={30} top={-30} right={-24} alpha={0.16} duration={8.5} />
              <FloatShape size={54} radius="50%" bottom={-20} left={-14} alpha={0.14} delay={1.2} duration={10} />
              {aboutBlock.highlight ? (
                <p style={{ fontFamily: t.fonts?.heading, fontSize: 28, fontWeight: 800, lineHeight: 1.35, margin: '0 0 22px', color: accent }}>
                  “{aboutBlock.highlight}”
                </p>
              ) : null}
              <p style={{ fontSize: 17, lineHeight: 1.85, margin: 0, maxWidth: 720 }}>
                {aboutBlock.body || 'Add your story in the editor to introduce yourself.'}
              </p>
            </motion.div>

            {timeline.length > 0 && (
              <section style={{ padding: '46px 0 0' }}>
                {sectionHead('🗓️', timelineBlock.heading || 'Journey')}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {timeline.map((item, i) => (
                    <motion.div
                      key={i}
                      {...popSelf(i)}
                      whileHover={{ x: 6 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                      style={{ ...clay, padding: 30, display: 'flex', gap: 22, alignItems: 'flex-start' }}
                    >
                      <span
                        style={{
                          flexShrink: 0, padding: '10px 20px', borderRadius: 999, background: t.card,
                          boxShadow: CLAY_SHADOW_SMALL, fontSize: 13.5, fontWeight: 800, color: accent,
                        }}
                      >
                        {item.year || '—'}
                      </span>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 6 }}>{item.title}</div>
                        {item.description ? <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: t.muted }}>{item.description}</p> : null}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {research.length > 0 && (
              <section style={{ padding: '46px 0 0' }}>
                {sectionHead('🔬', researchBlock.heading || 'Research')}
                <div className="clay-cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
                  {research.map((r, i) => (
                    <motion.a
                      key={i}
                      href={r.url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      {...popSelf(i)}
                      whileHover={{ y: -6, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 18 }}
                      style={{ ...clay, padding: 30, textDecoration: 'none', color: 'inherit', display: 'block' }}
                      className="clay-paper"
                    >
                      <div style={{ fontSize: 12, fontWeight: 800, color: accent, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
                        {r.type || 'Paper'} 📄
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 17, lineHeight: 1.5, marginBottom: 10 }}>{r.title}</div>
                      <div style={{ fontSize: 13.5, color: t.muted, fontWeight: 700 }}>{r.venue}</div>
                    </motion.a>
                  ))}
                </div>
              </section>
            )}

            {books.length > 0 && (
              <section style={{ padding: '46px 0 0' }}>
                {sectionHead('📚', booksBlock.heading || 'Books')}
                <div className="clay-cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
                  {books.map((b, i) => (
                    <motion.a
                      key={i}
                      href={b.url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      {...popSelf(i)}
                      whileHover={{ y: -6, scale: 1.02, rotate: i % 2 ? 0.6 : -0.6 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 18 }}
                      style={{ ...clay, padding: 30, textDecoration: 'none', color: 'inherit', display: 'block' }}
                    >
                      <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 8 }}>📕 {b.title}</div>
                      {b.subtitle ? <div style={{ fontSize: 14, color: t.muted, lineHeight: 1.6, marginBottom: 16 }}>{b.subtitle}</div> : null}
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {b.genre ? puff(b.genre, 0) : null}
                        {b.pages ? puff(b.pages, 1) : null}
                      </div>
                    </motion.a>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ═══════════════ CONTACT ═══════════════ */}
        {currentPage === 'contact' && (
          <div style={{ paddingTop: 24 }}>
            <motion.h1
              {...bounceTitle}
              className="clay-display"
              style={{ fontFamily: t.fonts?.heading, fontSize: 50, fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 36px' }}
            >
              {contactBlock.heading || "Let's connect"} ✨
            </motion.h1>
            <div className="clay-cols" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, alignItems: 'start' }}>
              <motion.div
                {...popSelf(1)}
                style={{ ...clay, padding: 38, position: 'relative', overflow: 'hidden' }}
              >
                <FloatShape size={70} radius={24} top={-24} right={-20} alpha={0.15} duration={9} />
                <FloatShape size={40} radius="50%" bottom={-14} left={20} alpha={0.18} delay={1.6} duration={7.5} />
                {contactBlock.body ? (
                  <p style={{ fontSize: 16, lineHeight: 1.75, color: t.muted, margin: '0 0 26px' }}>{contactBlock.body}</p>
                ) : null}
                {contactEmail ? (
                  <motion.a
                    href={`mailto:${contactEmail}`}
                    className="clay-btn"
                    style={{ ...clayBtn(true), marginBottom: 8 }}
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ y: 4, scale: 0.97, boxShadow: CLAY_PRESSED }}
                    transition={{ type: 'spring', stiffness: 480, damping: 20 }}
                  >
                    ✉ {contactEmail}
                  </motion.a>
                ) : null}
                {links.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: contactEmail ? 26 : 0 }}>
                    {links.map((l, i) => (
                      <motion.a
                        key={i}
                        href={l.url || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="clay-btn clay-link"
                        whileHover={{ x: 5, y: -2 }}
                        whileTap={{ x: 0, y: 3, scale: 0.98, boxShadow: CLAY_PRESSED }}
                        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                        style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '16px 24px', borderRadius: 22, background: t.card,
                          color: t.ink, textDecoration: 'none', fontSize: 15, fontWeight: 800,
                          boxShadow: CLAY_SHADOW_SMALL,
                        }}
                      >
                        <span>{l.label}</span>
                        <span style={{ color: accent }}>↗</span>
                      </motion.a>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: 14.5, color: t.muted, margin: 0 }}>Add links in the contact block to appear here.</p>
                )}
              </motion.div>

              <motion.div
                {...popSelf(2)}
                style={{ ...clay, padding: 38, position: 'relative', overflow: 'hidden' }}
              >
                <FloatShape size={56} radius={18} top={-18} left={-18} alpha={0.14} delay={0.8} duration={8} />
                <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 20 }}>💌 Send a message</div>
                {formSent ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 340, damping: 16 }}
                    style={{ textAlign: 'center', padding: '48px 12px' }}
                  >
                    <motion.div
                      animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.14, 1] }}
                      transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.2 }}
                      style={{ fontSize: 46, marginBottom: 14, display: 'inline-block' }}
                    >
                      🎉
                    </motion.div>
                    <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 8 }}>Message received!</div>
                    <p style={{ color: t.muted, fontSize: 14.5, margin: 0 }}>Thanks for reaching out — I will get back to you soon.</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <input
                      className="clay-input"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <input
                      className="clay-input"
                      type="email"
                      placeholder="Your email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                    <textarea
                      className="clay-input"
                      rows={5}
                      placeholder="Your message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      style={{ resize: 'vertical' }}
                    />
                    {formError ? (
                      <motion.div
                        animate={{ x: [0, -6, 6, -3, 0] }}
                        transition={{ duration: 0.4 }}
                        style={{ color: '#d64550', fontSize: 13.5, fontWeight: 800 }}
                      >
                        {formError}
                      </motion.div>
                    ) : null}
                    <motion.button
                      type="submit"
                      className="clay-btn"
                      style={{ ...clayBtn(true), justifyContent: 'center' }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      whileTap={{ y: 5, scale: 0.96, boxShadow: CLAY_PRESSED }}
                      transition={{ type: 'spring', stiffness: 480, damping: 20 }}
                    >
                      Send message 🚀
                    </motion.button>
                  </form>
                )}
              </motion.div>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer style={{ padding: '36px 24px 44px', textAlign: 'center' }}>
        <motion.div
          {...popSelf()}
          style={{
            display: 'inline-block', padding: '14px 30px', borderRadius: 999,
            background: t.card, boxShadow: CLAY_SHADOW_SMALL,
            fontSize: 13.5, fontWeight: 700, color: t.muted,
          }}
        >
          © 2026 {name}{!isPro && ' · Made with Careerfolio ✦'}
        </motion.div>
      </footer>
    </div>
  );
}
