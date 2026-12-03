import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

export default function FloatingLayout({
  portfolio,
  page = 'home',
  t,
  editMode,
  onEditBlock,
  onChangePage,
  isPro,
  onOpenRecruiterHUD,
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
  const stats = hero.showStats && hero.stats?.length ? hero.stats : [];
  const testimonials = testimonialsBlock.items || [];

  const name = hero.name || 'Your Name';
  const role = hero.role || 'Your headline.';
  const currentPage = page || 'home';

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

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'work', label: 'Work' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  const softShadow = '0 20px 60px rgba(90,100,180,0.14)';

  const cardStyle = {
    background: t.card,
    borderRadius: 28,
    boxShadow: softShadow,
    border: `1px solid ${t.border}`,
    padding: '36px 34px',
  };

  const floatCard = (children, style = {}, extra = {}) => (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      style={{ ...cardStyle, ...style }}
      {...extra}
    >
      {children}
    </motion.div>
  );

  const EmptyState = ({ label }) => (
    <div style={{
      padding: '34px 28px',
      borderRadius: 24,
      border: `1px dashed ${t.border}`,
      color: t.muted,
      fontSize: 14,
      textAlign: 'center',
      background: t.card,
      boxShadow: softShadow,
    }}>
      {label}
    </div>
  );

  return (
    <div className="fl-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .fl-root {
          background:
            radial-gradient(900px 600px at 8% -4%, color-mix(in srgb, ${t.accent} 14%, transparent), transparent 65%),
            radial-gradient(800px 500px at 96% 4%, color-mix(in srgb, ${t.accent} 7%, transparent), transparent 60%),
            ${t.bg};
          padding-bottom: 90px;
        }
        .fl-shell { max-width: 1060px; margin: 0 auto; padding: 0 22px; }
        .fl-nav {
          position: sticky; top: 18px; z-index: 40;
          margin: 26px auto 0;
          max-width: 640px;
          display: flex; align-items: center; gap: 6px;
          padding: 8px 10px;
          border-radius: 999px;
          background: color-mix(in srgb, ${t.card} 78%, transparent);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid ${t.border};
          box-shadow: ${softShadow};
        }
        .fl-brand {
          font-family: ${t.fonts?.heading};
          font-weight: 700; font-size: 15px;
          padding: 0 14px 0 10px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          max-width: 180px;
          cursor: pointer;
        }
        .fl-navbtn {
          border: none; cursor: pointer;
          font: inherit; font-size: 13.5px; font-weight: 500;
          padding: 8px 16px; border-radius: 999px;
          background: transparent; color: ${t.muted};
          transition: all 0.22s ease;
          white-space: nowrap;
        }
        .fl-navbtn:hover { color: ${t.ink}; }
        .fl-navbtn.fl-active {
          background: ${t.accent}; color: ${t.bg};
          box-shadow: 0 8px 22px color-mix(in srgb, ${t.accent} 35%, transparent);
        }
        .fl-scan {
          margin-left: auto; border: 1px solid ${t.border};
          background: color-mix(in srgb, ${t.accent} 10%, ${t.card});
          color: ${t.ink}; font: inherit; font-size: 12px; font-weight: 600;
          padding: 8px 14px; border-radius: 999px; cursor: pointer;
          transition: transform 0.2s ease;
          white-space: nowrap;
        }
        .fl-scan:hover { transform: translateY(-2px); }
        .fl-hero {
          margin-top: 54px;
          padding: 48px 44px;
          border-radius: 32px;
          background: ${t.card};
          box-shadow: ${softShadow};
          border: 1px solid ${t.border};
          position: relative;
        }
        .fl-avatar {
          width: 92px; height: 92px; border-radius: 50%;
          object-fit: cover;
          padding: 5px;
          background: ${t.card};
          border: 3px solid color-mix(in srgb, ${t.accent} 35%, ${t.card});
          box-shadow: 0 0 0 7px color-mix(in srgb, ${t.accent} 10%, transparent), ${softShadow};
        }
        .fl-avatar-fallback {
          width: 92px; height: 92px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-family: ${t.fonts?.heading}; font-size: 30px; font-weight: 700;
          color: ${t.bg}; background: ${t.accent};
          box-shadow: 0 0 0 7px color-mix(in srgb, ${t.accent} 10%, transparent), ${softShadow};
        }
        .fl-h1 {
          font-family: ${t.fonts?.heading};
          font-size: clamp(34px, 5.4vw, 52px);
          line-height: 1.06; font-weight: 750;
          letter-spacing: -0.02em; margin: 20px 0 10px;
        }
        .fl-role { font-size: 17px; font-weight: 600; color: ${t.accent}; margin-bottom: 12px; }
        .fl-tag { font-size: 15.5px; line-height: 1.65; color: ${t.muted}; max-width: 560px; }
        .fl-cta {
          border: none; cursor: pointer; font: inherit; font-weight: 600; font-size: 14.5px;
          padding: 13px 26px; border-radius: 999px;
          background: ${t.accent}; color: ${t.bg};
          box-shadow: 0 14px 34px color-mix(in srgb, ${t.accent} 32%, transparent);
          transition: transform 0.2s ease;
        }
        .fl-cta:hover { transform: translateY(-2px); }
        .fl-cta2 {
          cursor: pointer; font: inherit; font-weight: 600; font-size: 14.5px;
          padding: 13px 26px; border-radius: 999px;
          background: ${t.card}; color: ${t.ink};
          border: 1px solid ${t.border};
          transition: transform 0.2s ease;
        }
        .fl-cta2:hover { transform: translateY(-2px); }
        .fl-sectionlabel {
          font-family: ${t.fonts?.heading};
          font-size: 13px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: ${t.accent};
          margin-bottom: 18px;
        }
        .fl-h2 {
          font-family: ${t.fonts?.heading};
          font-size: clamp(24px, 3.4vw, 34px);
          font-weight: 750; letter-spacing: -0.015em; margin: 0 0 6px;
        }
        .fl-sub { color: ${t.muted}; font-size: 15px; margin-bottom: 30px; }
        .fl-overlap { margin-top: -34px; position: relative; z-index: 2; }
        .fl-mini {
          flex: 1 1 140px; padding: 22px 20px; text-align: center;
          border-radius: 24px; background: ${t.card};
          border: 1px solid ${t.border}; box-shadow: ${softShadow};
        }
        .fl-minival {
          font-family: ${t.fonts?.heading}; font-size: 30px; font-weight: 750;
          color: ${t.accent};
        }
        .fl-minilabel { font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: ${t.muted}; margin-top: 4px; }
        .fl-proj {
          max-width: 86%;
          border-radius: 28px;
          background: ${t.card};
          border: 1px solid ${t.border};
          box-shadow: ${softShadow};
          padding: 30px 30px;
        }
        .fl-proj.alt { margin-left: auto; }
        .fl-projtitle { font-family: ${t.fonts?.heading}; font-size: 21px; font-weight: 700; margin: 0 0 4px; }
        .fl-projdesc { color: ${t.muted}; font-size: 14.5px; line-height: 1.65; }
        .fl-badge {
          display: inline-block; font-size: 11.5px; font-weight: 700; letter-spacing: 0.06em;
          text-transform: uppercase; padding: 5px 12px; border-radius: 999px;
          background: color-mix(in srgb, ${t.accent} 12%, ${t.card});
          color: ${t.accent};
        }
        .fl-chip {
          display: inline-block; font-size: 12px; padding: 5px 13px; border-radius: 999px;
          background: ${t.bg}; border: 1px solid ${t.border}; color: ${t.muted};
        }
        .fl-link { color: ${t.accent}; font-weight: 600; font-size: 13.5px; text-decoration: none; }
        .fl-input {
          width: 100%; font: inherit; font-size: 14.5px;
          padding: 14px 16px; border-radius: 16px;
          border: 1px solid ${t.border}; background: ${t.bg}; color: ${t.ink};
          box-sizing: border-box; outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .fl-input:focus { border-color: ${t.accent}; box-shadow: 0 0 0 4px color-mix(in srgb, ${t.accent} 12%, transparent); }
        .fl-footer {
          margin-top: 80px; padding: 26px 0 8px; text-align: center;
          color: ${t.muted}; font-size: 13px;
        }
        .fl-tl { position: relative; padding-left: 26px; }
        .fl-tl::before {
          content: ''; position: absolute; left: 6px; top: 6px; bottom: 6px;
          width: 2px; border-radius: 2px;
          background: color-mix(in srgb, ${t.accent} 30%, transparent);
        }
        .fl-tlitem { position: relative; padding-bottom: 26px; }
        .fl-tlitem::before {
          content: ''; position: absolute; left: -26px; top: 6px;
          width: 12px; height: 12px; border-radius: 50%;
          background: ${t.accent};
          box-shadow: 0 0 0 4px color-mix(in srgb, ${t.accent} 15%, transparent);
        }
        @media (max-width: 768px) {
          .fl-hero { padding: 34px 24px; }
          .fl-proj { max-width: 100%; }
          .fl-proj.alt { margin-left: 0; }
          .fl-nav { max-width: 100%; flex-wrap: wrap; justify-content: center; }
          .fl-overlap { margin-top: -24px; }
        }
      `}</style>

      <div className="fl-shell">
        <nav className="fl-nav">
          <div className="fl-brand" onClick={() => onChangePage?.('home')}>{name}</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`fl-navbtn${currentPage === item.id ? ' fl-active' : ''}`}
              onClick={() => onChangePage?.(item.id)}
            >
              {item.label}
            </button>
          ))}
          {onOpenRecruiterHUD && (
            <button className="fl-scan" onClick={onOpenRecruiterHUD}>Quick Scan</button>
          )}
        </nav>

        {/* ============ HOME ============ */}
        {currentPage === 'home' && (
          <div>
            <motion.section
              className="fl-hero"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
                {hero.avatar ? (
                  <img className="fl-avatar" src={hero.avatar} alt={name} />
                ) : (
                  <div className="fl-avatar-fallback">{name.trim().charAt(0).toUpperCase() || 'Y'}</div>
                )}
                <div style={{ flex: 1, minWidth: 240 }}>
                  <h1 className="fl-h1" style={{ margin: 0 }}>{name}</h1>
                  <div className="fl-role">{role}</div>
                </div>
              </div>
              {hero.tagline && <p className="fl-tag" style={{ marginTop: 18 }}>{hero.tagline}</p>}
              {hero.location && (
                <div style={{ color: t.muted, fontSize: 13.5, marginTop: 10 }}>📍 {hero.location}</div>
              )}
              <div style={{ display: 'flex', gap: 14, marginTop: 28, flexWrap: 'wrap' }}>
                <button className="fl-cta" onClick={() => onChangePage?.('work')}>
                  {hero.ctaLabel || 'View my work'}
                </button>
                <button className="fl-cta2" onClick={() => onChangePage?.('contact')}>
                  {hero.secondaryLabel || "Let's talk"}
                </button>
              </div>
            </motion.section>

            {stats.length > 0 && (
              <div className="fl-overlap" style={{ display: 'flex', gap: 18, padding: '0 26px', flexWrap: 'wrap' }}>
                {stats.map((s, i) => (
                  <motion.div
                    key={i}
                    className="fl-mini"
                    whileHover={{ y: -6 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ transitionDelay: `${i * 60}ms` }}
                  >
                    <div className="fl-minival">{s.value}</div>
                    <div className="fl-minilabel">{s.label}</div>
                  </motion.div>
                ))}
              </div>
            )}

            <section style={{ marginTop: 56 }}>
              <div className="fl-sectionlabel">Floating Showcase</div>
              {projects.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {projects.slice(0, 3).map((p, i) => (
                    <motion.div
                      key={i}
                      className={`fl-proj${i % 2 === 1 ? ' alt' : ''}`}
                      whileHover={{ y: -6 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                        <h3 className="fl-projtitle">{p.title || 'Untitled project'}</h3>
                        {p.status && <span className="fl-badge">{p.status}</span>}
                      </div>
                      <p className="fl-projdesc">{p.description}</p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <EmptyState label="Projects will float in here soon." />
              )}
            </section>

            {skills.length > 0 && (
              <section style={{ marginTop: 56 }}>
                <div className="fl-sectionlabel">Toolkit</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
                  {skills.map((cat, i) => (
                    <motion.div key={i} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }} style={cardStyle}>
                      <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 16, marginBottom: 12 }}>{cat.label}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {(cat.items || []).map((s, j) => (
                          <span key={j} className="fl-chip">{typeof s === 'string' ? s : s?.name}</span>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ============ WORK ============ */}
        {currentPage === 'work' && (
          <div style={{ marginTop: 54 }}>
            <div className="fl-sectionlabel">Selected Work</div>
            <h2 className="fl-h2">{projectsBlock.heading || 'Work'}</h2>
            <p className="fl-sub">{projectsBlock.subheading || 'A weightless tour through my projects.'}</p>
            {projects.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {projects.map((p, i) => (
                  <motion.div
                    key={i}
                    className={`fl-proj${i % 2 === 1 ? ' alt' : ''}`}
                    whileHover={{ y: -6 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                      <h3 className="fl-projtitle">{p.title || 'Untitled project'}</h3>
                      {p.status && <span className="fl-badge">{p.status}</span>}
                    </div>
                    <p className="fl-projdesc">{p.description}</p>
                    {Array.isArray(p.highlights) && p.highlights.length > 0 && (
                      <ul style={{ color: t.muted, fontSize: 14, lineHeight: 1.7, paddingLeft: 18, margin: '12px 0' }}>
                        {p.highlights.map((h, j) => <li key={j}>{h}</li>)}
                      </ul>
                    )}
                    {Array.isArray(p.tech) && p.tech.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '14px 0' }}>
                        {p.tech.map((tech, j) => <span key={j} className="fl-chip">{tech}</span>)}
                      </div>
                    )}
                    {(p.github || p.demo) && (
                      <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
                        {p.github && <a className="fl-link" href={p.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
                        {p.demo && <a className="fl-link" href={p.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <EmptyState label="No projects yet — the air is clear up here." />
            )}
          </div>
        )}

        {/* ============ ABOUT ============ */}
        {currentPage === 'about' && (
          <div style={{ marginTop: 54 }}>
            <div className="fl-sectionlabel">About</div>
            {floatCard(
              <div>
                <h2 className="fl-h2">{aboutBlock.heading || 'About me'}</h2>
                <p style={{ color: t.muted, fontSize: 15.5, lineHeight: 1.75 }}>
                  {aboutBlock.body || 'A short story about the person behind the work.'}
                </p>
                {aboutBlock.highlight && (
                  <div style={{
                    marginTop: 18, padding: '16px 20px', borderRadius: 18,
                    background: `color-mix(in srgb, ${t.accent} 10%, ${t.card})`,
                    color: t.ink, fontSize: 15, fontWeight: 500, lineHeight: 1.6,
                  }}>
                    {aboutBlock.highlight}
                  </div>
                )}
              </div>
            )}

            {timeline.length > 0 && (
              <div className="fl-overlap">
                {floatCard(
                  <div>
                    <div className="fl-sectionlabel" style={{ marginBottom: 22 }}>Journey</div>
                    <div className="fl-tl">
                      {timeline.map((item, i) => (
                        <div key={i} className="fl-tlitem">
                          <div style={{ fontFamily: t.fonts?.mono, fontSize: 12.5, color: t.accent, fontWeight: 600 }}>{item.year}</div>
                          <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 16, margin: '3px 0 4px' }}>{item.title}</div>
                          <div style={{ color: t.muted, fontSize: 14, lineHeight: 1.65 }}>{item.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>,
                  { marginTop: 40 }
                )}
              </div>
            )}

            {books.length > 0 && (
              <section style={{ marginTop: 44 }}>
                <div className="fl-sectionlabel">Bookshelf</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 18 }}>
                  {books.map((b, i) => (
                    <motion.div key={i} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }} style={cardStyle}>
                      <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 16 }}>{b.title}</div>
                      {b.subtitle && <div style={{ color: t.muted, fontSize: 13.5, marginTop: 4 }}>{b.subtitle}</div>}
                      <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {b.genre && <span className="fl-badge">{b.genre}</span>}
                        {b.pages && <span className="fl-chip">{b.pages} pages</span>}
                      </div>
                      {b.url && <a className="fl-link" href={b.url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 12 }}>Open ↗</a>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {research.length > 0 && (
              <section style={{ marginTop: 44 }}>
                <div className="fl-sectionlabel">Research</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {research.map((r, i) => (
                    <motion.div key={i} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }} style={{ ...cardStyle, padding: '24px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 15.5 }}>{r.title}</div>
                        <div style={{ color: t.muted, fontSize: 13, marginTop: 4 }}>{r.venue}{r.type ? ` · ${r.type}` : ''}</div>
                      </div>
                      {r.url && <a className="fl-link" href={r.url} target="_blank" rel="noreferrer">Paper ↗</a>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {testimonials.length > 0 && (
              <section style={{ marginTop: 44 }}>
                <div className="fl-sectionlabel">Kind Words</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
                  {testimonials.map((q, i) => (
                    <motion.div key={i} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }} style={cardStyle}>
                      <div style={{ fontSize: 34, lineHeight: 1, color: t.accent, fontFamily: t.fonts?.heading }}>“</div>
                      <p style={{ color: t.ink, fontSize: 14.5, lineHeight: 1.7, margin: '6px 0 14px' }}>{q.quote || q.text}</p>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{q.author || q.name}</div>
                      {q.role && <div style={{ color: t.muted, fontSize: 12.5 }}>{q.role}</div>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ============ CONTACT ============ */}
        {currentPage === 'contact' && (
          <div style={{ marginTop: 54 }}>
            <div className="fl-sectionlabel">Contact</div>
            <h2 className="fl-h2">{contactBlock.heading || "Let's connect"}</h2>
            <p className="fl-sub">{contactBlock.body || 'Drop a message — it will land softly.'}</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 22, alignItems: 'start' }}>
              {floatCard(
                <div>
                  <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 17, marginBottom: 16 }}>Channels</div>
                  {hero.email && (
                    <a className="fl-link" href={`mailto:${hero.email}`} style={{ display: 'block', marginBottom: 14, fontSize: 14.5 }}>{hero.email}</a>
                  )}
                  {contactBlock.email && contactBlock.email !== hero.email && (
                    <a className="fl-link" href={`mailto:${contactBlock.email}`} style={{ display: 'block', marginBottom: 14, fontSize: 14.5 }}>{contactBlock.email}</a>
                  )}
                  {links.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {links.map((l, i) => (
                        <a key={i} className="fl-link" href={l.url} target="_blank" rel="noreferrer">{l.label || 'Link'} ↗</a>
                      ))}
                    </div>
                  ) : (
                    !hero.email && !contactBlock.email && <EmptyState label="No channels added yet." />
                  )}
                </div>
              )}

              {floatCard(
                formSent ? (
                  <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                    <div style={{ fontSize: 38 }}>☁️</div>
                    <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 18, marginTop: 10 }}>Message sent!</div>
                    <p style={{ color: t.muted, fontSize: 14, marginTop: 8 }}>Thanks for reaching out — I will float back to you soon.</p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit}>
                    <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 17, marginBottom: 16 }}>Send a message</div>
                    <input className="fl-input" placeholder="Your name" value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ marginBottom: 12 }} />
                    <input className="fl-input" type="email" placeholder="Your email" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })} style={{ marginBottom: 12 }} />
                    <textarea className="fl-input" rows={4} placeholder="Your message" value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })} style={{ marginBottom: 12, resize: 'vertical' }} />
                    {formError && <div style={{ color: '#e5484d', fontSize: 13, marginBottom: 10 }}>{formError}</div>}
                    <button type="submit" className="fl-cta" style={{ width: '100%' }}>Send message</button>
                  </form>
                )
              )}
            </div>
          </div>
        )}

        <footer className="fl-footer">
          © 2026 {hero.name || 'Portfolio'}{!isPro && ' · Made with Careerfolio ✦'}
        </footer>
      </div>
    </div>
  );
}
