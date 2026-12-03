import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

/* ------------------------------------------------------------------ */
/*  LiquidLayout — 'liquid'                                            */
/*  Animated gradient-mesh background, pointer-following blobs,        */
/*  squishy liquid cards, morphing dividers, fluid gradient text.      */
/* ------------------------------------------------------------------ */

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
  return lum > 0.6 ? '#1c1633' : '#ffffff';
}

const springy = { type: 'spring', stiffness: 260, damping: 22 };

export default function LiquidLayout({
  portfolio,
  page = 'home',
  t,
  editMode,
  onEditBlock,
  onChangePage,
  isPro,
  onOpenRecruiterHUD,
}) {
  const accent = t.accent || '#8b5cf6';
  const onAccent = pickContrast(accent);

  const all = ['home', 'work', 'about', 'contact'].flatMap((p) => portfolio?.pages?.[p]?.blocks || []);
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

  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formSent, setFormSent] = useState(false);
  const [formError, setFormError] = useState('');

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setFormError('Please fill in all fields.');
      return;
    }
    try {
      const existing = JSON.parse(localStorage.getItem('cf-contact-submissions') || '[]');
      existing.push({ id: Date.now(), portfolioId: portfolio.id, ...formData, submittedAt: new Date().toISOString() });
      localStorage.setItem('cf-contact-submissions', JSON.stringify(existing));
    } catch {}
    setFormSent(true);
    setFormError('');
    setFormData({ name: '', email: '', message: '' });
  };

  // ── Pointer-following liquid: raw motion values, heavily damped springs ────
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springConfA = { stiffness: 32, damping: 16, mass: 1.1 };
  const springConfB = { stiffness: 22, damping: 14, mass: 1.6 };
  const springConfC = { stiffness: 44, damping: 18, mass: 0.9 };
  const ax = useSpring(pointerX, springConfA);
  const ay = useSpring(pointerY, springConfA);
  const bx = useSpring(pointerX, springConfB);
  const by = useSpring(pointerY, springConfB);
  const cx = useSpring(pointerX, springConfC);
  const cy = useSpring(pointerY, springConfC);
  // Parallax depth — each blob layer drifts at its own rate toward the cursor
  const blobAX = useTransform(ax, (v) => v * 0.045);
  const blobAY = useTransform(ay, (v) => v * 0.045);
  const blobBX = useTransform(bx, (v) => v * -0.06);
  const blobBY = useTransform(by, (v) => v * -0.06);
  const blobCX = useTransform(cx, (v) => v * 0.028);
  const blobCY = useTransform(cy, (v) => v * 0.028);

  const handlePointerMove = (e) => {
    if (typeof window === 'undefined') return;
    pointerX.set(e.clientX - window.innerWidth / 2);
    pointerY.set(e.clientY - window.innerHeight / 2);
  };

  const goTo = (p) => onChangePage && onChangePage(p);
  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'work', label: 'Work' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  // Fluid, self-animating gradient text — the whole page uses this one texture
  const gradientTextClass = 'liq-gtext';
  const gradientTextStyle = { fontFamily: t.fonts?.heading };

  const sectionTitle = (text) => (
    <motion.h2
      className={`liq-h2 ${gradientTextClass}`}
      style={gradientTextStyle}
      initial={{ opacity: 0, y: 22, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </motion.h2>
  );

  // Liquid squish card — uneven radii that morph on hover
  const cardStyle = {
    background: t.card,
    borderRadius: '48px 24px 40px 32px',
    border: `1px solid ${t.border}`,
    padding: '32px 30px',
    backdropFilter: 'blur(8px)',
  };
  const squishCard = (extra = {}) => ({
    ...cardStyle,
    ...extra,
    transition: 'transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), border-radius 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.55s ease',
  });

  const dropletBtn = {
    display: 'inline-block',
    background: t.accent,
    color: '#ffffff',
    border: 'none',
    borderRadius: '30px 26px 34px 24px',
    padding: '14px 30px',
    fontFamily: t.fonts?.body,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), border-radius 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
  };

  const empty = (msg) => (
    <p className="liq-empty" style={{ color: t.muted, fontStyle: 'italic' }}>{msg}</p>
  );

  const reveal = (i = 0) => ({
    initial: { opacity: 0, y: 26, scale: 0.97 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, margin: '-50px' },
    transition: { duration: 0.6, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] },
  });

  // Morphing divider shape — a full-bleed liquid band that undulates
  const MorphDivider = ({ flip = false }) => (
    <div
      aria-hidden="true"
      className={`liq-divider${flip ? ' liq-divider-flip' : ''}`}
      style={{
        background: `linear-gradient(100deg, ${withAlpha(accent, 0.14)}, ${withAlpha(t.ink || accent, 0.1)} 45%, ${withAlpha(accent, 0.14)})`,
      }}
    />
  );

  /* ---------------- page bodies ---------------- */

  const renderHome = () => (
    <div>
      <section className="liq-hero">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {hero.avatar ? (
            <div className="liq-avatar-wrap">
              <span className="liq-avatar-ring" aria-hidden="true" />
              <img src={hero.avatar} alt={name} className="liq-avatar" />
            </div>
          ) : (
            <div className="liq-avatar-wrap">
              <span className="liq-avatar-ring" aria-hidden="true" />
              <div className="liq-avatar liq-avatar-ph" style={{ background: t.accent, color: '#fff' }}>
                {name.charAt(0).toUpperCase()}
              </div>
            </div>
          )}
          <h1
            className={`liq-h1 ${gradientTextClass}`}
            style={gradientTextStyle}
          >
            {name}
          </h1>
          <p className="liq-role" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>{role}</p>
          {hero.tagline ? <p className="liq-tagline" style={{ color: t.muted }}>{hero.tagline}</p> : null}
          {hero.location ? (
            <p className="liq-location" style={{ color: t.muted }}>
              <span style={{ color: t.accent }}>◍</span> {hero.location}
            </p>
          ) : null}
          <div className="liq-cta-row">
            <motion.button
              type="button"
              style={dropletBtn}
              whileHover={{ scale: 1.05, borderRadius: '22px 32px 20px 34px' }}
              whileTap={{ scale: 0.94, borderRadius: '34px 22px 30px 20px' }}
              transition={springy}
              onClick={() => goTo('work')}
            >
              {hero.ctaLabel || 'View my work'}
            </motion.button>
            {hero.secondaryLabel ? (
              <motion.button
                type="button"
                className="liq-btn-ghost"
                style={{ ...dropletBtn, background: 'transparent', color: t.ink, border: `2px solid ${t.border}` }}
                whileHover={{ scale: 1.05, borderRadius: '22px 32px 20px 34px' }}
                whileTap={{ scale: 0.94, borderRadius: '34px 22px 30px 20px' }}
                transition={springy}
                onClick={() => goTo('contact')}
              >
                {hero.secondaryLabel}
              </motion.button>
            ) : null}
          </div>
          {stats.length ? (
            <div className="liq-stats">
              {stats.map((s, i) => (
                <motion.div
                  key={i}
                  className="liq-card"
                  style={squishCard({ padding: '22px 26px', minWidth: 140 })}
                  {...reveal(i)}
                  whileHover={{ y: -6, scale: 1.03, rotate: i % 2 ? 0.6 : -0.6 }}
                  transition={springy}
                >
                  <div className="liq-stat-value liq-gtext" style={{ fontFamily: t.fonts?.heading }}>{s.value}</div>
                  <div className="liq-stat-label" style={{ color: t.muted }}>{s.label}</div>
                </motion.div>
              ))}
            </div>
          ) : null}
        </motion.div>
      </section>

      <MorphDivider />

      {projects.length ? (
        <section className="liq-section">
          {sectionTitle(projectsBlock.heading || 'Selected Work')}
          {projectsBlock.subheading ? <p className="liq-sub" style={{ color: t.muted }}>{projectsBlock.subheading}</p> : null}
          <div className="liq-grid">
            {projects.map((p, i) => (
              <motion.article
                key={i}
                className="liq-card"
                style={squishCard()}
                {...reveal(i)}
                whileHover={{ y: -8, scale: 1.02, rotate: i % 2 ? 0.5 : -0.5 }}
                transition={springy}
              >
                <div className="liq-proj-head">
                  <h3 className="liq-proj-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{p.title}</h3>
                  {p.status ? (
                    <span className="liq-chip" style={{ background: t.accent, color: '#fff' }}>{p.status}</span>
                  ) : null}
                </div>
                {p.tag ? <div className="liq-tag" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{p.tag}</div> : null}
                {p.description ? <p className="liq-desc" style={{ color: t.muted }}>{p.description}</p> : null}
                {p.tech?.length ? (
                  <div className="liq-tech">
                    {p.tech.map((tech, j) => (
                      <span key={j} className="liq-pill" style={{ background: t.card, border: `1px solid ${t.border}`, color: t.muted }}>{tech}</span>
                    ))}
                  </div>
                ) : null}
                <div className="liq-links">
                  {p.github ? <a href={p.github} target="_blank" rel="noreferrer" style={{ color: t.accent }}>GitHub ↗</a> : null}
                  {p.demo ? <a href={p.demo} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Live ↗</a> : null}
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      ) : null}

      <MorphDivider flip />

      {skills.length ? (
        <section className="liq-section">
          {sectionTitle(skillsBlock.heading || 'Toolkit')}
          <div className="liq-grid liq-grid-3">
            {skills.map((c, i) => (
              <motion.div
                key={i}
                className="liq-card"
                style={squishCard()}
                {...reveal(i)}
                whileHover={{ y: -6, scale: 1.025 }}
                transition={springy}
              >
                <h3 className="liq-cat" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{c.label}</h3>
                <ul className="liq-items">
                  {(c.items || []).map((it, j) => (
                    <li key={j} style={{ color: t.muted }}><span style={{ color: t.accent }}>·</span> {it}</li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </section>
      ) : null}

      {testimonials.length ? (
        <section className="liq-section">
          {sectionTitle(testimonialsBlock.heading || 'Kind words')}
          <div className="liq-grid liq-grid-2">
            {testimonials.map((tm, i) => (
              <motion.blockquote
                key={i}
                className="liq-card"
                style={squishCard({ borderRadius: '32px 48px 28px 40px' })}
                {...reveal(i)}
                whileHover={{ y: -6, scale: 1.02, rotate: i % 2 ? -0.4 : 0.4 }}
                transition={springy}
              >
                <p className="liq-quote" style={{ color: t.ink }}>“{tm.quote || tm.text}”</p>
                <footer className="liq-quote-by" style={{ color: t.muted }}>
                  {tm.author || tm.name}
                  {tm.role ? <span> · {tm.role}</span> : null}
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );

  const renderWork = () => (
    <section className="liq-section liq-section-top">
      {sectionTitle(projectsBlock.heading || 'Work')}
      {projects.length ? (
        <div className="liq-grid">
          {projects.map((p, i) => (
            <motion.article
              key={i}
              className="liq-card"
              style={squishCard({ borderRadius: i % 2 ? '32px 48px 28px 40px' : '48px 24px 40px 32px' })}
              {...reveal(i)}
              whileHover={{ y: -8, scale: 1.02, rotate: i % 2 ? -0.5 : 0.5 }}
              transition={springy}
            >
              <div className="liq-proj-head">
                <h3 className="liq-proj-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{p.title}</h3>
                {p.status ? <span className="liq-chip" style={{ background: t.accent, color: '#fff' }}>{p.status}</span> : null}
              </div>
              {p.tag ? <div className="liq-tag" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{p.tag}</div> : null}
              {p.description ? <p className="liq-desc" style={{ color: t.muted }}>{p.description}</p> : null}
              {p.highlights?.length ? (
                <ul className="liq-items">
                  {p.highlights.map((h, j) => (
                    <li key={j} style={{ color: t.muted }}><span style={{ color: t.accent }}>◦</span> {h}</li>
                  ))}
                </ul>
              ) : null}
              {p.tech?.length ? (
                <div className="liq-tech">
                  {p.tech.map((tech, j) => (
                    <span key={j} className="liq-pill" style={{ background: t.card, border: `1px solid ${t.border}`, color: t.muted }}>{tech}</span>
                  ))}
                </div>
              ) : null}
              <div className="liq-links">
                {p.github ? <a href={p.github} target="_blank" rel="noreferrer" style={{ color: t.accent }}>GitHub ↗</a> : null}
                {p.demo ? <a href={p.demo} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Live ↗</a> : null}
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        empty('Projects are still taking shape — like a drop of water, they will land soon.')
      )}
    </section>
  );

  const renderAbout = () => (
    <div>
      <section className="liq-section liq-section-top">
        {sectionTitle(aboutBlock.heading || 'About')}
        <motion.div
          className="liq-card"
          style={squishCard()}
          {...reveal()}
          whileHover={{ y: -4, scale: 1.01 }}
          transition={springy}
        >
          {aboutBlock.body ? <p className="liq-body" style={{ color: t.ink }}>{aboutBlock.body}</p> : empty('A story is still flowing into place.')}
          {aboutBlock.highlight ? (
            <p className="liq-highlight liq-gtext" style={{ fontFamily: t.fonts?.heading }}>
              ✦ {aboutBlock.highlight}
            </p>
          ) : null}
        </motion.div>
      </section>

      {timeline.length ? (
        <section className="liq-section">
          {sectionTitle(timelineBlock.heading || 'Journey')}
          <div className="liq-timeline">
            {timeline.map((item, i) => (
              <motion.div
                key={i}
                className="liq-tl-row"
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="liq-tl-dot" style={{ background: t.accent }} />
                <div>
                  <div className="liq-tl-year" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{item.year}</div>
                  <div className="liq-tl-title" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>{item.title}</div>
                  {item.description ? <div className="liq-tl-desc" style={{ color: t.muted }}>{item.description}</div> : null}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      ) : null}

      <MorphDivider flip />

      {research.length ? (
        <section className="liq-section">
          {sectionTitle(researchBlock.heading || 'Research')}
          <div className="liq-grid liq-grid-2">
            {research.map((r, i) => (
              <motion.div
                key={i}
                className="liq-card"
                style={squishCard()}
                {...reveal(i)}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={springy}
              >
                {r.type ? <div className="liq-tag" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{r.type}</div> : null}
                <h3 className="liq-proj-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{r.title}</h3>
                <div className="liq-links">
                  {r.venue ? <span style={{ color: t.muted }}>{r.venue}</span> : null}
                  {r.url ? <a href={r.url} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Read ↗</a> : null}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      ) : null}

      {books.length ? (
        <section className="liq-section">
          {sectionTitle(booksBlock.heading || 'Books')}
          <div className="liq-grid liq-grid-3">
            {books.map((b, i) => (
              <motion.div
                key={i}
                className="liq-card"
                style={squishCard({ borderRadius: '32px 48px 28px 40px' })}
                {...reveal(i)}
                whileHover={{ y: -6, scale: 1.03, rotate: i % 2 ? 0.5 : -0.5 }}
                transition={springy}
              >
                <h3 className="liq-proj-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{b.title}</h3>
                {b.subtitle ? <p className="liq-desc" style={{ color: t.muted }}>{b.subtitle}</p> : null}
                <div className="liq-book-meta" style={{ color: t.muted }}>
                  {b.genre ? <span>{b.genre}</span> : null}
                  {b.pages ? <span>{b.pages}</span> : null}
                </div>
                {b.url ? <a href={b.url} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Get the book ↗</a> : null}
              </motion.div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );

  const renderContact = () => (
    <section className="liq-section liq-section-top">
      {sectionTitle(contactBlock.heading || "Let's connect")}
      {contactBlock.body ? (
        <p className="liq-body" style={{ color: t.muted, maxWidth: 640 }}>{contactBlock.body}</p>
      ) : null}
      <div className="liq-contact-grid">
        <motion.div
          className="liq-card"
          style={squishCard()}
          {...reveal()}
          whileHover={{ y: -4, scale: 1.01 }}
          transition={springy}
        >
          <h3 className="liq-cat" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>Reach me</h3>
          {contactBlock.email ? (
            <a className="liq-email liq-gtext" href={`mailto:${contactBlock.email}`} style={{ fontFamily: t.fonts?.mono }}>{contactBlock.email}</a>
          ) : null}
          {links.length ? (
            <ul className="liq-items liq-links-list">
              {links.map((l, i) => (
                <li key={i}>
                  <a href={l.url} target="_blank" rel="noreferrer" style={{ color: t.ink }}>{l.label} ↗</a>
                </li>
              ))}
            </ul>
          ) : empty('Links will ripple in soon.')}
        </motion.div>
        <motion.div
          className="liq-card"
          style={squishCard({ borderRadius: '32px 48px 28px 40px' })}
          {...reveal(1)}
          whileHover={{ y: -4, scale: 1.01 }}
          transition={springy}
        >
          <h3 className="liq-cat" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>Send a message</h3>
          {formSent ? (
            <motion.p
              className="liq-sent"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={springy}
              style={{ color: t.accent }}
            >
              ✦ Your message is floating my way. Thank you!
            </motion.p>
          ) : (
            <form onSubmit={handleContactSubmit} className="liq-form" noValidate>
              <input
                className="liq-input"
                style={{ background: t.bg, border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <input
                className="liq-input"
                type="email"
                style={{ background: t.bg, border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
                placeholder="Your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <textarea
                className="liq-input liq-textarea"
                style={{ background: t.bg, border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
                placeholder="Your message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
              {formError ? <p className="liq-error" style={{ color: t.accent }}>{formError}</p> : null}
              <motion.button
                type="submit"
                style={dropletBtn}
                whileHover={{ scale: 1.05, borderRadius: '22px 32px 20px 34px' }}
                whileTap={{ scale: 0.94, borderRadius: '34px 22px 30px 20px' }}
                transition={springy}
              >
                Send message
              </motion.button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );

  /* ---------------- shell ---------------- */

  return (
    <div
      className="liq-root"
      style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}
      onPointerMove={handlePointerMove}
    >
      <style>{`
        .liq-root { position: relative; overflow-x: hidden; }
        /* ── animated gradient-mesh background ── */
        .liq-mesh {
          position: fixed; inset: -20%; z-index: 0; pointer-events: none;
          filter: blur(70px); opacity: 0.55;
        }
        .liq-mesh-layer { position: absolute; border-radius: 50%; will-change: transform; }
        .liq-mesh-a {
          width: 62vw; height: 62vw; top: -12%; left: -8%;
          background: radial-gradient(circle at 35% 35%, ${withAlpha(accent, 0.32)}, transparent 65%);
          animation: liq-drift-a 22s ease-in-out infinite alternate;
        }
        .liq-mesh-b {
          width: 55vw; height: 55vw; bottom: -10%; right: -10%;
          background: radial-gradient(circle at 60% 60%, ${withAlpha(t.ink || accent, 0.22)}, transparent 62%);
          animation: liq-drift-b 27s ease-in-out infinite alternate;
        }
        .liq-mesh-c {
          width: 40vw; height: 40vw; top: 42%; left: 34%;
          background: radial-gradient(circle at 50% 50%, ${withAlpha(accent, 0.16)}, transparent 60%);
          animation: liq-drift-c 19s ease-in-out infinite alternate;
        }
        @keyframes liq-drift-a {
          0%   { transform: translate(0, 0) scale(1); }
          50%  { transform: translate(9vw, 7vh) scale(1.14); }
          100% { transform: translate(4vw, 14vh) scale(0.95); }
        }
        @keyframes liq-drift-b {
          0%   { transform: translate(0, 0) scale(1.05); }
          50%  { transform: translate(-8vw, -9vh) scale(0.92); }
          100% { transform: translate(-3vw, 6vh) scale(1.12); }
        }
        @keyframes liq-drift-c {
          0%   { transform: translate(0, 0) scale(0.9); }
          100% { transform: translate(-10vw, -7vh) scale(1.2); }
        }
        /* ── pointer-following blobs (springs drive transform via framer-motion) ── */
        .liq-blob {
          position: fixed; z-index: 0; pointer-events: none; filter: blur(2px); opacity: 0.5;
          border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
          animation: liq-morph 12s ease-in-out infinite;
          will-change: transform;
        }
        .liq-blob-b { animation-duration: 15s; animation-direction: reverse; opacity: 0.35; }
        .liq-blob-c { animation-duration: 18s; opacity: 0.28; }
        @keyframes liq-morph {
          0%   { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; }
          25%  { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }
          50%  { border-radius: 50% 60% 30% 60% / 40% 50% 60% 50%; }
          75%  { border-radius: 40% 30% 60% 50% / 70% 40% 50% 30%; }
          100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; }
        }
        .liq-shell { position: relative; z-index: 1; max-width: 1080px; margin: 0 auto; padding: 0 24px; }
        /* ── fluid gradient text (one texture everywhere) ── */
        .liq-gtext {
          background-image: linear-gradient(115deg, ${t.accent} 0%, ${t.ink} 38%, ${withAlpha(accent, 0.72)} 62%, ${t.accent} 100%);
          background-size: 240% 100%;
          background-position: 0% 50%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          animation: liq-flow 9s ease-in-out infinite alternate;
        }
        @keyframes liq-flow {
          0%   { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }
        .liq-nav {
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          padding: 22px 0; flex-wrap: wrap;
        }
        .liq-brand {
          font-size: 20px; font-weight: 700; letter-spacing: -0.01em; background: none; border: none;
          cursor: pointer; color: inherit; font-family: inherit; padding: 0;
        }
        .liq-nav-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .liq-navbtn {
          position: relative; background: ${t.card}; border: 1px solid ${t.border}; color: ${t.ink};
          border-radius: 24px 18px 26px 16px; padding: 9px 18px; font-size: 14px; cursor: pointer;
          font-family: inherit; overflow: visible;
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), border-radius 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .liq-navbtn:hover { transform: scale(0.96) rotate(-1deg); border-radius: 16px 26px 18px 28px; }
        .liq-navbtn:active { transform: scale(0.9); }
        .liq-hud {
          background: transparent; border: 1px dashed ${t.accent}; color: ${t.accent};
          border-radius: 20px; padding: 7px 12px; font-size: 12px; cursor: pointer; font-family: inherit;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .liq-hud:hover { transform: scale(1.06); }
        .liq-hero { padding: 72px 0 24px; }
        .liq-avatar-wrap { position: relative; display: inline-block; margin-bottom: 26px; }
        .liq-avatar-ring {
          position: absolute; inset: -12px; pointer-events: none;
          border-radius: 55% 45% 60% 40% / 50% 55% 45% 60%;
          border: 2px dashed ${withAlpha(accent, 0.45)};
          animation: liq-ring-spin 14s linear infinite, liq-morph 12s ease-in-out infinite;
        }
        @keyframes liq-ring-spin {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(180deg) scale(1.05); }
          100% { transform: rotate(360deg) scale(1); }
        }
        .liq-avatar {
          width: 108px; height: 108px; object-fit: cover;
          border-radius: 55% 45% 60% 40% / 50% 55% 45% 60%;
          border: 2px solid ${t.accent}; display: flex; align-items: center; justify-content: center;
          font-size: 44px; font-weight: 700; font-family: inherit;
          animation: liq-morph 12s ease-in-out infinite;
        }
        .liq-h1 { font-size: clamp(44px, 8vw, 76px); line-height: 1.02; margin: 0 0 18px; letter-spacing: -0.025em; font-weight: 800; }
        .liq-h2 { font-size: clamp(30px, 4.5vw, 44px); margin: 0 0 10px; letter-spacing: -0.02em; font-weight: 750; }
        .liq-role { font-size: 21px; margin: 0 0 12px; font-weight: 600; }
        .liq-tagline { font-size: 16px; margin: 0 0 8px; max-width: 560px; line-height: 1.6; }
        .liq-location { font-size: 14px; margin: 0 0 28px; }
        .liq-cta-row { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 44px; }
        .liq-stats { display: flex; gap: 18px; flex-wrap: wrap; margin-bottom: 8px; }
        .liq-stat-value { font-size: 34px; font-weight: 800; line-height: 1.1; }
        .liq-stat-label { font-size: 13px; margin-top: 4px; }
        /* ── morphing divider band ── */
        .liq-divider {
          height: 120px; margin: 30px -48px;
          border-radius: 50% 40% 45% 55% / 90px 70px 80px 60px;
          filter: blur(34px); opacity: 0.75;
          animation: liq-divider-morph 14s ease-in-out infinite;
          pointer-events: none;
        }
        .liq-divider-flip { animation-direction: reverse; border-radius: 45% 55% 40% 60% / 60px 80px 55px 70px; }
        @keyframes liq-divider-morph {
          0%   { border-radius: 50% 40% 45% 55% / 90px 70px 80px 60px; transform: scaleX(1) rotate(-0.5deg); }
          33%  { border-radius: 38% 62% 55% 45% / 70px 100px 60px 90px; transform: scaleX(1.04) rotate(0.4deg); }
          66%  { border-radius: 58% 42% 38% 62% / 100px 60px 95px 65px; transform: scaleX(0.98) rotate(-0.3deg); }
          100% { border-radius: 50% 40% 45% 55% / 90px 70px 80px 60px; transform: scaleX(1) rotate(0.5deg); }
        }
        .liq-section { padding: 48px 0; }
        .liq-section-top { padding-top: 24px; }
        .liq-sub { margin: 0 0 30px; font-size: 15px; max-width: 620px; line-height: 1.6; }
        .liq-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 22px; margin-top: 26px; }
        .liq-grid-3 { grid-template-columns: repeat(3, 1fr); }
        .liq-grid-2 { grid-template-columns: repeat(2, 1fr); }
        .liq-card:hover { box-shadow: 0 24px 60px ${withAlpha(accent, 0.16)}; }
        .liq-proj-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
        .liq-proj-title { font-size: 21px; margin: 0 0 6px; font-weight: 700; }
        .liq-chip {
          font-size: 11px; font-weight: 700; letter-spacing: 0.06em; padding: 4px 10px;
          border-radius: 16px 12px 18px 10px; white-space: nowrap; flex-shrink: 0;
        }
        .liq-tag { font-size: 12px; margin-bottom: 12px; letter-spacing: 0.03em; }
        .liq-desc { font-size: 14px; line-height: 1.65; margin: 0 0 14px; }
        .liq-tech { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 12px; }
        .liq-pill { font-size: 11.5px; padding: 4px 11px; border-radius: 14px 10px 16px 9px; transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .liq-pill:hover { transform: translateY(-2px) scale(1.06); }
        .liq-links { display: flex; gap: 18px; font-size: 14px; font-weight: 600; }
        .liq-links a { text-decoration: none; }
        .liq-items { list-style: none; margin: 0; padding: 0; font-size: 14px; line-height: 1.8; }
        .liq-cat { font-size: 18px; margin: 0 0 12px; font-weight: 700; }
        .liq-quote { font-size: 15px; line-height: 1.7; margin: 0 0 12px; }
        .liq-quote-by { font-size: 13px; font-style: italic; }
        .liq-timeline { margin-top: 26px; display: flex; flex-direction: column; gap: 26px; padding-left: 8px; }
        .liq-tl-row { display: flex; gap: 18px; }
        .liq-tl-dot { width: 14px; height: 14px; flex-shrink: 0; margin-top: 6px; border-radius: 60% 40% 55% 45% / 50% 60% 40% 55%; animation: liq-morph 10s ease-in-out infinite; }
        .liq-tl-year { font-size: 13px; font-weight: 700; letter-spacing: 0.05em; }
        .liq-tl-title { font-size: 17px; font-weight: 700; margin: 2px 0; }
        .liq-tl-desc { font-size: 14px; line-height: 1.6; }
        .liq-body { font-size: 16px; line-height: 1.75; margin: 0; }
        .liq-highlight { font-size: 17px; margin: 18px 0 0; font-weight: 650; }
        .liq-book-meta { display: flex; gap: 14px; font-size: 12px; margin: 4px 0 12px; flex-wrap: wrap; }
        .liq-contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 30px; }
        .liq-email { font-size: 15px; display: inline-block; margin-bottom: 16px; text-decoration: none; word-break: break-all; }
        .liq-links-list li { margin-bottom: 6px; }
        .liq-links-list a { text-decoration: none; font-weight: 600; }
        .liq-form { display: flex; flex-direction: column; gap: 12px; }
        .liq-input {
          border-radius: 22px 16px 24px 14px; padding: 13px 18px; font-size: 14px; outline: none;
          transition: border-radius 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.3s ease, transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .liq-input:hover { transform: scale(1.008); }
        .liq-input:focus { border-color: ${t.accent} !important; border-radius: 16px 22px 14px 24px; }
        .liq-textarea { min-height: 110px; resize: vertical; }
        .liq-error { font-size: 13px; margin: 0; }
        .liq-sent { font-size: 15px; margin: 0; font-weight: 600; }
        .liq-empty { font-size: 15px; }
        .liq-footer {
          border-top: 1px solid ${t.border}; margin-top: 70px; padding: 30px 0 46px;
          display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap;
          font-size: 13px; color: ${t.muted};
        }
        @media (prefers-reduced-motion: reduce) {
          .liq-mesh-layer, .liq-blob, .liq-gtext, .liq-divider, .liq-avatar, .liq-avatar-ring, .liq-tl-dot { animation: none; }
        }
        @media (max-width: 768px) {
          .liq-hero { padding-top: 44px; }
          .liq-grid, .liq-grid-2 { grid-template-columns: 1fr; }
          .liq-grid-3 { grid-template-columns: 1fr; }
          .liq-contact-grid { grid-template-columns: 1fr; }
          .liq-divider { height: 80px; margin: 20px -24px; }
          .liq-stats { gap: 12px; }
          .liq-stat { flex: 1 1 40%; min-width: 0; }
          .liq-footer { flex-direction: column; }
          .liq-mesh { filter: blur(46px); }
        }
      `}</style>

      {/* animated gradient mesh — huge blurred layers drifting on keyframes */}
      <div className="liq-mesh" aria-hidden="true">
        <div className="liq-mesh-layer liq-mesh-a" />
        <div className="liq-mesh-layer liq-mesh-b" />
        <div className="liq-mesh-layer liq-mesh-c" />
      </div>

      {/* pointer-following blobs — springy, each at its own depth */}
      <motion.div className="liq-blob liq-blob-a" aria-hidden="true" style={{ x: blobAX, y: blobAY, width: 440, height: 440, top: -140, right: -110, background: t.accent }} />
      <motion.div className="liq-blob liq-blob-b" aria-hidden="true" style={{ x: blobBX, y: blobBY, width: 360, height: 360, top: '46%', left: -170, background: t.ink }} />
      <motion.div className="liq-blob liq-blob-c" aria-hidden="true" style={{ x: blobCX, y: blobCY, width: 290, height: 290, bottom: -120, right: '14%', background: t.accent }} />

      <div className="liq-shell">
        <header className="liq-nav">
          <button type="button" className="liq-brand" onClick={() => goTo('home')} style={{ fontFamily: t.fonts?.heading }}>
            {hero.name || 'Portfolio'}
          </button>
          <div className="liq-nav-right">
            {navItems.map((n) => {
              const active = page === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  className="liq-navbtn"
                  style={active ? { background: t.accent, color: '#ffffff', borderColor: t.accent } : undefined}
                  onClick={() => goTo(n.id)}
                >
                  {n.label}
                </button>
              );
            })}
            {onOpenRecruiterHUD ? (
              <button type="button" className="liq-hud" onClick={onOpenRecruiterHUD}>Quick Scan</button>
            ) : null}
          </div>
        </header>

        <main>
          {page === 'work' ? renderWork()
            : page === 'about' ? renderAbout()
            : page === 'contact' ? renderContact()
            : renderHome()}
        </main>

        <footer className="liq-footer">
          <span>© 2026 {hero.name || 'Portfolio'}</span>
          <span>{!isPro ? ' · Made with Careerfolio ✦' : ''}</span>
        </footer>
      </div>
    </div>
  );
}
