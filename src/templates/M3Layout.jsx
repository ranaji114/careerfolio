import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

// ── color helpers (defensive — tokens may be hex or any css color) ──────────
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
  return lum > 0.6 ? '#1b1b1f' : '#ffffff';
}

const NAV_PAGES = ['home', 'work', 'about', 'contact'];
const NAV_LABELS = { home: 'Home', work: 'Work', about: 'About', contact: 'Contact' };

const EASE_M3 = [0.2, 0, 0, 1];

// Staggered list reveal: parent fires children in sequence
const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};
const staggerItem = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring', stiffness: 300, damping: 26 },
  },
};
const fadeUp = (i = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5, delay: i * 0.06, ease: EASE_M3 },
});

// ── Ripple surface: spawns expanding ink ripples on pointer-down ────────────
function RippleSurface({ element = 'button', className = '', style, children, onClick, ...rest }) {
  const [ripples, setRipples] = useState([]);
  const nextId = useRef(0);

  const spawn = (e) => {
    const el = e.currentTarget;
    if (!el || typeof el.getBoundingClientRect !== 'function') return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const id = nextId.current++;
    setRipples((rs) => [
      ...rs,
      { id, left: e.clientX - rect.left - size / 2, top: e.clientY - rect.top - size / 2, size },
    ]);
  };

  const El = element;
  return (
    <El
      className={className}
      style={{ position: 'relative', overflow: 'hidden', ...style }}
      onPointerDown={spawn}
      onClick={onClick}
      {...rest}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="m3-ripple"
          aria-hidden="true"
          style={{ left: r.left, top: r.top, width: r.size, height: r.size }}
          onAnimationEnd={() => setRipples((rs) => rs.filter((x) => x.id !== r.id))}
        />
      ))}
    </El>
  );
}

