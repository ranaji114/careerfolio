import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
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
function pickContrast(color, fallback = '#0c0b09') {
  const rgb = hexToRgb(color);
  if (!rgb) return fallback;
  const [r, g, b] = rgb;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#0c0b09' : '#f3ecdd';
}

// Roman numerals for the project index: I. II. III. …
function toRoman(n) {
  const map = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let out = '';
  let rest = n;
  for (const [v, s] of map) {
    while (rest >= v) { out += s; rest -= v; }
  }
  return out || 'I';
}

const NAV_PAGES = ['home', 'work', 'about', 'contact'];
const NAV_LABELS = { home: 'Home', work: 'Work', about: 'About', contact: 'Contact' };
const SERIF = "'Playfair Display', 'Didot', Georgia, 'Times New Roman', serif";
const EASE_LUX = [0.22, 1, 0.36, 1];

// Reveal variant factory — allows a per-item stagger delay.
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-70px' },
  transition: { duration: 0.85, delay, ease: EASE_LUX },
});

// ── Letter-by-letter headline reveal ─────────────────────────────────────────
function HeadlineLetters({ text, baseDelay = 0.15 }) {
  const letters = String(text).split('');
  return (
    <span className="lux-letters" aria-label={text} style={{ display: 'inline-block' }}>
      {letters.map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          aria-hidden="true"
          initial={{ opacity: 0, y: '0.4em', filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: baseDelay + i * 0.045, duration: 0.8, ease: EASE_LUX }}
          style={{ display: 'inline-block', whiteSpace: 'pre', willChange: 'transform, opacity, filter' }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function LuxuryLayout({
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
  const accent = t.accent || '#c9a558';
  const onAccent = pickContrast(accent, '#0c0b09');
  const hairline = `1px solid ${withAlpha(accent, 0.25)}`;
  const hairlineSoft = `1px solid ${withAlpha(accent, 0.14)}`;
  const contactEmail = contactBlock.email || hero.email || '';

  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formSent, setFormSent] = useState(false);
  const [formError, setFormError] = useState('');

  // ── Parallax: the hero recedes and softens as the page scrolls away ────────
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroFade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.955]);
  const ornamentY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const ornamentFade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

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

  const overline = {
    fontSize: 11, letterSpacing: '0.32em', textTransform: 'uppercase',
    color: accent, fontWeight: 500, fontFamily: t.fonts?.body,
  };
  const overlineBlock = (txt) => (
    <div style={{ marginBottom: 22 }}>{txt}</div>
  );

  // ── Fine gold divider: draws itself open, scaleX on inView ─────────────────
  const GoldRule = ({ soft = false, delay = 0, margin = '0 auto', width = '100%' }) => (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 1.2, delay, ease: EASE_LUX }}
      style={{
        height: 1, width, margin,
        transformOrigin: 'center',
        background: soft
          ? `linear-gradient(90deg, transparent, ${withAlpha(accent, 0.35)} 30%, ${withAlpha(accent, 0.35)} 70%, transparent)`
          : `linear-gradient(90deg, transparent, ${withAlpha(accent, 0.15)} 12%, ${accent} 50%, ${withAlpha(accent, 0.15)} 88%, transparent)`,
      }}
    />
  );

  // Ornamental flourish — a thin vertical drop with a diamond, drifting on parallax
  const OrnamentDrop = () => (
    <motion.div
      aria-hidden="true"
      style={{ y: ornamentY, opacity: ornamentFade }}
      className="lux-ornament"
    >
      <div style={{ width: 1, height: 54, background: `linear-gradient(180deg, transparent, ${withAlpha(accent, 0.55)})`, margin: '0 auto' }} />
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
        style={{
          display: 'inline-block', width: 7, height: 7, margin: '10px auto 0',
          border: `1px solid ${withAlpha(accent, 0.7)}`, transform: 'rotate(45deg)',
        }}
      />
    </motion.div>
  );

  // ── Project row: hover reveals an image-free gallery with an elegant zoom ──
  const ProjectRow = ({ p, i }) => (
    <motion.a
      href={p.demo || p.github || '#'}
      target={p.demo || p.github ? '_blank' : undefined}
      rel="noreferrer"
      {...rise(i * 0.07)}
      className="lux-row"
      style={{
        display: 'block', textDecoration: 'none', color: 'inherit',
        borderBottom: hairline,
        padding: '38px 8px',
        transition: 'background 0.5s ease, padding-left 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 28 }}>
        <span
          className="lux-numeral"
          style={{
            fontFamily: SERIF, fontSize: 26, color: accent, fontStyle: 'italic',
            flexShrink: 0, width: 64,
          }}
        >
          {toRoman(i + 1)}.
        </span>
        <h3
          className="lux-rowtitle"
          style={{
            fontFamily: SERIF, fontSize: 'clamp(24px, 3.4vw, 34px)', fontWeight: 500,
            margin: 0, flex: 1, letterSpacing: '0.01em', transition: 'color 0.4s ease, letter-spacing 0.5s ease',
          }}
        >
          {p.title || 'Untitled'}
        </h3>
        {p.status ? (
          <span style={{ ...overline, fontSize: 10, flexShrink: 0 }}>{p.status}</span>
        ) : null}
        {p.tag ? (
          <span className="lux-tag" style={{ ...overline, fontSize: 10, flexShrink: 0, textAlign: 'right' }}>
            {p.tag}
          </span>
        ) : null}
      </div>
      <div
        className="lux-desc"
        style={{ overflow: 'hidden', maxHeight: 0, opacity: 0, transition: 'max-height 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease, margin 0.6s ease' }}
      >
        <div style={{ display: 'flex', gap: 28, paddingLeft: 92, paddingTop: 20 }}>
          {/* Image-free gallery plate: a gradient canvas bearing the roman numeral,
              zooming gracefully when the row is hovered */}
          <div
            className="lux-plate"
            aria-hidden="true"
            style={{
              flexShrink: 0, width: 118, height: 118, borderRadius: 2,
              border: hairline,
              background: `linear-gradient(155deg, ${withAlpha(accent, 0.2)} 0%, ${withAlpha(accent, 0.05)} 55%, transparent 100%)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              position: 'relative', overflow: 'hidden',
            }}
          >
            <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: withAlpha(accent, 0.8) }}>
              {toRoman(i + 1)}
            </span>
            <span
              className="lux-plate-sheen"
              style={{
                position: 'absolute', inset: 0,
                background: `linear-gradient(115deg, transparent 30%, ${withAlpha(accent, 0.18)} 50%, transparent 70%)`,
                backgroundSize: '250% 100%',
                backgroundPosition: '130% 0',
              }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
            {p.description ? (
              <p style={{ margin: 0, fontFamily: SERIF, fontSize: 17, lineHeight: 1.75, color: t.muted, maxWidth: 620 }}>
                {p.description}
              </p>
            ) : null}
            {Array.isArray(p.highlights) && p.highlights.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {p.highlights.map((h, j) => (
                  <li key={j} style={{ fontSize: 13.5, lineHeight: 1.65, color: t.muted, letterSpacing: '0.02em' }}>{h}</li>
                ))}
              </ul>
            ) : null}
            {Array.isArray(p.tech) && p.tech.length > 0 ? (
              <div style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: accent }}>
                {p.tech.join('  ·  ')}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </motion.a>
  );

  const shimmerGradient = `linear-gradient(105deg, ${withAlpha(accent, 0.55)} 0%, ${accent} 30%, ${accent} 42%, ${withAlpha('#ffffff', 0.92)} 50%, ${accent} 58%, ${accent} 70%, ${withAlpha(accent, 0.55)} 100%)`;

  return (
    <div className="lux-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .lux-root { -webkit-font-smoothing: antialiased; }
        .lux-root ::selection { background: ${withAlpha(accent, 0.25)}; }
        .lux-row { position: relative; }
        .lux-row:hover { background: ${withAlpha(accent, 0.045)}; padding-left: 22px; }
        .lux-row:hover .lux-rowtitle { color: ${accent}; letter-spacing: 0.03em; }
        .lux-row:hover .lux-desc { max-height: 420px; opacity: 1; }
        .lux-row .lux-plate { transform: scale(0.93) rotate(-1deg); opacity: 0.55; transition: transform 0.65s cubic-bezier(0.22,1,0.36,1), opacity 0.45s ease; }
        .lux-row:hover .lux-plate { transform: scale(1.06) rotate(0deg); opacity: 1; }
        .lux-row:hover .lux-plate-sheen { animation: lux-sheen 1.6s ease-out forwards; }
        @keyframes lux-sheen { 0% { background-position: 130% 0; } 100% { background-position: -30% 0; } }
        .lux-letters { will-change: transform; }
        .lux-shimmer {
          background-image: ${shimmerGradient};
          background-size: 240% 100%;
          background-position: 130% 0;
          animation: lux-shimmer 6.5s cubic-bezier(0.65, 0, 0.35, 1) 1.4s infinite;
        }
        @keyframes lux-shimmer {
          0%   { background-position: 130% 0; }
          100% { background-position: -30% 0; }
        }
        .lux-ornament { display: flex; flex-direction: column; align-items: center; margin-top: 8px; }
        .lux-navlink {
          background: none; border: none; cursor: pointer; padding: 8px 2px;
          font-size: 11px; letter-spacing: 0.28em; text-transform: uppercase;
          color: inherit; font-family: inherit; transition: color 0.3s ease;
          position: relative;
        }
        .lux-navlink::after {
          content: ''; position: absolute; left: 0; right: 0; bottom: -2px;
          height: 1px; background: ${accent}; transform: scaleX(0);
          transition: transform 0.4s cubic-bezier(0.22,1,0.36,1); transform-origin: left;
        }
        .lux-navlink:hover::after, .lux-navlink.lux-active::after { transform: scaleX(1); }
        .lux-input {
          width: 100%; padding: 14px 2px; font-size: 15px; background: transparent;
          border: none; border-bottom: ${hairline}; color: ${t.ink}; outline: none;
          font-family: inherit; box-sizing: border-box; border-radius: 0;
          transition: border-color 0.3s ease;
        }
        .lux-input:focus { border-bottom-color: ${accent}; }
        .lux-input::placeholder { color: ${t.muted}; letter-spacing: 0.08em; }
        .lux-statcell { transition: background 0.45s ease; }
        .lux-statcell:hover { background: ${withAlpha(accent, 0.05)}; }
        @media (prefers-reduced-motion: reduce) {
          .lux-shimmer { animation: none; }
        }
        @media (max-width: 768px) {
          .lux-huge { font-size: 46px !important; }
          .lux-cols { grid-template-columns: 1fr !important; }
          .lux-tag { display: none !important; }
          .lux-numeral { width: 42px !important; font-size: 20px !important; }
          .lux-desc > div { padding-left: 56px !important; }
          .lux-plate { width: 64px !important; height: 64px !important; }
          .lux-plate span { font-size: 24px !important; }
        }
      `}</style>

      {/* ── Hairline nav ───────────────────────────────────────────────────── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: withAlpha(t.bg, 0.92), backdropFilter: 'blur(10px)', borderBottom: hairlineSoft }}>
        <div style={{ maxWidth: 1060, margin: '0 auto', padding: '22px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
          <button
            onClick={() => onChangePage && onChangePage('home')}
            style={{
              fontFamily: SERIF, fontSize: 19, letterSpacing: '0.08em', background: 'none',
              border: 'none', color: t.ink, cursor: 'pointer', padding: 0,
            }}
          >
            {name}
          </button>
          <nav style={{ display: 'flex', alignItems: 'center', gap: 30, flexWrap: 'wrap' }}>
            {NAV_PAGES.map((p) => (
              <button
                key={p}
                className={`lux-navlink${p === currentPage ? ' lux-active' : ''}`}
                onClick={() => onChangePage && onChangePage(p)}
                style={{ color: p === currentPage ? accent : t.muted }}
              >
                {NAV_LABELS[p]}
              </button>
            ))}
            {typeof onOpenRecruiterHUD === 'function' && (
              <button
                onClick={onOpenRecruiterHUD}
                className="lux-navlink"
                style={{ color: accent, borderLeft: hairline, paddingLeft: 30, marginLeft: 4 }}
              >
                Quick Scan
              </button>
            )}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 1060, margin: '0 auto', padding: '0 24px 120px' }}>
        {/* ═══════════════ HOME ═══════════════ */}
        {currentPage === 'home' && (
          <div>
            {/* Hero — parallax recede, gold shimmer serif, letter-by-letter reveal */}
            <section ref={heroRef} style={{ padding: '120px 0 60px', textAlign: 'center', position: 'relative' }}>
              <motion.div style={{ y: heroY, opacity: heroFade, scale: heroScale, willChange: 'transform, opacity' }}>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.1, delay: 0.05 }}
                >
                  <div style={{ width: 64, height: 1, background: `linear-gradient(90deg, transparent, ${withAlpha(accent, 0.6)}, transparent)`, margin: '0 auto 34px' }} />
                  {hero.location ? (
                    <div style={{ ...overline, marginBottom: 26 }}>{hero.location}</div>
                  ) : null}
                  <h1
                    className="lux-huge lux-shimmer"
                    style={{
                      fontFamily: SERIF,
                      fontSize: 'clamp(46px, 7vw, 84px)',
                      fontWeight: 500,
                      letterSpacing: '0.02em',
                      lineHeight: 1.1,
                      margin: '0 0 24px',
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      color: 'transparent',
                    }}
                  >
                    <HeadlineLetters text={name} />
                  </h1>
                  <OrnamentDrop />
                  <p style={{ fontFamily: SERIF, fontSize: 20, fontStyle: 'italic', color: t.muted, margin: '18px 0 14px' }}>
                    {role}
                  </p>
                  {hero.tagline ? (
                    <motion.p
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5, duration: 0.9, ease: EASE_LUX }}
                      style={{ fontSize: 14.5, letterSpacing: '0.06em', lineHeight: 1.9, color: t.muted, maxWidth: 520, margin: '0 auto 46px' }}
                    >
                      {hero.tagline}
                    </motion.p>
                  ) : null}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7, duration: 0.9 }}
                    style={{ display: 'flex', justifyContent: 'center', gap: 40, flexWrap: 'wrap' }}
                  >
                    <button onClick={() => onChangePage && onChangePage('work')} className="lux-navlink" style={{ color: accent, fontSize: 12 }}>
                      {hero.ctaLabel || 'View my work'} →
                    </button>
                    <button onClick={() => onChangePage && onChangePage('contact')} className="lux-navlink" style={{ color: t.muted, fontSize: 12 }}>
                      {hero.secondaryLabel || "Let's talk"} →
                    </button>
                  </motion.div>
                  {hero.avatar ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.6, duration: 1, ease: EASE_LUX }}
                      style={{ marginTop: 64, display: 'flex', justifyContent: 'center' }}
                    >
                      <div style={{ position: 'relative', padding: 6, border: hairline }}>
                        <img
                          src={hero.avatar}
                          alt={name}
                          style={{ width: 150, height: 150, objectFit: 'cover', display: 'block', filter: 'grayscale(35%) contrast(1.05)' }}
                        />
                        <motion.span
                          aria-hidden="true"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
                          style={{
                            position: 'absolute', inset: -10, pointerEvents: 'none',
                            border: `1px dashed ${withAlpha(accent, 0.4)}`, borderRadius: '50%',
                          }}
                        />
                      </div>
                    </motion.div>
                  ) : null}
                </motion.div>
              </motion.div>

              {stats.length > 0 && (
                <motion.div
                  {...rise(0.15)}
                  style={{ display: 'flex', justifyContent: 'center', gap: 0, marginTop: 90, borderTop: hairlineSoft, borderBottom: hairlineSoft }}
                >
                  {stats.map((s, i) => (
                    <div
                      key={i}
                      className="lux-statcell"
                      style={{
                        flex: 1, padding: '34px 20px',
                        borderLeft: i > 0 ? hairlineSoft : 'none',
                      }}
                    >
                      <div style={{ fontFamily: SERIF, fontSize: 40, color: accent, fontWeight: 500 }}>{s.value}</div>
                      <div style={{ ...overline, fontSize: 10, marginTop: 8 }}>{s.label}</div>
                    </div>
                  ))}
                </motion.div>
              )}
            </section>

            {/* Featured projects — index rows with hover galleries */}
            {projects.length > 0 && (
              <section style={{ padding: '90px 0 40px' }}>
                {overlineBlock(projectsBlock.heading || 'Selected Work')}
                <GoldRule soft margin="0 0 10px" />
                <div>
                  {projects.slice(0, 5).map((p, i) => <ProjectRow key={p.id || i} p={p} i={i} />)}
                </div>
              </section>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <section style={{ padding: '80px 0 40px' }}>
                {overlineBlock(skillsBlock.heading || 'Toolkit')}
                <GoldRule soft margin="0 0 10px" />
                <div className="lux-cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 0, borderBottom: hairlineSoft }}>
                  {skills.map((cat, i) => (
                    <motion.div key={i} {...rise(i * 0.08)} style={{ padding: '30px 26px 30px 0', borderBottom: hairlineSoft }}>
                      <div style={{ ...overline, fontSize: 10, marginBottom: 18 }}>{cat.label}</div>
                      <div style={{ fontFamily: SERIF, fontSize: 16.5, lineHeight: 2.1, color: t.muted }}>
                        {(cat.items || []).join('  ·  ')}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {testimonials.length > 0 && (
              <section style={{ padding: '80px 0 40px' }}>
                {overlineBlock(testimonialsBlock.heading || 'Testimonials')}
                <GoldRule soft margin="0 0 10px" />
                <div className="lux-cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 48 }}>
                  {testimonials.map((tm, i) => (
                    <motion.blockquote key={i} {...rise(i * 0.08)} style={{ margin: 0 }}>
                      <motion.div
                        initial={{ scale: 0.6, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, ease: EASE_LUX }}
                        style={{ fontFamily: SERIF, fontSize: 34, color: accent, lineHeight: 1, marginBottom: 12 }}
                      >
                        “
                      </motion.div>
                      <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 17, lineHeight: 1.8, margin: '0 0 18px' }}>
                        {tm.quote || tm.text}
                      </p>
                      <footer style={{ ...overline, fontSize: 10 }}>
                        {tm.author || tm.name}{tm.role ? ` — ${tm.role}` : ''}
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
          <div style={{ paddingTop: 90 }}>
            {overlineBlock(projectsBlock.heading || 'The Work')}
            <GoldRule soft margin="0 0 26px" />
            {projectsBlock.subheading ? (
              <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 18, color: t.muted, margin: '0 0 60px' }}>
                {projectsBlock.subheading}
              </p>
            ) : <div style={{ height: 40 }} />}
            {projects.length === 0 ? (
              <div style={{ borderTop: hairline, borderBottom: hairline, padding: '90px 0', textAlign: 'center' }}>
                <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 19, color: t.muted, margin: 0 }}>
                  The collection is being curated — return shortly.
                </p>
              </div>
            ) : (
              <div>
                {projects.map((p, i) => <ProjectRow key={p.id || i} p={p} i={i} />)}
              </div>
            )}
          </div>
        )}

        {/* ═══════════════ ABOUT ═══════════════ */}
        {currentPage === 'about' && (
          <div style={{ paddingTop: 90 }}>
            {overlineBlock(aboutBlock.heading || 'About')}
            <GoldRule soft margin="0 0 26px" />
            <motion.div {...rise()} style={{ borderTop: hairline, borderBottom: hairline, padding: '70px 0', marginBottom: 90, position: 'relative' }}>
              {aboutBlock.highlight ? (
                <p style={{ fontFamily: SERIF, fontSize: 'clamp(26px, 3.6vw, 38px)', fontStyle: 'italic', lineHeight: 1.45, margin: '0 0 36px', color: accent, maxWidth: 820 }}>
                  “{aboutBlock.highlight}”
                </p>
              ) : null}
              <p style={{ fontSize: 16.5, lineHeight: 2.1, letterSpacing: '0.03em', margin: 0, maxWidth: 700, color: t.muted }}>
                {aboutBlock.body || 'Add your story in the editor to introduce yourself.'}
              </p>
            </motion.div>

            {timeline.length > 0 && (
              <section style={{ marginBottom: 90 }}>
                {overlineBlock(timelineBlock.heading || 'Journey')}
                <GoldRule soft margin="0 0 34px" />
                <div style={{ borderLeft: hairline, paddingLeft: 44, display: 'flex', flexDirection: 'column', gap: 44 }}>
                  {timeline.map((item, i) => (
                    <motion.div
                      key={i}
                      {...rise(i * 0.08)}
                      style={{ position: 'relative' }}
                    >
                      <motion.span
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.25 + i * 0.08, type: 'spring', stiffness: 300, damping: 16 }}
                        style={{
                          position: 'absolute', left: -49, top: 12, width: 9, height: 9,
                          borderRadius: '50%', background: accent,
                          transform: 'rotate(45deg)',
                          boxShadow: `0 0 0 4px ${withAlpha(accent, 0.12)}`,
                        }}
                      />
                      <div style={{ ...overline, fontSize: 10, marginBottom: 10 }}>{item.year || '—'}</div>
                      <div style={{ fontFamily: SERIF, fontSize: 22, marginBottom: 8 }}>{item.title}</div>
                      {item.description ? (
                        <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.85, color: t.muted, maxWidth: 620, letterSpacing: '0.03em' }}>
                          {item.description}
                        </p>
                      ) : null}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {research.length > 0 && (
              <section style={{ marginBottom: 90 }}>
                {overlineBlock(researchBlock.heading || 'Research')}
                <GoldRule soft margin="0 0 10px" />
                <div>
                  {research.map((r, i) => (
                    <motion.a
                      key={i}
                      href={r.url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      {...rise(i * 0.06)}
                      className="lux-row"
                      style={{
                        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
                        gap: 24, textDecoration: 'none', color: 'inherit',
                        borderBottom: hairlineSoft, padding: '22px 4px',
                      }}
                    >
                      <span style={{ fontFamily: SERIF, fontSize: 17.5 }}>{r.title}</span>
                      <span style={{ ...overline, fontSize: 9.5, textAlign: 'right', flexShrink: 0 }}>
                        {r.type || 'Paper'}{r.venue ? ` · ${r.venue}` : ''}
                      </span>
                    </motion.a>
                  ))}
                </div>
              </section>
            )}

            {books.length > 0 && (
              <section>
                {overlineBlock(booksBlock.heading || 'Books')}
                <GoldRule soft margin="0 0 10px" />
                <div>
                  {books.map((b, i) => (
                    <motion.a
                      key={i}
                      href={b.url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      {...rise(i * 0.06)}
                      className="lux-row"
                      style={{
                        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
                        gap: 24, textDecoration: 'none', color: 'inherit',
                        borderBottom: hairlineSoft, padding: '26px 4px',
                      }}
                    >
                      <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span style={{ fontFamily: SERIF, fontSize: 19 }}>{b.title}</span>
                        {b.subtitle ? (
                          <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 13.5, color: t.muted }}>{b.subtitle}</span>
                        ) : null}
                      </span>
                      <span style={{ ...overline, fontSize: 9.5, textAlign: 'right', flexShrink: 0 }}>
                        {b.genre || ''}{b.pages ? ` · ${b.pages}` : ''}
                      </span>
                    </motion.a>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ═══════════════ CONTACT ═══════════════ */}
        {currentPage === 'contact' && (
          <div style={{ paddingTop: 90 }}>
            {overlineBlock(contactBlock.heading || "Let's connect")}
            <GoldRule soft margin="0 0 46px" />
            <div className="lux-cols" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 90, alignItems: 'start' }}>
              <motion.div {...rise()}>
                {contactBlock.body ? (
                  <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 18, lineHeight: 1.9, color: t.muted, margin: '0 0 44px' }}>
                    {contactBlock.body}
                  </p>
                ) : null}
                {contactEmail ? (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="lux-row"
                    style={{
                      display: 'inline-block', textDecoration: 'none', color: accent,
                      borderBottom: `1px solid ${withAlpha(accent, 0.5)}`, paddingBottom: 4,
                      fontFamily: SERIF, fontSize: 19, letterSpacing: '0.03em',
                    }}
                  >
                    {contactEmail}
                  </a>
                ) : null}
                {links.length > 0 ? (
                  <div style={{ marginTop: 54 }}>
                    <GoldRule soft margin="0 0 4px" />
                    {links.map((l, i) => (
                      <a
                        key={i}
                        href={l.url || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="lux-row"
                        style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                          textDecoration: 'none', color: 'inherit', borderBottom: hairlineSoft,
                          padding: '20px 4px',
                        }}
                      >
                        <span style={{ fontFamily: SERIF, fontSize: 17 }}>{l.label}</span>
                        <span style={{ ...overline, fontSize: 9.5 }}>Visit ↗</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: 13.5, color: t.muted, letterSpacing: '0.05em' }}>
                    Add links in the contact block to appear here.
                  </p>
                )}
              </motion.div>

              {/* Enquiry form */}
              <motion.div {...rise(0.12)}>
                <div style={{ ...overline, fontSize: 10, marginBottom: 34 }}>Send a note</div>
                {formSent ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.7, ease: EASE_LUX }}
                    style={{ borderTop: hairline, borderBottom: hairline, padding: '70px 0', textAlign: 'center' }}
                  >
                    <motion.div
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.15, type: 'spring', stiffness: 220, damping: 14 }}
                      style={{ fontFamily: SERIF, fontSize: 40, color: accent, marginBottom: 18, display: 'inline-block' }}
                    >
                      ✦
                    </motion.div>
                    <div style={{ fontFamily: SERIF, fontSize: 21, marginBottom: 10 }}>Your note has been received.</div>
                    <p style={{ fontSize: 13.5, color: t.muted, letterSpacing: '0.05em', margin: 0 }}>
                      Expect a reply at your earliest convenience.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
                    <div>
                      <label style={{ ...overline, fontSize: 9.5, display: 'block', marginBottom: 8 }}>Name</label>
                      <input
                        className="lux-input"
                        placeholder="Your name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ ...overline, fontSize: 9.5, display: 'block', marginBottom: 8 }}>Email</label>
                      <input
                        className="lux-input"
                        type="email"
                        placeholder="Your email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ ...overline, fontSize: 9.5, display: 'block', marginBottom: 8 }}>Message</label>
                      <textarea
                        className="lux-input"
                        rows={4}
                        placeholder="Your message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        style={{ resize: 'vertical' }}
                      />
                    </div>
                    {formError ? (
                      <div style={{ color: withAlpha(accent, 0.9), fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                        {formError}
                      </div>
                    ) : null}
                    <motion.button
                      type="submit"
                      className="lux-navlink"
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 1, scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                      style={{
                        color: onAccent, background: accent, border: 'none',
                        padding: '16px 42px', fontSize: 11.5, alignSelf: 'flex-start',
                        boxShadow: `0 10px 30px ${withAlpha(accent, 0.3)}`,
                      }}
                    >
                      Send message ✦
                    </motion.button>
                  </form>
                )}
              </motion.div>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer — small caps ─────────────────────────────────────────────── */}
      <footer style={{ borderTop: hairlineSoft, padding: '40px 24px', textAlign: 'center' }}>
        <GoldRule soft margin="0 auto 34px" width="220px" />
        <div style={{ ...overline, fontSize: 9.5 }}>
          © 2026 {name}{!isPro && ' · Made with Careerfolio ✦'}
        </div>
      </footer>
    </div>
  );
}
