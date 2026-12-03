import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

// ─── Neo-Brutalism: thick black borders, hard offset shadows, loud type ──────

const HARD_SHADOW = '6px 6px 0 #111111';
const HARD_SHADOW_SM = '4px 4px 0 #111111';

export default function BrutalLayout({
  portfolio,
  page = 'home',
  t,
  onOpenRecruiterHUD,
  onChangePage,
  isPro,
}) {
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
  const testimonials = testimonialsBlock.items || [];
  const stats = hero.showStats && hero.stats?.length ? hero.stats : [];

  const name = hero.name || 'Your Name';
  const role = hero.role || 'Your headline.';

  // Contact form state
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
      existing.push({
        id: Date.now(),
        portfolioId: portfolio.id,
        ...formData,
        submittedAt: new Date().toISOString(),
      });
      localStorage.setItem('cf-contact-submissions', JSON.stringify(existing));
    } catch {}
    setFormSent(true);
    setFormError('');
    setFormData({ name: '', email: '', message: '' });
  };

  const navItems = [
    { id: 'home', label: 'HOME' },
    { id: 'work', label: 'WORK' },
    { id: 'about', label: 'ABOUT' },
    { id: 'contact', label: 'CONTACT' },
  ];

  const card = {
    background: t.card,
    border: '3px solid #111111',
    boxShadow: HARD_SHADOW,
    borderRadius: 0,
  };

  const button = (bg, fg) => ({
    background: bg,
    color: fg,
    border: '3px solid #111111',
    boxShadow: HARD_SHADOW_SM,
    borderRadius: 0,
    padding: '10px 18px',
    fontWeight: 900,
    fontSize: 13,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    fontFamily: t.fonts?.heading || t.fonts?.body,
  });

  const SectionTitle = ({ children }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '0 0 26px' }}>
      <span
        style={{
          background: t.accent,
          border: '3px solid #111111',
          boxShadow: HARD_SHADOW_SM,
          padding: '8px 16px',
          fontWeight: 900,
          fontSize: 18,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#111111',
          transform: 'rotate(-1.5deg)',
          fontFamily: t.fonts?.heading || t.fonts?.body,
        }}
      >
        {children}
      </span>
      <span style={{ flex: 1, height: 3, background: '#111111' }} />
    </div>
  );

  return (
    <div
      className="brutal-root"
      style={{
        minHeight: '100vh',
        background: t.bg,
        color: t.ink,
        fontFamily: t.fonts?.body,
      }}
    >
      <style>{`
        .brutal-root { --brutal-ink: #111111; }
        .brutal-root * { box-sizing: border-box; }
        .brutal-nav-link { transition: transform 0.12s ease, box-shadow 0.12s ease; }
        .brutal-nav-link:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 var(--brutal-ink) !important; }
        .brutal-nav-link:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 var(--brutal-ink) !important; }
        .brutal-card-hover { transition: transform 0.12s ease, box-shadow 0.12s ease; }
        .brutal-card-hover:hover { transform: translate(-3px, -3px); box-shadow: 10px 10px 0 var(--brutal-ink) !important; }
        .brutal-marquee { overflow: hidden; white-space: nowrap; }
        .brutal-marquee-inner { display: inline-block; animation: brutal-scroll 22s linear infinite; }
        @keyframes brutal-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @media (max-width: 768px) {
          .brutal-hero-name { font-size: 44px !important; }
          .brutal-hero-row { flex-direction: column !important; }
          .brutal-proj-grid { grid-template-columns: 1fr !important; }
          .brutal-stats-row { flex-direction: column !important; }
        }
      `}</style>

      {/* ── Marquee strip ── */}
      <div
        className="brutal-marquee"
        style={{
          background: '#111111',
          color: t.bg,
          borderBottom: '3px solid #111111',
          padding: '10px 0',
          fontWeight: 900,
          fontSize: 13,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        }}
      >
        <div className="brutal-marquee-inner">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i}>
              {'★ ' + (hero.tagline || role).toUpperCase() + ' ★ OPEN FOR WORK ★ LET\'S BUILD SOMETHING LOUD '}
            </span>
          ))}
        </div>
      </div>

      {/* ── Nav ── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: t.bg,
          borderBottom: '3px solid #111111',
          padding: '14px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <button
          onClick={() => onChangePage?.('home')}
          style={{
            ...button(t.accent, '#111111'),
            fontSize: 16,
            padding: '8px 14px',
          }}
        >
          {name} ✦
        </button>
        <nav style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              className="brutal-nav-link"
              onClick={() => onChangePage?.(item.id)}
              style={{
                ...button(page === item.id ? t.ink : t.card, page === item.id ? t.bg : '#111111'),
                padding: '8px 14px',
                boxShadow: page === item.id ? '2px 2px 0 #111111' : HARD_SHADOW_SM,
              }}
            >
              {item.label}
            </button>
          ))}
          {onOpenRecruiterHUD && (
            <button className="brutal-nav-link" onClick={onOpenRecruiterHUD} style={button('#111111', t.bg)}>
              ⚡ SCAN
            </button>
          )}
        </nav>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px 80px' }}>
        {/* ═══ HOME ═══ */}
        {page === 'home' && (
          <>
            <section style={{ marginBottom: 56 }}>
              <div
                style={{
                  ...card,
                  padding: '48px 40px',
                  background: t.card,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: -30,
                    right: -30,
                    width: 120,
                    height: 120,
                    background: t.accent,
                    border: '3px solid #111111',
                    transform: 'rotate(12deg)',
                  }}
                />
                <p style={{ margin: '0 0 10px', fontWeight: 900, fontSize: 14, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#111111' }}>
                  ★ {hero.location || 'EVERYWHERE'} ★
                </p>
                <h1
                  className="brutal-hero-name"
                  style={{
                    margin: '0 0 12px',
                    fontSize: 72,
                    lineHeight: 0.95,
                    fontWeight: 900,
                    letterSpacing: '-0.03em',
                    textTransform: 'uppercase',
                    color: t.ink,
                    fontFamily: t.fonts?.heading,
                  }}
                >
                  {name}
                </h1>
                <p style={{ margin: '0 0 22px', fontSize: 22, fontWeight: 700, color: t.ink, maxWidth: 640 }}>
                  {role}
                </p>
                {hero.tagline && (
                  <p style={{ margin: '0 0 26px', fontSize: 16, color: t.muted, maxWidth: 560, fontWeight: 600 }}>
                    {hero.tagline}
                  </p>
                )}
                <div className="brutal-hero-row" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', position: 'relative' }}>
                  <button className="brutal-nav-link" onClick={() => onChangePage?.('work')} style={button(t.accent, '#111111')}>
                    {hero.ctaLabel || 'View my work'} →
                  </button>
                  {hero.email && (
                    <a
                      href={`mailto:${hero.email}`}
                      className="brutal-nav-link"
                      style={{ ...button(t.card, '#111111'), textDecoration: 'none', display: 'inline-block' }}
                    >
                      ✉ {hero.secondaryLabel || "Let's talk"}
                    </a>
                  )}
                </div>
              </div>
            </section>

            {stats.length > 0 && (
              <div className="brutal-stats-row" style={{ display: 'flex', gap: 18, marginBottom: 56, flexWrap: 'wrap' }}>
                {stats.map((s, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ rotate: i % 2 ? 2 : -2 }}
                    style={{
                      ...card,
                      padding: '20px 28px',
                      flex: 1,
                      minWidth: 160,
                      background: i % 2 ? t.accent : t.card,
                      color: i % 2 ? '#111111' : t.ink,
                    }}
                  >
                    <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1 }}>{s.value}</div>
                    <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 6 }}>
                      {s.label}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {projects.length > 0 && (
              <section style={{ marginBottom: 56 }}>
                <SectionTitle>{projectsBlock.heading || 'Selected Work'}</SectionTitle>
                <div className="brutal-proj-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
                  {projects.slice(0, 4).map((proj, i) => (
                    <motion.article
                      key={proj.id || i}
                      className="brutal-card-hover"
                      whileHover={{ rotate: i % 2 ? 1 : -1 }}
                      style={{
                        ...card,
                        padding: 24,
                        background: i % 3 === 1 ? t.accent : t.card,
                        color: i % 3 === 1 ? '#111111' : t.ink,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 12,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <h3 style={{ margin: 0, fontSize: 22, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.01em' }}>
                          {proj.title}
                        </h3>
                        {proj.status && (
                          <span style={{ background: '#111111', color: t.bg, padding: '3px 8px', fontSize: 10, fontWeight: 900, letterSpacing: '0.08em' }}>
                            {proj.status}
                          </span>
                        )}
                      </div>
                      {proj.description && (
                        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, fontWeight: 600 }}>{proj.description}</p>
                      )}
                      {proj.tech?.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto' }}>
                          {proj.tech.slice(0, 4).map((tech, j) => (
                            <span
                              key={j}
                              style={{
                                border: '2px solid #111111',
                                padding: '3px 8px',
                                fontSize: 11,
                                fontWeight: 800,
                                background: i % 3 === 1 ? t.card : t.bg,
                                color: '#111111',
                                boxShadow: '2px 2px 0 #111111',
                              }}
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                        {proj.demo && (
                          <a href={proj.demo} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', fontWeight: 900, fontSize: 13, textDecoration: 'underline', textUnderlineOffset: 3 }}>
                            LIVE ↗
                          </a>
                        )}
                        {proj.github && (
                          <a href={proj.github} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', fontWeight: 900, fontSize: 13, textDecoration: 'underline', textUnderlineOffset: 3 }}>
                            CODE ↗
                          </a>
                        )}
                      </div>
                    </motion.article>
                  ))}
                </div>
              </section>
            )}

            {skills.length > 0 && (
              <section style={{ marginBottom: 56 }}>
                <SectionTitle>{skillsBlock.heading || 'Toolkit'}</SectionTitle>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {skills.map((cat, i) => (
                    <div key={i} style={{ ...card, padding: 20, display: 'flex', gap: 16, alignItems: 'baseline', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 13, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.08em', minWidth: 120, color: '#111111' }}>
                        {cat.label}
                      </strong>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {(cat.items || []).map((item, j) => (
                          <span
                            key={j}
                            style={{
                              background: t.accent,
                              color: '#111111',
                              border: '2px solid #111111',
                              boxShadow: '3px 3px 0 #111111',
                              padding: '5px 12px',
                              fontWeight: 800,
                              fontSize: 13,
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {testimonials.length > 0 && (
              <section style={{ marginBottom: 56 }}>
                <SectionTitle>{testimonialsBlock.heading || 'Testimonials'}</SectionTitle>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
                  {testimonials.map((item, i) => (
                    <motion.blockquote
                      key={i}
                      whileHover={{ rotate: i % 2 ? 1.5 : -1.5 }}
                      className="brutal-card-hover"
                      style={{
                        ...card,
                        margin: 0,
                        padding: 24,
                        background: i % 2 ? t.accent : t.card,
                        color: i % 2 ? '#111111' : t.ink,
                      }}
                    >
                      <p style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800, lineHeight: 1.5 }}>
                        “{item.quote || item.text}”
                      </p>
                      <footer style={{ fontSize: 12, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        — {item.author || item.name} {item.role ? `· ${item.role}` : ''}
                      </footer>
                    </motion.blockquote>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* ═══ WORK ═══ */}
        {page === 'work' && (
          <section>
            <SectionTitle>{projectsBlock.heading || 'All Projects'}</SectionTitle>
            {projectsBlock.subheading && (
              <p style={{ margin: '0 0 30px', fontSize: 16, fontWeight: 700, color: t.muted, maxWidth: 640 }}>
                {projectsBlock.subheading}
              </p>
            )}
            {projects.length === 0 && (
              <div style={{ ...card, padding: 40, textAlign: 'center', fontWeight: 800, fontSize: 16 }}>
                NO PROJECTS YET. THE GRIND CONTINUES.
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              {projects.map((proj, i) => (
                <motion.article
                  key={proj.id || i}
                  className="brutal-card-hover"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: (i % 3) * 0.06 }}
                  style={{
                    ...card,
                    padding: 28,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                      <span style={{ fontSize: 32, fontWeight: 900, color: t.accent, WebkitTextStroke: '2px #111111' }}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h3 style={{ margin: 0, fontSize: 26, fontWeight: 900, textTransform: 'uppercase' }}>{proj.title}</h3>
                    </div>
                    {proj.status && (
                      <span style={{ background: proj.status === 'LIVE' ? '#4ade80' : '#e5e5e5', border: '3px solid #111111', boxShadow: '3px 3px 0 #111111', padding: '4px 10px', fontSize: 11, fontWeight: 900, color: '#111111' }}>
                        {proj.status}
                      </span>
                    )}
                  </div>
                  {proj.tag && (
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {proj.tag}
                    </p>
                  )}
                  {proj.description && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, fontWeight: 600 }}>{proj.description}</p>}
                  {proj.highlights?.length > 0 && (
                    <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {proj.highlights.map((h, j) => (
                        <li key={j} style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.5 }}>
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                  {proj.tech?.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {proj.tech.map((tech, j) => (
                        <span key={j} style={{ border: '2px solid #111111', background: t.bg, color: '#111111', padding: '3px 8px', fontSize: 11, fontWeight: 800, boxShadow: '2px 2px 0 #111111' }}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 12 }}>
                    {proj.demo && (
                      <a href={proj.demo} target="_blank" rel="noopener noreferrer" className="brutal-nav-link" style={{ ...button(t.accent, '#111111'), textDecoration: 'none', display: 'inline-block' }}>
                        LIVE DEMO ↗
                      </a>
                    )}
                    {proj.github && (
                      <a href={proj.github} target="_blank" rel="noopener noreferrer" className="brutal-nav-link" style={{ ...button('#111111', t.bg), textDecoration: 'none', display: 'inline-block' }}>
                        SOURCE ↗
                      </a>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          </section>
        )}

        {/* ═══ ABOUT ═══ */}
        {page === 'about' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            <div>
              <SectionTitle>{aboutBlock.heading || 'About me'}</SectionTitle>
              <div style={{ ...card, padding: 32 }}>
                <p style={{ margin: 0, fontSize: 18, lineHeight: 1.7, fontWeight: 700 }}>{aboutBlock.body}</p>
                {aboutBlock.highlight && (
                  <p
                    style={{
                      margin: '20px 0 0',
                      padding: '16px 20px',
                      background: t.accent,
                      border: '3px solid #111111',
                      boxShadow: HARD_SHADOW_SM,
                      fontSize: 16,
                      fontWeight: 900,
                      color: '#111111',
                      transform: 'rotate(-1deg)',
                    }}
                  >
                    ★ {aboutBlock.highlight}
                  </p>
                )}
              </div>
            </div>

            {timeline.length > 0 && (
              <div>
                <SectionTitle>{timelineBlock.heading || 'Journey'}</SectionTitle>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {timeline.map((item, i) => (
                    <div key={i} style={{ ...card, padding: '18px 22px', display: 'flex', gap: 18, alignItems: 'baseline' }}>
                      {item.year && (
                        <span style={{ background: t.accent, border: '2px solid #111111', padding: '4px 10px', fontWeight: 900, fontSize: 13, color: '#111111', boxShadow: '3px 3px 0 #111111', whiteSpace: 'nowrap' }}>
                          {item.year}
                        </span>
                      )}
                      <div>
                        {item.title && <h4 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 900 }}>{item.title}</h4>}
                        {item.description && <p style={{ margin: 0, fontSize: 14, color: t.muted, fontWeight: 600, lineHeight: 1.55 }}>{item.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {books.length > 0 && (
              <div>
                <SectionTitle>{booksBlock.heading || 'Books'}</SectionTitle>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
                  {books.map((book, i) => (
                    <motion.a
                      key={book.id || i}
                      href={book.url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ rotate: i % 2 ? 1.5 : -1.5 }}
                      className="brutal-card-hover"
                      style={{ ...card, padding: 22, textDecoration: 'none', color: t.ink, display: 'block', background: i % 2 ? t.accent : t.card, color: i % 2 ? '#111111' : t.ink }}
                    >
                      <h4 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 900 }}>{book.title}</h4>
                      {book.subtitle && <p style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 700, opacity: 0.85 }}>{book.subtitle}</p>}
                      <span style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        {book.genre} {book.pages ? `· ${book.pages}` : ''}
                      </span>
                    </motion.a>
                  ))}
                </div>
              </div>
            )}

            {research.length > 0 && (
              <div>
                <SectionTitle>{researchBlock.heading || 'Research'}</SectionTitle>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {research.map((paper, i) => (
                    <a
                      key={paper.id || i}
                      href={paper.url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="brutal-card-hover"
                      style={{ ...card, padding: '18px 22px', textDecoration: 'none', color: t.ink, display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}
                    >
                      <div>
                        <h4 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 900 }}>{paper.title}</h4>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 800, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {paper.venue} {paper.type ? `· ${paper.type}` : ''}
                        </p>
                      </div>
                      <span style={{ fontWeight: 900, fontSize: 14 }}>READ ↗</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ═══ CONTACT ═══ */}
        {page === 'contact' && (
          <section>
            <SectionTitle>{contactBlock.heading || "Let's connect"}</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
              <div style={{ ...card, padding: 28 }}>
                {contactBlock.body && <p style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, lineHeight: 1.65 }}>{contactBlock.body}</p>}
                {contactBlock.email && (
                  <a
                    href={`mailto:${contactBlock.email}`}
                    className="brutal-nav-link"
                    style={{ ...button(t.accent, '#111111'), textDecoration: 'none', display: 'inline-block', marginBottom: 20 }}
                  >
                    ✉ {contactBlock.email}
                  </a>
                )}
                {links.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
                    {links.map((link, i) =>
                      link.url ? (
                        <a
                          key={i}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="brutal-card-hover"
                          style={{
                            border: '3px solid #111111',
                            padding: '10px 16px',
                            textDecoration: 'none',
                            color: t.ink,
                            fontWeight: 800,
                            fontSize: 14,
                            background: t.bg,
                            boxShadow: '4px 4px 0 #111111',
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span>{link.label}</span>
                          <span>↗</span>
                        </a>
                      ) : null
                    )}
                  </div>
                )}
              </div>

              <form onSubmit={handleContactSubmit} style={{ ...card, padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900, textTransform: 'uppercase' }}>SEND MESSAGE</h3>
                {['name', 'email'].map((field) => (
                  <input
                    key={field}
                    type={field === 'email' ? 'email' : 'text'}
                    placeholder={field === 'name' ? 'YOUR NAME' : 'YOUR EMAIL'}
                    value={formData[field]}
                    onChange={(e) => setFormData((f) => ({ ...f, [field]: e.target.value }))}
                    style={{
                      border: '3px solid #111111',
                      padding: '12px 14px',
                      fontSize: 14,
                      fontWeight: 700,
                      fontFamily: t.fonts?.body,
                      background: t.bg,
                      color: t.ink,
                      borderRadius: 0,
                      outline: 'none',
                    }}
                  />
                ))}
                <textarea
                  placeholder="YOUR MESSAGE"
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData((f) => ({ ...f, message: e.target.value }))}
                  style={{
                    border: '3px solid #111111',
                    padding: '12px 14px',
                    fontSize: 14,
                    fontWeight: 700,
                    fontFamily: t.fonts?.body,
                    background: t.bg,
                    color: t.ink,
                    borderRadius: 0,
                    resize: 'vertical',
                    outline: 'none',
                  }}
                />
                {formError && (
                  <p style={{ margin: 0, background: t.accent, border: '3px solid #111111', padding: '8px 12px', fontWeight: 900, fontSize: 13, color: '#111111' }}>
                    ⚠ {formError}
                  </p>
                )}
                {formSent ? (
                  <p style={{ margin: 0, background: '#4ade80', border: '3px solid #111111', padding: '10px 14px', fontWeight: 900, fontSize: 14, color: '#111111' }}>
                    ✓ MESSAGE SENT. TALK SOON.
                  </p>
                ) : (
                  <button type="submit" className="brutal-nav-link" style={button('#111111', t.bg)}>
                    {contactBlock.heading ? 'SEND IT →' : 'SEND MESSAGE →'}
                  </button>
                )}
              </form>
            </div>
          </section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer
        style={{
          borderTop: '3px solid #111111',
          padding: '22px 24px',
          textAlign: 'center',
          fontWeight: 900,
          fontSize: 13,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: '#111111',
          background: t.accent,
        }}
      >
        © 2026 {name}
        {!isPro && (
          <span>
            {' '}
            · MADE WITH <span style={{ background: '#111111', color: t.accent, padding: '2px 6px' }}>CAREERFOLIO ✦</span>
          </span>
        )}
      </footer>
    </div>
  );
}
