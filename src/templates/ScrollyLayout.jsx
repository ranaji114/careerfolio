import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

/* ------------------------------------------------------------------ */
/*  ScrollyLayout — 'scrolly'                                          */
/*  Cinematic dark scrollytelling: huge low-contrast chapter numerals, */
/*  alternating left/right chapters, thin progress rail with accent    */
/*  dots, serif headlines, generous whitespace, fade+rise reveals.     */
/* ------------------------------------------------------------------ */

const rise = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
};

export default function ScrollyLayout({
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

  const numeralBg = (accent) => (accent
    ? `linear-gradient(180deg, ${t.accent}14, ${t.accent}0a)`
    : 'transparent');

  const Chapter = ({ num, title, kicker, children }) => (
    <section className="scl-chapter">
      <motion.span {...rise} className="scl-num" style={{ fontFamily: t.fonts?.heading, backgroundImage: numeralBg(true), WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', color: 'transparent' }}>
        {num}
      </motion.span>
      <motion.div {...rise} className={`scl-body ${num === '01' || num === '05' ? 'scl-body-left' : 'scl-body-right'}`}>
        {kicker ? (
          <div className="scl-kicker" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{kicker}</div>
        ) : null}
        <h2 className="scl-h2" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{title}</h2>
        <div className="scl-rule" style={{ background: t.accent }} />
        {children}
      </motion.div>
    </section>
  );

  const empty = (msg) => (
    <p className="scl-empty" style={{ color: t.muted, fontStyle: 'italic' }}>{msg}</p>
  );

  /* ---------------- chapters ---------------- */

  const renderPrologue = () => (
    <section className="scl-prologue" id="scl-ch-0">
      <motion.div {...rise} className="scl-prologue-inner">
        {hero.avatar ? (
          <img src={hero.avatar} alt={name} className="scl-avatar" style={{ borderColor: t.accent }} />
        ) : null}
        <div className="scl-kicker" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>A SCROLLYTELLING PORTFOLIO</div>
        <h1 className="scl-h1" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{name}</h1>
        <p className="scl-role" style={{ fontFamily: t.fonts?.heading, color: t.muted }}>{role}</p>
        {hero.tagline ? <p className="scl-tagline" style={{ color: t.muted }}>{hero.tagline}</p> : null}
        {hero.location ? <p className="scl-loc" style={{ color: t.muted }}>— {hero.location}</p> : null}
        <div className="scl-cta-row">
          <motion.button
            type="button"
            className="scl-btn"
            style={{ background: t.accent, color: '#0b0d10', fontFamily: t.fonts?.body }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => goTo('work')}
          >
            {hero.ctaLabel || 'View my work'}
          </motion.button>
          {hero.secondaryLabel ? (
            <motion.button
              type="button"
              className="scl-btn scl-btn-ghost"
              style={{ border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => goTo('contact')}
            >
              {hero.secondaryLabel}
            </motion.button>
          ) : null}
        </div>
        {stats.length ? (
          <div className="scl-stats">
            {stats.map((s, i) => (
              <div key={i} className="scl-stat">
                <div className="scl-stat-value" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{s.value}</div>
                <div className="scl-stat-label" style={{ color: t.muted }}>{s.label}</div>
              </div>
            ))}
          </div>
        ) : null}
        <div className="scl-scroll-hint" style={{ color: t.muted }}>scroll to begin ↓</div>
      </motion.div>
    </section>
  );

  const renderWorkChapter = () => (
    <Chapter num="02" kicker="THE WORK" title={projectsBlock.heading || 'Selected Work'}>
      {projects.length ? (
        <div className="scl-projects">
          {projects.map((p, i) => (
            <motion.article
              key={i}
              {...rise}
              className="scl-project"
              style={{ background: t.card, borderLeft: `2px solid ${t.accent}` }}
              transition={{ duration: 0.7, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="scl-proj-head">
                <h3 className="scl-proj-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{p.title}</h3>
                {p.status ? (
                  <span className="scl-status" style={{ color: t.accent, borderColor: t.accent, fontFamily: t.fonts?.mono }}>{p.status}</span>
                ) : null}
              </div>
              {p.tag ? <div className="scl-tag" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{p.tag}</div> : null}
              {p.description ? <p className="scl-desc" style={{ color: t.muted }}>{p.description}</p> : null}
              {p.highlights?.length ? (
                <ul className="scl-list">
                  {p.highlights.map((h, j) => (
                    <li key={j} style={{ color: t.muted }}>{h}</li>
                  ))}
                </ul>
              ) : null}
              {p.tech?.length ? (
                <div className="scl-tech">
                  {p.tech.map((tech, j) => (
                    <span key={j} className="scl-pill" style={{ background: t.bg, border: `1px solid ${t.border}`, color: t.muted, fontFamily: t.fonts?.mono }}>{tech}</span>
                  ))}
                </div>
              ) : null}
              <div className="scl-links">
                {p.github ? <a href={p.github} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Source ↗</a> : null}
                {p.demo ? <a href={p.demo} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Visit ↗</a> : null}
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        empty('This chapter is still being written.')
      )}
    </Chapter>
  );

  const renderJourneyChapter = () => (
    <Chapter num="03" kicker="THE JOURNEY" title={timelineBlock.heading || 'The Journey'}>
      {timeline.length ? (
        <div className="scl-timeline">
          {timeline.map((item, i) => (
            <motion.div
              key={i}
              {...rise}
              className="scl-tl-row"
              transition={{ duration: 0.6, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="scl-tl-marker" style={{ borderColor: t.border }}>
                <span className="scl-tl-dot" style={{ background: t.accent }} />
              </div>
              <div>
                <div className="scl-tl-year" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{item.year}</div>
                <div className="scl-tl-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{item.title}</div>
                {item.description ? <div className="scl-tl-desc" style={{ color: t.muted }}>{item.description}</div> : null}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        empty('No milestones recorded — the journey continues off the page.')
      )}
      {skills.length ? (
        <div className="scl-skills">
          {skills.map((c, i) => (
            <div key={i} className="scl-skill-cat">
              <div className="scl-skill-label" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>{c.label}</div>
              <div className="scl-skill-items" style={{ color: t.muted }}>
                {(c.items || []).join(' · ')}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </Chapter>
  );

  const renderPersonChapter = () => (
    <Chapter num="04" kicker="THE PERSON" title={aboutBlock.heading || 'The Person'}>
      {aboutBlock.body ? (
        <p className="scl-body-text" style={{ color: t.muted }}>{aboutBlock.body}</p>
      ) : empty('Every character has a story — this one is pending.')}
      {aboutBlock.highlight ? (
        <p className="scl-highlight" style={{ borderLeft: `2px solid ${t.accent}`, color: t.ink, fontFamily: t.fonts?.heading }}>
          {aboutBlock.highlight}
        </p>
      ) : null}

      {research.length ? (
        <div className="scl-subhead" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>
          {researchBlock.heading || 'Research'}
        </div>
      ) : null}
      {research.map((r, i) => (
        <div key={i} className="scl-paper" style={{ borderBottom: `1px solid ${t.border}` }}>
          {r.type ? <div className="scl-tag" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{r.type}</div> : null}
          <div className="scl-paper-title" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>{r.title}</div>
          <div className="scl-links">
            {r.venue ? <span style={{ color: t.muted }}>{r.venue}</span> : null}
            {r.url ? <a href={r.url} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Read ↗</a> : null}
          </div>
        </div>
      ))}

      {books.length ? (
        <div className="scl-subhead" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>
          {booksBlock.heading || 'Books'}
        </div>
      ) : null}
      <div className="scl-books">
        {books.map((b, i) => (
          <motion.div
            key={i}
            {...rise}
            className="scl-book"
            style={{ background: t.card, border: `1px solid ${t.border}` }}
            transition={{ duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="scl-book-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{b.title}</div>
            {b.subtitle ? <div className="scl-book-sub" style={{ color: t.muted }}>{b.subtitle}</div> : null}
            <div className="scl-book-meta" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>
              {[b.genre, b.pages].filter(Boolean).join(' — ')}
            </div>
            {b.url ? <a href={b.url} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Find it ↗</a> : null}
          </motion.div>
        ))}
      </div>

      {testimonials.length ? (
        <div className="scl-testimonials">
          {testimonials.map((tm, i) => (
            <blockquote key={i} className="scl-tq" style={{ borderLeft: `2px solid ${t.accent}` }}>
              <p style={{ color: t.ink, fontFamily: t.fonts?.heading }}>“{tm.quote || tm.text}”</p>
              <footer style={{ color: t.muted }}>
                {tm.author || tm.name}{tm.role ? ` — ${tm.role}` : ''}
              </footer>
            </blockquote>
          ))}
        </div>
      ) : null}
    </Chapter>
  );

  const renderEpilogue = () => (
    <Chapter num="05" kicker="EPILOGUE" title={contactBlock.heading || "Let's write the next chapter"}>
      {contactBlock.body ? <p className="scl-body-text" style={{ color: t.muted }}>{contactBlock.body}</p> : null}
      {contactBlock.email ? (
        <a className="scl-email" href={`mailto:${contactBlock.email}`} style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{contactBlock.email}</a>
      ) : null}
      {links.length ? (
        <div className="scl-links scl-links-row">
          {links.map((l, i) => (
            <a key={i} href={l.url} target="_blank" rel="noreferrer" style={{ color: t.ink, borderColor: t.border }}>{l.label} ↗</a>
          ))}
        </div>
      ) : null}
      <form onSubmit={handleContactSubmit} className="scl-form" noValidate>
        <input
          className="scl-input"
          style={{ background: t.card, border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
          placeholder="Your name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
        <input
          className="scl-input"
          type="email"
          style={{ background: t.card, border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
          placeholder="Your email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        <textarea
          className="scl-input scl-textarea"
          style={{ background: t.card, border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
          placeholder="Your message"
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
        />
        {formError ? <p className="scl-error" style={{ color: t.accent }}>{formError}</p> : null}
        <motion.button
          type="submit"
          className="scl-btn"
          style={{ background: t.accent, color: '#0b0d10', fontFamily: t.fonts?.body, alignSelf: 'flex-start' }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          Send message
        </motion.button>
        {formSent ? (
          <p className="scl-sent" style={{ color: t.accent }}>✦ Message received — the story continues.</p>
        ) : null}
      </form>
    </Chapter>
  );

  const progressDots = [
    { id: 'home', label: 'Prologue' },
    { id: 'work', label: 'The Work' },
    { id: 'about', label: 'The Journey & The Person' },
    { id: 'contact', label: 'Epilogue' },
  ];

  /* ---------------- shell ---------------- */

  return (
    <div className="scl-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .scl-root { position: relative; overflow-x: hidden; }
        .scl-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 30;
          display: flex; align-items: center; justify-content: space-between; gap: 14px;
          padding: 16px 28px; flex-wrap: wrap;
          background: color-mix(in srgb, ${t.bg} 82%, transparent);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid ${t.border};
        }
        .scl-brand {
          font-size: 17px; font-weight: 700; letter-spacing: 0.02em; background: none; border: none;
          cursor: pointer; color: inherit; font-family: inherit; padding: 0;
        }
        .scl-nav-right { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .scl-navbtn {
          background: transparent; border: none; color: ${t.muted};
          padding: 7px 12px; font-size: 13px; cursor: pointer; font-family: inherit;
          letter-spacing: 0.08em; text-transform: uppercase; transition: color 0.25s ease;
        }
        .scl-navbtn:hover { color: ${t.ink}; }
        .scl-navbtn-active { color: ${t.accent}; }
        .scl-hud {
          background: transparent; border: 1px dashed ${t.accent}; color: ${t.accent};
          border-radius: 999px; padding: 5px 11px; font-size: 11px; cursor: pointer; font-family: inherit;
          letter-spacing: 0.06em;
        }
        .scl-rail {
          position: fixed; left: 26px; top: 50%; transform: translateY(-50%); z-index: 20;
          display: flex; flex-direction: column; align-items: center; gap: 22px;
        }
        .scl-rail::before {
          content: ''; position: absolute; top: -34px; bottom: -34px; left: 50%;
          width: 1px; background: ${t.border}; transform: translateX(-50%); z-index: -1;
        }
        .scl-rail-dot {
          width: 11px; height: 11px; border-radius: 50%; cursor: pointer; padding: 0;
          border: 2px solid ${t.border}; background: transparent; transition: all 0.3s ease;
        }
        .scl-rail-dot-active { background: ${t.accent}; border-color: ${t.accent}; box-shadow: 0 0 12px ${t.accent}66; }
        .scl-rail-label {
          position: absolute; left: 22px; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase;
          color: ${t.muted}; white-space: nowrap; opacity: 0; transition: opacity 0.25s ease; pointer-events: none;
        }
        .scl-rail-dot:hover + .scl-rail-label { opacity: 1; }
        .scl-prologue {
          min-height: 100vh; display: flex; align-items: center;
          padding: 120px 24px 80px;
          position: relative;
        }
        .scl-prologue::after {
          content: '01'; position: absolute; right: 4%; top: 10%;
          font-size: clamp(160px, 28vw, 340px); font-weight: 800; line-height: 1;
          color: ${t.ink}; opacity: 0.045; pointer-events: none; letter-spacing: -0.04em;
        }
        .scl-prologue-inner { max-width: 720px; margin: 0 auto; width: 100%; }
        .scl-avatar {
          width: 92px; height: 92px; object-fit: cover; border-radius: 50%;
          border: 2px solid; margin-bottom: 26px;
        }
        .scl-h1 {
          font-size: clamp(46px, 9vw, 92px); line-height: 1.02; margin: 0 0 16px;
          letter-spacing: -0.02em; font-weight: 700;
        }
        .scl-h2 { font-size: clamp(30px, 5vw, 48px); line-height: 1.1; margin: 0 0 18px; letter-spacing: -0.015em; font-weight: 700; }
        .scl-role { font-size: 20px; margin: 0 0 14px; font-weight: 400; font-style: italic; }
        .scl-tagline { font-size: 16px; line-height: 1.7; margin: 0 0 8px; max-width: 560px; }
        .scl-loc { font-size: 13px; margin: 0 0 30px; font-style: italic; }
        .scl-cta-row { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 46px; }
        .scl-btn {
          border: none; border-radius: 999px; padding: 13px 30px; font-size: 14px; font-weight: 600;
          cursor: pointer; letter-spacing: 0.02em;
        }
        .scl-btn-ghost { background: transparent !important; }
        .scl-stats { display: flex; gap: 48px; flex-wrap: wrap; }
        .scl-stat-value { font-size: 34px; font-weight: 700; line-height: 1.1; }
        .scl-stat-label { font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; margin-top: 4px; }
        .scl-scroll-hint { margin-top: 70px; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase; }
        .scl-chapter { position: relative; padding: 120px 24px; }
        .scl-num {
          position: absolute; top: 40px; right: 6%; font-size: clamp(140px, 24vw, 300px);
          font-weight: 800; line-height: 1; pointer-events: none; letter-spacing: -0.04em; user-select: none;
        }
        .scl-chapter:nth-of-type(even) .scl-num { right: auto; left: 6%; }
        .scl-body { max-width: 640px; position: relative; z-index: 1; }
        .scl-body-right { margin-left: auto; }
        .scl-body-left { margin-right: auto; }
        .scl-kicker { font-size: 12px; letter-spacing: 0.28em; margin-bottom: 16px; font-weight: 600; }
        .scl-rule { width: 56px; height: 2px; margin-bottom: 34px; }
        .scl-projects { display: flex; flex-direction: column; gap: 20px; }
        .scl-project { border-radius: 4px; padding: 26px 28px; }
        .scl-proj-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
        .scl-proj-title { font-size: 21px; margin: 0 0 6px; font-weight: 700; }
        .scl-status {
          font-size: 10px; letter-spacing: 0.14em; border: 1px solid; padding: 3px 9px;
          border-radius: 999px; white-space: nowrap; flex-shrink: 0;
        }
        .scl-tag { font-size: 12px; margin-bottom: 10px; letter-spacing: 0.05em; }
        .scl-desc { font-size: 14.5px; line-height: 1.7; margin: 0 0 12px; }
        .scl-list { list-style: none; margin: 0 0 12px; padding: 0; font-size: 13.5px; line-height: 1.75; }
        .scl-list li::before { content: '— '; opacity: 0.6; }
        .scl-tech { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 12px; }
        .scl-pill { font-size: 11px; padding: 4px 10px; border-radius: 999px; }
        .scl-links { display: flex; gap: 18px; font-size: 13.5px; font-weight: 600; align-items: center; flex-wrap: wrap; }
        .scl-links a { text-decoration: none; }
        .scl-timeline { display: flex; flex-direction: column; }
        .scl-tl-row { display: flex; gap: 20px; padding: 16px 0; }
        .scl-tl-marker { width: 13px; display: flex; justify-content: center; flex-shrink: 0; position: relative; }
        .scl-tl-marker::before {
          content: ''; position: absolute; top: -16px; bottom: -16px; left: 50%; width: 1px;
          background: inherit; border-left: 1px solid ${t.border};
        }
        .scl-tl-row:first-child .scl-tl-marker::before { top: 6px; }
        .scl-tl-row:last-child .scl-tl-marker::before { bottom: auto; height: 22px; }
        .scl-tl-dot { width: 9px; height: 9px; border-radius: 50%; margin-top: 7px; position: relative; z-index: 1; }
        .scl-tl-year { font-size: 12px; letter-spacing: 0.12em; }
        .scl-tl-title { font-size: 17px; font-weight: 700; margin: 3px 0; }
        .scl-tl-desc { font-size: 13.5px; line-height: 1.65; }
        .scl-skills { margin-top: 40px; display: flex; flex-direction: column; gap: 14px; }
        .scl-skill-label { font-size: 14px; font-weight: 700; margin-bottom: 3px; }
        .scl-skill-items { font-size: 13px; line-height: 1.6; }
        .scl-body-text { font-size: 16px; line-height: 1.85; margin: 0 0 20px; }
        .scl-highlight {
          font-size: 19px; font-style: italic; line-height: 1.6; padding: 4px 0 4px 20px; margin: 0 0 34px;
        }
        .scl-subhead { font-size: 20px; font-weight: 700; margin: 40px 0 14px; }
        .scl-paper { padding: 16px 0; }
        .scl-paper-title { font-size: 16px; font-weight: 600; line-height: 1.5; margin: 4px 0 8px; }
        .scl-books { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .scl-book { border-radius: 4px; padding: 22px 24px; }
        .scl-book-title { font-size: 17px; font-weight: 700; margin-bottom: 6px; }
        .scl-book-sub { font-size: 13px; line-height: 1.6; margin-bottom: 10px; font-style: italic; }
        .scl-book-meta { font-size: 11px; letter-spacing: 0.06em; margin-bottom: 8px; }
        .scl-book a { font-size: 13px; text-decoration: none; font-weight: 600; }
        .scl-testimonials { margin-top: 40px; display: flex; flex-direction: column; gap: 18px; }
        .scl-tq { margin: 0; padding: 4px 0 4px 20px; }
        .scl-tq p { margin: 0 0 8px; font-size: 16px; line-height: 1.6; font-style: italic; }
        .scl-tq footer { font-size: 12.5px; letter-spacing: 0.06em; }
        .scl-email { display: inline-block; font-size: 16px; margin: 0 0 18px; text-decoration: none; word-break: break-all; }
        .scl-links-row { margin-bottom: 36px; }
        .scl-links-row a {
          font-size: 13px; text-decoration: none; border: 1px solid; border-radius: 999px;
          padding: 8px 16px; transition: all 0.25s ease;
        }
        .scl-form { display: flex; flex-direction: column; gap: 12px; max-width: 520px; }
        .scl-input { border-radius: 4px; padding: 13px 16px; font-size: 14px; outline: none; }
        .scl-input:focus { border-color: ${t.accent} !important; }
        .scl-textarea { min-height: 110px; resize: vertical; }
        .scl-error { font-size: 13px; margin: 0; }
        .scl-sent { font-size: 14px; margin: 4px 0 0; }
        .scl-empty { font-size: 14.5px; }
        .scl-footer {
          border-top: 1px solid ${t.border}; padding: 34px 28px 48px; margin-left: 0;
          display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap;
          font-size: 12.5px; color: ${t.muted}; letter-spacing: 0.04em;
        }
        @media (max-width: 768px) {
          .scl-rail { display: none; }
          .scl-nav { padding: 12px 16px; }
          .scl-prologue { padding: 110px 18px 60px; }
          .scl-chapter { padding: 90px 18px; }
          .scl-body-right { margin-left: 0; }
          .scl-num { font-size: 150px; top: 12px; }
          .scl-books { grid-template-columns: 1fr; }
          .scl-stats { gap: 28px; }
          .scl-footer { flex-direction: column; }
        }
      `}</style>

      <header className="scl-nav">
        <button type="button" className="scl-brand" onClick={() => goTo('home')} style={{ fontFamily: t.fonts?.heading }}>
          {hero.name || 'Portfolio'}
        </button>
        <div className="scl-nav-right">
          {navItems.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`scl-navbtn${page === n.id ? ' scl-navbtn-active' : ''}`}
              onClick={() => goTo(n.id)}
            >
              {n.label}
            </button>
          ))}
          {onOpenRecruiterHUD ? (
            <button type="button" className="scl-hud" onClick={onOpenRecruiterHUD}>Quick Scan</button>
          ) : null}
        </div>
      </header>

      {/* vertical progress rail */}
      <nav className="scl-rail" aria-label="Chapters">
        {progressDots.map((d) => (
          <React.Fragment key={d.id}>
            <button
              type="button"
              className={`scl-rail-dot${page === d.id ? ' scl-rail-dot-active' : ''}`}
              onClick={() => goTo(d.id)}
              aria-label={d.label}
            />
            <span className="scl-rail-label" style={{ fontFamily: t.fonts?.mono }}>{d.label}</span>
          </React.Fragment>
        ))}
      </nav>

      <main style={{ paddingTop: 64 }}>
        {page === 'work' ? (
          <div>
            {renderPrologue()}
            {renderWorkChapter()}
          </div>
        ) : page === 'about' ? (
          <div>
            {renderPrologue()}
            {renderJourneyChapter()}
            {renderPersonChapter()}
          </div>
        ) : page === 'contact' ? (
          <div>
            {renderPrologue()}
            {renderEpilogue()}
          </div>
        ) : (
          <div>
            {renderPrologue()}
            {renderWorkChapter()}
            {renderJourneyChapter()}
            {renderPersonChapter()}
            {renderEpilogue()}
          </div>
        )}
      </main>

      <footer className="scl-footer">
        <span>© 2026 {hero.name || 'Portfolio'}</span>
        <span>{!isPro ? ' · Made with Careerfolio ✦' : ''}</span>
      </footer>
    </div>
  );
}
