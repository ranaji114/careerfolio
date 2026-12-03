import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

/* ------------------------------------------------------------------ */
/*  SwissLayout — 'swiss'                                              */
/*  International Typographic Style: strict grid with visible column   */
/*  rules, Helvetica-like headings, red accent used sparingly, 3px     */
/*  black rule at top, table-like project rows, no radii, no shadows.  */
/* ------------------------------------------------------------------ */

export default function SwissLayout({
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

  const goTo = (p) => onChangePage && onChangePage(p);
  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'work', label: 'Work' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  const idx = (i) => String(i + 1).padStart(2, '0');

  const SectionHead = ({ num, title }) => (
    <div className="sw-section-head">
      <span className="sw-index" style={{ color: t.accent }}>{num}</span>
      <h2 className="sw-h2" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{title}</h2>
    </div>
  );

  const empty = (msg) => (
    <p className="sw-empty" style={{ color: t.muted }}>{msg}</p>
  );

  /* ---------------- page bodies ---------------- */

  const renderHome = () => (
    <div>
      <section className="sw-section sw-hero">
        <div className="sw-grid-wrap">
          <div className="sw-col-8">
            <div className="sw-kicker" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>PORTFOLIO — {hero.location || 'WORLDWIDE'}</div>
            <h1 className="sw-h1" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{name}</h1>
            <p className="sw-role" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{role}</p>
            {hero.tagline ? <p className="sw-tagline" style={{ color: t.muted }}>{hero.tagline}</p> : null}
            <div className="sw-cta-row">
              <button type="button" className="sw-btn" style={{ background: t.ink, color: t.bg, fontFamily: t.fonts?.body }} onClick={() => goTo('work')}>
                {hero.ctaLabel || 'View my work'} →
              </button>
              {hero.secondaryLabel ? (
                <button type="button" className="sw-btn sw-btn-line" style={{ border: `1px solid ${t.ink}`, color: t.ink, fontFamily: t.fonts?.body }} onClick={() => goTo('contact')}>
                  {hero.secondaryLabel}
                </button>
              ) : null}
            </div>
          </div>
          <div className="sw-col-4 sw-hero-side">
            {hero.avatar ? (
              <img src={hero.avatar} alt={name} className="sw-avatar" />
            ) : (
              <div className="sw-avatar sw-avatar-ph" style={{ background: t.card, color: t.accent, fontFamily: t.fonts?.heading }}>
                {name.charAt(0).toUpperCase()}
              </div>
            )}
            {hero.email ? (
              <a href={`mailto:${hero.email}`} className="sw-side-link" style={{ color: t.ink, fontFamily: t.fonts?.mono }}>{hero.email}</a>
            ) : null}
          </div>
        </div>
        {stats.length ? (
          <div className="sw-stats">
            {stats.map((s, i) => (
              <div key={i} className="sw-stat">
                <div className="sw-stat-value" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{s.value}</div>
                <div className="sw-stat-label" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{s.label.toUpperCase()}</div>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {projects.length ? (
        <section className="sw-section">
          <SectionHead num="01" title={projectsBlock.heading || 'Selected Work'} />
          {projectsBlock.subheading ? <p className="sw-sub" style={{ color: t.muted }}>{projectsBlock.subheading}</p> : null}
          <div className="sw-table">
            {projects.map((p, i) => (
              <div key={i} className="sw-row" style={{ borderColor: t.border }}>
                <span className="sw-row-idx" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{idx(i)}</span>
                <span className="sw-row-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{p.title}</span>
                <span className="sw-row-tag" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{p.tag || '—'}</span>
                <span className="sw-row-year" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>
                  {p.status || ''}{p.tech?.length ? ` · ${p.tech[0]}` : ''}
                </span>
              </div>
            ))}
          </div>
          <div className="sw-more">
            <button type="button" className="sw-more-btn" style={{ color: t.accent }} onClick={() => goTo('work')}>
              Full project index →
            </button>
          </div>
        </section>
      ) : null}

      {skills.length ? (
        <section className="sw-section">
          <SectionHead num="02" title={skillsBlock.heading || 'Toolkit'} />
          <ul className="sw-skill-list">
            {skills.map((c, i) => (
              <li key={i} className="sw-skill-row" style={{ borderColor: t.border }}>
                <span className="sw-skill-label" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{c.label}</span>
                <span className="sw-skill-count" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{(c.items || []).length}</span>
                <span className="sw-skill-items" style={{ color: t.muted }}>{(c.items || []).join(', ') || '—'}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {testimonials.length ? (
        <section className="sw-section">
          <SectionHead num="03" title={testimonialsBlock.heading || 'Testimonials'} />
          <div className="sw-grid-2">
            {testimonials.map((tm, i) => (
              <div key={i} className="sw-tq" style={{ borderColor: t.border }}>
                <p className="sw-tq-text" style={{ color: t.ink }}>“{tm.quote || tm.text}”</p>
                <footer className="sw-tq-by" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>
                  {tm.author || tm.name}{tm.role ? ` — ${tm.role}` : ''}
                </footer>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );

  const renderWork = () => (
    <section className="sw-section sw-first">
      <SectionHead num="01" title={projectsBlock.heading || 'Work'} />
      {projects.length ? (
        <div className="sw-projects-full">
          {projects.map((p, i) => (
            <motion.article
              key={i}
              className="sw-project"
              style={{ borderBottom: `1px solid ${t.border}` }}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
            >
              <div className="sw-project-grid">
                <div className="sw-project-meta">
                  <span className="sw-row-idx" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{idx(i)}</span>
                  {p.status ? <span className="sw-status" style={{ fontFamily: t.fonts?.mono, color: t.ink }}>{p.status}</span> : null}
                </div>
                <div className="sw-project-main">
                  <h3 className="sw-project-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{p.title}</h3>
                  {p.tag ? <div className="sw-tag" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{p.tag}</div> : null}
                  {p.description ? <p className="sw-desc" style={{ color: t.muted }}>{p.description}</p> : null}
                  {p.highlights?.length ? (
                    <ul className="sw-list">
                      {p.highlights.map((h, j) => (
                        <li key={j} style={{ color: t.muted }}>{h}</li>
                      ))}
                    </ul>
                  ) : null}
                  {p.tech?.length ? (
                    <div className="sw-tech" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{p.tech.join(' / ')}</div>
                  ) : null}
                  <div className="sw-links">
                    {p.github ? <a href={p.github} target="_blank" rel="noreferrer" style={{ color: t.accent }}>GITHUB ↗</a> : null}
                    {p.demo ? <a href={p.demo} target="_blank" rel="noreferrer" style={{ color: t.accent }}>LIVE ↗</a> : null}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        empty('No projects filed under this index yet.')
      )}
    </section>
  );

  const renderAbout = () => (
    <div>
      <section className="sw-section sw-first">
        <SectionHead num="01" title={aboutBlock.heading || 'About'} />
        <div className="sw-grid-wrap">
          <div className="sw-col-8">
            {aboutBlock.body ? (
              <p className="sw-body" style={{ color: t.ink }}>{aboutBlock.body}</p>
            ) : empty('Biography pending.')}
            {aboutBlock.highlight ? (
              <p className="sw-highlight" style={{ fontFamily: t.fonts?.heading, color: t.ink, borderLeft: `3px solid ${t.accent}` }}>
                {aboutBlock.highlight}
              </p>
            ) : null}
          </div>
          <div className="sw-col-4 sw-facts">
            {hero.location ? (
              <div className="sw-fact" style={{ borderColor: t.border }}>
                <span className="sw-fact-k" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>LOCATION</span>
                <span className="sw-fact-v" style={{ color: t.ink }}>{hero.location}</span>
              </div>
            ) : null}
            {hero.email ? (
              <div className="sw-fact" style={{ borderColor: t.border }}>
                <span className="sw-fact-k" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>EMAIL</span>
                <a className="sw-fact-v" style={{ color: t.ink }} href={`mailto:${hero.email}`}>{hero.email}</a>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {timeline.length ? (
        <section className="sw-section">
          <SectionHead num="02" title={timelineBlock.heading || 'Journey'} />
          <div className="sw-table">
            {timeline.map((item, i) => (
              <div key={i} className="sw-row" style={{ borderColor: t.border }}>
                <span className="sw-row-idx" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{item.year}</span>
                <span className="sw-row-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{item.title}</span>
                <span className="sw-row-tag sw-row-tag-wide" style={{ color: t.muted }}>{item.description || '—'}</span>
                <span className="sw-row-year" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{idx(i)}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {research.length ? (
        <section className="sw-section">
          <SectionHead num="03" title={researchBlock.heading || 'Research'} />
          <div className="sw-table">
            {research.map((r, i) => (
              <div key={i} className="sw-row" style={{ borderColor: t.border }}>
                <span className="sw-row-idx" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{idx(i)}</span>
                <span className="sw-row-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>
                  {r.url ? <a href={r.url} target="_blank" rel="noreferrer" style={{ color: t.ink, textDecoration: 'none' }}>{r.title}</a> : r.title}
                </span>
                <span className="sw-row-tag" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{r.type || '—'}</span>
                <span className="sw-row-year" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{r.venue || ''}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {books.length ? (
        <section className="sw-section">
          <SectionHead num="04" title={booksBlock.heading || 'Books'} />
          <div className="sw-table">
            {books.map((b, i) => (
              <div key={i} className="sw-row" style={{ borderColor: t.border }}>
                <span className="sw-row-idx" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{idx(i)}</span>
                <span className="sw-row-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>
                  {b.url ? <a href={b.url} target="_blank" rel="noreferrer" style={{ color: t.ink, textDecoration: 'none' }}>{b.title}</a> : b.title}
                </span>
                <span className="sw-row-tag sw-row-tag-wide" style={{ color: t.muted }}>{b.subtitle || b.genre || '—'}</span>
                <span className="sw-row-year" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{b.pages || ''}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );

  const renderContact = () => (
    <section className="sw-section sw-first">
      <SectionHead num="01" title={contactBlock.heading || "Let's connect"} />
      {contactBlock.body ? <p className="sw-body" style={{ color: t.ink, maxWidth: 640 }}>{contactBlock.body}</p> : null}
      <div className="sw-grid-wrap sw-contact-grid">
        <div className="sw-col-6">
          <div className="sw-subhead" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>CHANNELS</div>
          {contactBlock.email ? (
            <a className="sw-email" href={`mailto:${contactBlock.email}`} style={{ color: t.ink, fontFamily: t.fonts?.heading, borderBottom: `2px solid ${t.accent}` }}>{contactBlock.email}</a>
          ) : null}
          <ul className="sw-link-list">
            {links.map((l, i) => (
              <li key={i} style={{ borderColor: t.border }}>
                <a href={l.url} target="_blank" rel="noreferrer" style={{ color: t.ink }}>
                  <span className="sw-row-idx" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{idx(i)}</span> {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
          {links.length === 0 ? empty('No channels listed yet.') : null}
        </div>
        <div className="sw-col-6">
          <div className="sw-subhead" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>TRANSMISSION</div>
          {formSent ? (
            <p className="sw-sent" style={{ color: t.ink }}>
              <span style={{ color: t.accent }}>→</span> Message logged. Thank you.
            </p>
          ) : (
            <form onSubmit={handleContactSubmit} className="sw-form" noValidate>
              <label className="sw-label" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>NAME</label>
              <input
                className="sw-input"
                style={{ background: 'transparent', border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <label className="sw-label" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>EMAIL</label>
              <input
                className="sw-input"
                type="email"
                style={{ background: 'transparent', border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <label className="sw-label" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>MESSAGE</label>
              <textarea
                className="sw-input sw-textarea"
                style={{ background: 'transparent', border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
              {formError ? <p className="sw-error" style={{ color: t.accent }}>{formError}</p> : null}
              <button type="submit" className="sw-btn" style={{ background: t.ink, color: t.bg, fontFamily: t.fonts?.body, alignSelf: 'flex-start' }}>
                Send message →
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );

  /* ---------------- shell ---------------- */

  return (
    <div className="sw-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .sw-root {
          background-image:
            linear-gradient(to right, ${t.border} 1px, transparent 1px);
          background-size: 12.5% 100%;
          background-position: 0 0;
        }
        .sw-toprule { height: 3px; background: ${t.ink}; }
        .sw-shell { max-width: 1160px; margin: 0 auto; padding: 0 28px; }
        .sw-nav {
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          padding: 18px 0; flex-wrap: wrap; border-bottom: 1px solid ${t.border};
        }
        .sw-brand {
          font-size: 16px; font-weight: 800; letter-spacing: -0.01em; text-transform: uppercase;
          background: none; border: none; cursor: pointer; color: inherit; font-family: inherit; padding: 0;
        }
        .sw-nav-right { display: flex; align-items: center; gap: 2px; flex-wrap: wrap; }
        .sw-navbtn {
          background: transparent; border: none; color: ${t.muted};
          padding: 8px 14px; font-size: 13px; cursor: pointer; font-family: inherit;
          text-transform: uppercase; letter-spacing: 0.08em; font-weight: 600;
          border-bottom: 2px solid transparent; transition: color 0.2s ease;
        }
        .sw-navbtn:hover { color: ${t.ink}; }
        .sw-navbtn-active { color: ${t.ink}; border-bottom-color: ${t.accent}; }
        .sw-hud {
          background: transparent; border: 1px solid ${t.accent}; color: ${t.accent};
          padding: 6px 12px; font-size: 11px; cursor: pointer; font-family: inherit;
          text-transform: uppercase; letter-spacing: 0.08em; margin-left: 10px;
        }
        .sw-h1 {
          font-size: clamp(48px, 8.5vw, 64px); line-height: 1.02; margin: 14px 0 20px;
          letter-spacing: -0.03em; font-weight: 800; text-transform: uppercase;
        }
        .sw-h2 {
          font-size: clamp(26px, 4vw, 38px); margin: 0; letter-spacing: -0.03em;
          font-weight: 800; text-transform: uppercase; line-height: 1.05;
        }
        .sw-section { padding: 64px 0; }
        .sw-first { padding-top: 40px; }
        .sw-section-head {
          display: flex; align-items: baseline; gap: 16px; margin-bottom: 28px;
          border-bottom: 3px solid ${t.ink}; padding-bottom: 12px;
        }
        .sw-index { font-size: 15px; font-weight: 700; font-family: inherit; }
        .sw-kicker { font-size: 11px; letter-spacing: 0.22em; font-weight: 700; }
        .sw-role { font-size: 19px; margin: 0 0 16px; font-weight: 600; }
        .sw-tagline { font-size: 15px; line-height: 1.7; margin: 0 0 30px; max-width: 540px; }
        .sw-grid-wrap { display: grid; grid-template-columns: 2fr 1fr; gap: 32px; }
        .sw-hero-side { display: flex; flex-direction: column; gap: 16px; align-items: flex-start; padding-top: 12px; }
        .sw-avatar { width: 140px; height: 170px; object-fit: cover; }
        .sw-avatar-ph {
          display: flex; align-items: center; justify-content: center; font-size: 56px; font-weight: 800;
        }
        .sw-side-link { font-size: 12px; text-decoration: none; word-break: break-all; }
        .sw-cta-row { display: flex; gap: 12px; flex-wrap: wrap; }
        .sw-btn {
          border: none; padding: 13px 26px; font-size: 13px; font-weight: 700; cursor: pointer;
          text-transform: uppercase; letter-spacing: 0.06em;
        }
        .sw-btn-line { background: transparent !important; }
        .sw-stats { display: flex; gap: 56px; flex-wrap: wrap; margin-top: 56px; border-top: 1px solid ${t.border}; padding-top: 32px; }
        .sw-stat-value { font-size: 44px; font-weight: 800; line-height: 1; letter-spacing: -0.03em; }
        .sw-stat-label { font-size: 10.5px; letter-spacing: 0.14em; margin-top: 8px; }
        .sw-sub { font-size: 14px; margin: -12px 0 24px; max-width: 620px; line-height: 1.6; }
        .sw-table { border-top: 1px solid ${t.border}; }
        .sw-row {
          display: grid; grid-template-columns: 56px 2.2fr 1.4fr 1fr; gap: 18px; align-items: baseline;
          padding: 18px 0; border-bottom: 1px solid;
        }
        .sw-row-idx { font-size: 12px; font-weight: 700; }
        .sw-row-title { font-size: 17px; font-weight: 700; letter-spacing: -0.01em; }
        .sw-row-tag { font-size: 12px; line-height: 1.55; }
        .sw-row-tag-wide { font-family: inherit; }
        .sw-row-year { font-size: 11px; text-align: right; letter-spacing: 0.06em; }
        .sw-more { padding: 18px 0 0; }
        .sw-more-btn { background: none; border: none; font-size: 13px; font-weight: 700; cursor: pointer; text-transform: uppercase; letter-spacing: 0.08em; padding: 0; font-family: inherit; }
        .sw-skill-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid ${t.border}; }
        .sw-skill-row {
          display: grid; grid-template-columns: 220px 48px 1fr; gap: 18px; align-items: baseline;
          padding: 16px 0; border-bottom: 1px solid;
        }
        .sw-skill-label { font-size: 15px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; }
        .sw-skill-count { font-size: 13px; font-weight: 700; text-align: right; }
        .sw-skill-items { font-size: 13px; line-height: 1.65; }
        .sw-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 40px; }
        .sw-tq { border-top: 1px solid; padding: 18px 0 8px; }
        .sw-tq-text { font-size: 15px; line-height: 1.65; margin: 0 0 10px; font-weight: 500; }
        .sw-tq-by { font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; }
        .sw-projects-full { border-top: 1px solid ${t.border}; }
        .sw-project { padding: 36px 0; }
        .sw-project-grid { display: grid; grid-template-columns: 120px 1fr; gap: 24px; }
        .sw-project-meta { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
        .sw-status { font-size: 10.5px; letter-spacing: 0.12em; font-weight: 700; }
        .sw-project-title { font-size: 24px; margin: 0 0 6px; letter-spacing: -0.02em; font-weight: 800; }
        .sw-tag { font-size: 11.5px; margin-bottom: 12px; letter-spacing: 0.06em; }
        .sw-desc { font-size: 14.5px; line-height: 1.7; margin: 0 0 14px; max-width: 640px; }
        .sw-list { list-style: none; margin: 0 0 14px; padding: 0; font-size: 13.5px; line-height: 1.8; max-width: 640px; }
        .sw-list li::before { content: '→ '; color: ${t.accent}; }
        .sw-tech { font-size: 11.5px; margin-bottom: 14px; letter-spacing: 0.04em; }
        .sw-links { display: flex; gap: 22px; font-size: 12px; font-weight: 700; }
        .sw-links a { text-decoration: none; letter-spacing: 0.1em; }
        .sw-body { font-size: 16.5px; line-height: 1.8; margin: 0 0 20px; }
        .sw-highlight { font-size: 19px; font-weight: 700; line-height: 1.5; padding: 4px 0 4px 18px; margin: 0; }
        .sw-facts { display: flex; flex-direction: column; gap: 0; }
        .sw-fact { display: flex; flex-direction: column; gap: 6px; padding: 16px 0; border-bottom: 1px solid; }
        .sw-fact-k { font-size: 10px; letter-spacing: 0.16em; }
        .sw-fact-v { font-size: 14px; font-weight: 600; text-decoration: none; word-break: break-all; }
        .sw-contact-grid { margin-top: 30px; }
        .sw-subhead { font-size: 10.5px; letter-spacing: 0.18em; font-weight: 700; margin-bottom: 18px; }
        .sw-email { display: inline-block; font-size: 22px; font-weight: 800; text-decoration: none; margin-bottom: 22px; padding-bottom: 4px; word-break: break-all; }
        .sw-link-list { list-style: none; margin: 0; padding: 0; }
        .sw-link-list li { border-bottom: 1px solid; }
        .sw-link-list a {
          display: block; padding: 14px 0; text-decoration: none; font-size: 14px; font-weight: 600;
        }
        .sw-form { display: flex; flex-direction: column; gap: 8px; }
        .sw-label { font-size: 10px; letter-spacing: 0.16em; margin-top: 10px; }
        .sw-input { padding: 12px 14px; font-size: 14px; outline: none; border-radius: 0; }
        .sw-input:focus { border-color: ${t.accent} !important; }
        .sw-textarea { min-height: 110px; resize: vertical; }
        .sw-error { font-size: 13px; margin: 4px 0 0; }
        .sw-sent { font-size: 15px; font-weight: 600; }
        .sw-empty { font-size: 14.5px; }
        .sw-footer {
          border-top: 3px solid ${t.ink}; margin-top: 40px; padding: 28px 0 48px;
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;
          font-size: 11px; color: ${t.muted}; letter-spacing: 0.12em; text-transform: uppercase;
          font-family: inherit;
        }
        @media (max-width: 768px) {
          .sw-root { background-size: 33.4% 100%; }
          .sw-shell { padding: 0 16px; }
          .sw-section { padding: 44px 0; }
          .sw-grid-wrap { grid-template-columns: 1fr; gap: 20px; }
          .sw-hero-side { flex-direction: row; align-items: center; }
          .sw-row { grid-template-columns: 44px 1fr; }
          .sw-row-tag, .sw-row-year { display: none; }
          .sw-skill-row { grid-template-columns: 1fr 40px; }
          .sw-skill-items { grid-column: 1 / -1; }
          .sw-grid-2 { grid-template-columns: 1fr; }
          .sw-project-grid { grid-template-columns: 1fr; gap: 10px; }
          .sw-stats { gap: 28px; }
          .sw-footer { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="sw-toprule" />

      <div className="sw-shell">
        <header className="sw-nav">
          <button type="button" className="sw-brand" onClick={() => goTo('home')} style={{ fontFamily: t.fonts?.heading }}>
            {hero.name || 'Portfolio'}
          </button>
          <div className="sw-nav-right">
            {navItems.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`sw-navbtn${page === n.id ? ' sw-navbtn-active' : ''}`}
                onClick={() => goTo(n.id)}
              >
                {n.label}
              </button>
            ))}
            {onOpenRecruiterHUD ? (
              <button type="button" className="sw-hud" onClick={onOpenRecruiterHUD}>Quick Scan</button>
            ) : null}
          </div>
        </header>

        <main>
          {page === 'work' ? renderWork()
            : page === 'about' ? renderAbout()
            : page === 'contact' ? renderContact()
            : renderHome()}
        </main>

        <footer className="sw-footer" style={{ fontFamily: t.fonts?.mono }}>
          <span>© 2026 {hero.name || 'Portfolio'}</span>
          <span>{!isPro ? 'Made with Careerfolio ✦' : 'CAREERFOLIO INDEX'}</span>
          <span style={{ textAlign: 'right' }}>{String(projects.length).padStart(2, '0')} PROJECTS · {String(books.length + research.length).padStart(2, '0')} PUBLICATIONS</span>
        </footer>
      </div>
    </div>
  );
}