export default function M3Layout({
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
  const accent = t.accent || '#006c4c';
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

  const surface = { background: t.card, borderRadius: 28, border: `1px solid ${t.border}` };
  const overlineStyle = {
    fontSize: 13, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase',
    color: accent,
  };
  const displayStyle = {
    fontFamily: t.fonts?.heading, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.04,
  };
  const sectionTitle = (txt) => (
    <motion.div {...fadeUp(0)} style={{ marginBottom: 28 }}>
      <div style={overlineStyle}>{txt}</div>
    </motion.div>
  );
  const pillBtn = (filled) => ({
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: '14px 30px', borderRadius: 999,
    background: filled ? accent : withAlpha(accent, 0.12),
    color: filled ? onAccent : accent,
    fontFamily: t.fonts?.body, fontSize: 15, fontWeight: 700,
    border: 'none', cursor: 'pointer', textDecoration: 'none',
    transition: 'filter 0.2s ease, transform 0.15s ease, box-shadow 0.25s ease',
  });
  const chip = (label, i) => (
    <motion.span
      key={i}
      variants={staggerItem}
      className="m3-chip"
      style={{
        display: 'inline-block', padding: '8px 16px', borderRadius: 999,
        background: withAlpha(accent, 0.1), color: accent,
        fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
      }}
    >
      {label}
    </motion.span>
  );

  // M3 'cookie' decorative shape — an organic tonal blob morphing slowly
  const Cookie = ({ size = 180, top, left, right, bottom, alpha = 0.07, delay = 0, rotate = 0 }) => (
    <span
      aria-hidden="true"
      className="m3-cookie"
      style={{
        width: size, height: size, top, left, right, bottom,
        background: `linear-gradient(140deg, ${withAlpha(accent, alpha)}, ${withAlpha(accent, alpha * 0.4)})`,
        animationDelay: `${delay}s`,
        transform: `rotate(${rotate}deg)`,
      }}
    />
  );

  const ProjectCard = ({ p, featured, index = 0 }) => (
    <motion.article
      variants={staggerItem}
      whileHover={{ y: -4, boxShadow: `0 14px 44px ${withAlpha(accent, 0.16)}` }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      style={{
        ...surface,
        padding: featured ? 36 : 32,
        display: 'flex', flexDirection: 'column', gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <h3 style={{ ...displayStyle, fontSize: featured ? 30 : 26, margin: 0 }}>{p.title || 'Untitled'}</h3>
        {p.status ? (
          <span
            style={{
              padding: '6px 16px', borderRadius: 999, fontSize: 11, fontWeight: 700,
              letterSpacing: '0.12em', textTransform: 'uppercase',
              background: withAlpha(accent, 0.14), color: accent,
            }}
          >
            {p.status}
          </span>
        ) : null}
      </div>
      {p.tag ? <div style={{ ...overlineStyle, fontSize: 11 }}>{p.tag}</div> : null}
      {p.description ? (
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: t.muted }}>{p.description}</p>
      ) : null}
      {Array.isArray(p.highlights) && p.highlights.length > 0 ? (
        <motion.ul
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-40px' }}
          style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}
        >
          {p.highlights.map((h, i) => (
            <motion.li
              key={i}
              variants={staggerItem}
              style={{ fontSize: 14.5, lineHeight: 1.55, color: t.muted, listStyle: 'disc' }}
            >
              {h}
            </motion.li>
          ))}
        </motion.ul>
      ) : null}
      {Array.isArray(p.tech) && p.tech.length > 0 ? (
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-40px' }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
        >
          {p.tech.map((c, i) => chip(c, i))}
        </motion.div>
      ) : null}
      {(p.github || p.demo) && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
          {p.demo ? (
            <RippleSurface
              element="a"
              href={p.demo}
              target="_blank"
              rel="noreferrer"
              className="m3-btn"
              style={pillBtn(true)}
            >
              Open demo ↗
            </RippleSurface>
          ) : null}
          {p.github ? (
            <RippleSurface
              element="a"
              href={p.github}
              target="_blank"
              rel="noreferrer"
              className="m3-btn"
              style={pillBtn(false)}
            >
              GitHub ↗
            </RippleSurface>
          ) : null}
        </div>
      )}
    </motion.article>
  );

  return (
    <div className="m3-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .m3-root { -webkit-font-smoothing: antialiased; overflow-x: hidden; }
        /* ── ripple ink ── */
        .m3-ripple {
          position: absolute; border-radius: 50%; pointer-events: none;
          background: currentColor; opacity: 0.22;
          transform: scale(0);
          animation: m3-ripple 0.65s cubic-bezier(0.2, 0, 0, 1) forwards;
        }
        @keyframes m3-ripple {
          to { transform: scale(1); opacity: 0; }
        }
        .m3-chip { transition: transform 0.2s ease; }
        .m3-chip:hover { transform: translateY(-2px); }
        .m3-btn { transition: filter 0.2s ease, transform 0.15s ease; }
        .m3-btn:hover { filter: brightness(1.06); }
        .m3-btn:active { transform: scale(0.97); }
        /* ── M3 'cookie' tonal decorations: organic border-radius morphs ── */
        .m3-cookie {
          position: absolute; pointer-events: none; z-index: 0;
          border-radius: 62% 38% 46% 54% / 54% 48% 52% 46%;
          animation: m3-cookie 18s ease-in-out infinite alternate;
          will-change: border-radius, transform;
        }
        @keyframes m3-cookie {
          0%   { border-radius: 62% 38% 46% 54% / 54% 48% 52% 46%; transform: rotate(0deg) scale(1); }
          33%  { border-radius: 38% 62% 58% 42% / 44% 62% 38% 56%; transform: rotate(24deg) scale(1.06); }
          66%  { border-radius: 52% 48% 36% 64% / 62% 40% 60% 38%; transform: rotate(-14deg) scale(0.96); }
          100% { border-radius: 62% 38% 46% 54% / 54% 48% 52% 46%; transform: rotate(8deg) scale(1.02); }
        }
        .m3-navbtn {
          position: relative; border: none; background: transparent; cursor: pointer;
          font-size: 14px; font-weight: 600; padding: 12px 24px; border-radius: 999px;
          color: inherit; transition: color 0.25s ease;
          font-family: inherit;
        }
        /* ── smooth tonal washes between sections ── */
        .m3-tonal {
          border-radius: 36px; padding: 44px 40px;
          transition: background-color 0.6s ease;
        }
        .m3-tonal-a { background-color: ${withAlpha(accent, 0.04)}; animation: m3-tonal-a 14s ease-in-out infinite alternate; }
        .m3-tonal-b { background-color: ${withAlpha(accent, 0.08)}; animation: m3-tonal-b 17s ease-in-out infinite alternate; }
        @keyframes m3-tonal-a { to { background-color: ${withAlpha(accent, 0.09)}; } }
        @keyframes m3-tonal-b { to { background-color: ${withAlpha(accent, 0.035)}; } }
        .m3-input {
          width: 100%; padding: 16px 22px; border-radius: 20px; font-size: 15px;
          border: 1px solid ${t.border}; background: ${t.bg}; color: ${t.ink};
          outline: none; font-family: inherit; box-sizing: border-box;
          transition: box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .m3-input:focus { border-color: ${accent}; box-shadow: 0 0 0 3px ${withAlpha(accent, 0.2)}; }
        .m3-paper { transition: transform 0.3s ease, box-shadow 0.3s ease; }
        .m3-paper:hover { transform: translateY(-4px); box-shadow: 0 12px 36px ${withAlpha(accent, 0.14)}; }
        @media (prefers-reduced-motion: reduce) {
          .m3-cookie, .m3-tonal-a, .m3-tonal-b { animation: none; }
        }
        @media (max-width: 768px) {
          .m3-display { font-size: 42px !important; }
          .m3-hero-grid { grid-template-columns: 1fr !important; }
          .m3-grid { grid-template-columns: 1fr !important; }
          .m3-navwrap { gap: 0 !important; padding: 8px 12px !important; }
          .m3-navbtn { padding: 10px 14px !important; font-size: 13px !important; }
          .m3-tonal { padding: 28px 22px; border-radius: 28px; }
        }
      `}</style>

      {/* ── Pill navigation bar with spring active indicator ───────────────── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, padding: '18px 20px 10px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <motion.button
            onClick={() => onChangePage && onChangePage('home')}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 480, damping: 24 }}
            style={{
              ...displayStyle, fontSize: 20, background: 'none', border: 'none',
              color: t.ink, cursor: 'pointer', padding: 0,
            }}
          >
            {name}
          </motion.button>
          <div
            className="m3-navwrap"
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              background: t.card, borderRadius: 999, padding: 6,
              border: `1px solid ${t.border}`, boxShadow: '0 4px 18px rgba(0,0,0,0.06)',
            }}
          >
            {NAV_PAGES.map((p) => {
              const active = p === currentPage;
              return (
                <button
                  key={p}
                  className="m3-navbtn"
                  onClick={() => onChangePage && onChangePage(p)}
                  style={{ color: active ? onAccent : t.muted }}
                >
                  {active && (
                    <motion.span
                      layoutId="m3-active-pill"
                      transition={{ type: 'spring', stiffness: 480, damping: 34, mass: 0.9 }}
                      style={{
                        position: 'absolute', inset: 0, borderRadius: 999,
                        background: accent, zIndex: 0,
                        boxShadow: `0 4px 16px ${withAlpha(accent, 0.4)}`,
                      }}
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1 }}>{NAV_LABELS[p]}</span>
                </button>
              );
            })}
          </div>
          {typeof onOpenRecruiterHUD === 'function' && (
            <RippleSurface
              element="button"
              onClick={onOpenRecruiterHUD}
              className="m3-btn"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                borderRadius: 999, border: `1px solid ${withAlpha(accent, 0.4)}`,
                background: 'transparent', color: accent, fontSize: 13, fontWeight: 700,
                cursor: 'pointer', fontFamily: t.fonts?.body,
              }}
            >
              Quick Scan
            </RippleSurface>
          )}
        </div>
      </header>

      <main style={{ maxWidth: 1120, margin: '0 auto', padding: '24px 24px 80px' }}>
        {/* ═══════════════ HOME ═══════════════ */}
        {currentPage === 'home' && (
          <div>
            {/* Hero — tonal surface with morphing cookie decorations */}
            <section
              className="m3-tonal m3-tonal-a"
              style={{ padding: '64px 48px', position: 'relative', overflow: 'hidden', marginBottom: 8 }}
            >
              <Cookie size={220} top={-70} right={-60} alpha={0.09} />
              <Cookie size={140} bottom={-50} left={-40} alpha={0.07} delay={4} />
              <Cookie size={90} top="55%" left="46%" alpha={0.05} delay={8} />
              <div className="m3-hero-grid" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 48, alignItems: 'center', position: 'relative', zIndex: 1 }}>
                <motion.div
                  initial="hidden"
                  animate="show"
                  variants={staggerParent}
                >
                  {hero.location ? (
                    <motion.div variants={staggerItem}>
                      <span style={{ ...overlineStyle, display: 'inline-block', marginBottom: 20, padding: '8px 18px', borderRadius: 999, background: withAlpha(accent, 0.1) }}>
                        📍 {hero.location}
                      </span>
                    </motion.div>
                  ) : null}
                  <motion.h1
                    variants={staggerItem}
                    className="m3-display"
                    style={{ ...displayStyle, fontSize: 62, margin: '0 0 20px' }}
                  >
                    {name}
                  </motion.h1>
                  <motion.p variants={staggerItem} style={{ fontSize: 22, fontWeight: 600, color: accent, margin: '0 0 14px' }}>{role}</motion.p>
                  {hero.tagline ? (
                    <motion.p variants={staggerItem} style={{ fontSize: 17, lineHeight: 1.7, color: t.muted, margin: '0 0 32px', maxWidth: 560 }}>{hero.tagline}</motion.p>
                  ) : null}
                  <motion.div variants={staggerItem} style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                    <RippleSurface
                      element="button"
                      onClick={() => onChangePage && onChangePage('work')}
                      className="m3-btn"
                      style={pillBtn(true)}
                    >
                      {hero.ctaLabel || 'View my work'}
                    </RippleSurface>
                    <RippleSurface
                      element="button"
                      onClick={() => onChangePage && onChangePage('contact')}
                      className="m3-btn"
                      style={pillBtn(false)}
                    >
                      {hero.secondaryLabel || "Let's talk"}
                    </RippleSurface>
                  </motion.div>
                </motion.div>
                {hero.avatar ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, borderRadius: 90 }}
                    animate={{ opacity: 1, scale: 1, borderRadius: 64 }}
                    transition={{ duration: 0.7, ease: EASE_M3 }}
                    style={{
                      width: 220, height: 220, overflow: 'hidden',
                      background: withAlpha(accent, 0.15),
                      boxShadow: `0 18px 48px ${withAlpha(accent, 0.28)}`,
                    }}
                  >
                    <img src={hero.avatar} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </motion.div>
                ) : null}
              </div>

              {stats.length > 0 && (
                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  variants={staggerParent}
                  style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 48, position: 'relative', zIndex: 1 }}
                >
                  {stats.map((s, i) => (
                    <motion.div
                      key={i}
                      variants={staggerItem}
                      whileHover={{ y: -4, scale: 1.03 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 22 }}
                      style={{ ...surface, padding: '22px 34px', borderRadius: 24, minWidth: 150 }}
                    >
                      <div style={{ ...displayStyle, fontSize: 34, color: accent }}>{s.value}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: t.muted, marginTop: 4 }}>{s.label}</div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </section>

            {/* Featured projects — staggered grid reveal on tonal surface */}
            {projects.length > 0 && (
              <section className="m3-tonal m3-tonal-b" style={{ margin: '16px 0', position: 'relative', overflow: 'hidden' }}>
                <Cookie size={160} top={-60} left={-50} alpha={0.06} delay={2} />
                {sectionTitle(projectsBlock.heading || 'Selected Work')}
                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-60px' }}
                  variants={staggerParent}
                  className="m3-grid"
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, position: 'relative', zIndex: 1 }}
                >
                  {projects.slice(0, 4).map((p, i) => <ProjectCard key={p.id || i} p={p} featured={i === 0} index={i} />)}
                </motion.div>
              </section>
            )}

            {/* Skills — staggered chips */}
            {skills.length > 0 && (
              <section className="m3-tonal m3-tonal-a" style={{ margin: '16px 0', position: 'relative', overflow: 'hidden' }}>
                <Cookie size={130} bottom={-50} right={-40} alpha={0.06} delay={6} />
                {sectionTitle(skillsBlock.heading || 'Toolkit')}
                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-60px' }}
                  variants={staggerParent}
                  className="m3-grid"
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, position: 'relative', zIndex: 1 }}
                >
                  {skills.map((cat, i) => (
                    <motion.div
                      key={i}
                      variants={staggerItem}
                      whileHover={{ y: -4 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                      style={{ ...surface, padding: 28 }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>{cat.label}</div>
                      <motion.div
                        variants={staggerParent}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
                      >
                        {(cat.items || []).map((s, j) => chip(s, j))}
                      </motion.div>
                    </motion.div>
                  ))}
                </motion.div>
              </section>
            )}

            {testimonials.length > 0 && (
              <section className="m3-tonal m3-tonal-b" style={{ margin: '16px 0' }}>
                {sectionTitle(testimonialsBlock.heading || 'Testimonials')}
                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-60px' }}
                  variants={staggerParent}
                  className="m3-grid"
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}
                >
                  {testimonials.map((tm, i) => (
                    <motion.blockquote
                      key={i}
                      variants={staggerItem}
                      whileHover={{ y: -4 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                      style={{ ...surface, padding: 30, margin: 0 }}
                    >
                      <p style={{ fontSize: 16, lineHeight: 1.7, margin: '0 0 18px' }}>“{tm.quote || tm.text}”</p>
                      <footer style={{ fontSize: 13.5, fontWeight: 700, color: accent }}>
                        {tm.author || tm.name}{tm.role ? <span style={{ color: t.muted, fontWeight: 500 }}> · {tm.role}</span> : null}
                      </footer>
                    </motion.blockquote>
                  ))}
                </motion.div>
              </section>
            )}
          </div>
        )}

        {/* ═══════════════ WORK ═══════════════ */}
        {currentPage === 'work' && (
          <div style={{ paddingTop: 24 }}>
            <motion.h1 {...fadeUp(0)} className="m3-display" style={{ ...displayStyle, fontSize: 54, margin: '0 0 12px' }}>
              {projectsBlock.heading || 'Work'}
            </motion.h1>
            {projectsBlock.subheading ? (
              <motion.p {...fadeUp(1)} style={{ fontSize: 17, color: t.muted, margin: '0 0 40px' }}>{projectsBlock.subheading}</motion.p>
            ) : <div style={{ height: 32 }} />}
            {projects.length === 0 ? (
              <motion.div {...fadeUp(2)} style={{ ...surface, padding: 56, textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🛠️</div>
                <p style={{ margin: 0, fontSize: 16, color: t.muted }}>Projects are being polished and will appear here soon.</p>
              </motion.div>
            ) : (
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-60px' }}
                variants={staggerParent}
                className="m3-grid"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}
              >
                {projects.map((p, i) => <ProjectCard key={p.id || i} p={p} featured={false} index={i} />)}
              </motion.div>
            )}
          </div>
        )}

        {/* ═══════════════ ABOUT ═══════════════ */}
        {currentPage === 'about' && (
          <div style={{ paddingTop: 24 }}>
            <motion.h1 {...fadeUp(0)} className="m3-display" style={{ ...displayStyle, fontSize: 54, margin: '0 0 40px' }}>
              {aboutBlock.heading || 'About'}
            </motion.h1>
            <motion.div
              {...fadeUp(1)}
              className="m3-tonal m3-tonal-a"
              style={{ padding: '44px 48px', position: 'relative', overflow: 'hidden', marginBottom: 16 }}
            >
              <Cookie size={200} top={-70} right={-60} alpha={0.08} />
              {aboutBlock.highlight ? (
                <p style={{ ...displayStyle, fontSize: 32, lineHeight: 1.3, margin: '0 0 24px', color: accent, position: 'relative', zIndex: 1 }}>
                  “{aboutBlock.highlight}”
                </p>
              ) : null}
              <p style={{ fontSize: 17.5, lineHeight: 1.8, margin: 0, maxWidth: 720, position: 'relative', zIndex: 1 }}>
                {aboutBlock.body || 'Add your story in the editor to introduce yourself.'}
              </p>
            </motion.div>

            {timeline.length > 0 && (
              <section style={{ padding: '24px 0 0' }}>
                {sectionTitle(timelineBlock.heading || 'Journey')}
                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-60px' }}
                  variants={staggerParent}
                  style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  {timeline.map((item, i) => (
                    <motion.div
                      key={i}
                      variants={staggerItem}
                      whileHover={{ x: 6 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      style={{ ...surface, padding: 28, display: 'flex', gap: 24, alignItems: 'flex-start' }}
                    >
                      <span style={{ ...overlineStyle, flexShrink: 0, padding: '8px 18px', borderRadius: 999, background: withAlpha(accent, 0.1) }}>
                        {item.year || '—'}
                      </span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>{item.title}</div>
                        {item.description ? (
                          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: t.muted }}>{item.description}</p>
                        ) : null}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </section>
            )}

            {research.length > 0 && (
              <section style={{ padding: '48px 0 0' }}>
                {sectionTitle(researchBlock.heading || 'Research')}
                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-60px' }}
                  variants={staggerParent}
                  className="m3-grid"
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}
                >
                  {research.map((r, i) => (
                    <motion.a
                      key={i}
                      href={r.url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      variants={staggerItem}
                      className="m3-paper"
                      style={{ ...surface, padding: 28, textDecoration: 'none', color: 'inherit', display: 'block' }}
                    >
                      <div style={{ ...overlineStyle, fontSize: 11, marginBottom: 12 }}>{r.type || 'Paper'}</div>
                      <div style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.45, marginBottom: 10 }}>{r.title}</div>
                      <div style={{ fontSize: 13.5, color: t.muted }}>{r.venue}</div>
                    </motion.a>
                  ))}
                </motion.div>
              </section>
            )}

            {books.length > 0 && (
              <section style={{ padding: '48px 0 0' }}>
                {sectionTitle(booksBlock.heading || 'Books')}
                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-60px' }}
                  variants={staggerParent}
                  className="m3-grid"
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}
                >
                  {books.map((b, i) => (
                    <motion.a
                      key={i}
                      href={b.url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      variants={staggerItem}
                      whileHover={{ y: -4, scale: 1.01 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                      className="m3-paper"
                      style={{ ...surface, padding: 28, textDecoration: 'none', color: 'inherit', display: 'block' }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>{b.title}</div>
                      {b.subtitle ? <div style={{ fontSize: 14, color: t.muted, lineHeight: 1.6, marginBottom: 14 }}>{b.subtitle}</div> : null}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {b.genre ? chip(b.genre, 0) : null}
                        {b.pages ? chip(b.pages, 1) : null}
                      </div>
                    </motion.a>
                  ))}
                </motion.div>
              </section>
            )}
          </div>
        )}

        {/* ═══════════════ CONTACT ═══════════════ */}
        {currentPage === 'contact' && (
          <div style={{ paddingTop: 24 }}>
            <motion.h1 {...fadeUp(0)} className="m3-display" style={{ ...displayStyle, fontSize: 54, margin: '0 0 40px' }}>
              {contactBlock.heading || "Let's connect"}
            </motion.h1>
            <div className="m3-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
              {/* Tonal card with pill links */}
              <motion.div {...fadeUp(1)} style={{ ...surface, padding: 36 }}>
                {contactBlock.body ? (
                  <p style={{ fontSize: 16.5, lineHeight: 1.7, color: t.muted, margin: '0 0 26px' }}>{contactBlock.body}</p>
                ) : null}
                {contactEmail ? (
                  <RippleSurface
                    element="a"
                    href={`mailto:${contactEmail}`}
                    className="m3-btn"
                    style={{ ...pillBtn(true), marginBottom: 24, fontSize: 15 }}
                  >
                    ✉ {contactEmail}
                  </RippleSurface>
                ) : null}
                {links.length > 0 ? (
                  <motion.div
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    variants={staggerParent}
                    style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: contactEmail ? 24 : 0 }}
                  >
                    {links.map((l, i) => (
                      <RippleSurface
                        key={i}
                        element="a"
                        href={l.url || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="m3-btn"
                        style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '15px 24px', borderRadius: 999,
                          background: withAlpha(accent, 0.08), color: t.ink,
                          textDecoration: 'none', fontSize: 15, fontWeight: 600,
                          border: `1px solid ${t.border}`,
                        }}
                      >
                        <span>{l.label}</span>
                        <span style={{ color: accent }}>↗</span>
                      </RippleSurface>
                    ))}
                  </motion.div>
                ) : (
                  <p style={{ fontSize: 14.5, color: t.muted, margin: 0 }}>Add links in the contact block to appear here.</p>
                )}
              </motion.div>

              {/* Message form */}
              <motion.div {...fadeUp(2)} style={{ ...surface, padding: 36 }}>
                <div style={{ ...overlineStyle, marginBottom: 20 }}>Send a message</div>
                {formSent ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    style={{ textAlign: 'center', padding: '48px 12px' }}
                  >
                    <div style={{ fontSize: 44, marginBottom: 14 }}>🎉</div>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Message received!</div>
                    <p style={{ color: t.muted, fontSize: 14.5, margin: 0 }}>Thanks for reaching out — I will get back to you soon.</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <input
                      className="m3-input"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <input
                      className="m3-input"
                      type="email"
                      placeholder="Your email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                    <textarea
                      className="m3-input"
                      rows={5}
                      placeholder="Your message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      style={{ resize: 'vertical' }}
                    />
                    {formError ? (
                      <div style={{ color: '#b3261e', fontSize: 13.5, fontWeight: 600 }}>{formError}</div>
                    ) : null}
                    <RippleSurface
                      element="button"
                      type="submit"
                      className="m3-btn"
                      style={{ ...pillBtn(true), justifyContent: 'center' }}
                    >
                      Send message
                    </RippleSurface>
                  </form>
                )}
              </motion.div>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: `1px solid ${t.border}`, padding: '36px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 14, color: t.muted, fontWeight: 500 }}>
          © 2026 {name}{!isPro && ' · Made with Careerfolio ✦'}
        </div>
      </footer>
    </div>
  );
}
