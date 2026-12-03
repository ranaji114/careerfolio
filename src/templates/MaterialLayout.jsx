import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

const ELEVATION_1 = '0 1px 3px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.08)';
const ELEVATION_2 = '0 2px 6px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.12)';

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.4, ease: 'easeOut' },
};

export default function MaterialLayout({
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
  const email = hero.email || contactBlock.email || '';
  const brand = hero.name || 'Portfolio';
  const current = page || 'home';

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

  const goto = (p) => { if (onChangePage) onChangePage(p); };

  const headingFont = `Roboto, ${t.fonts?.heading || 'sans-serif'}`;
  const bodyFont = `Roboto, ${t.fonts?.body || 'sans-serif'}`;

  const card = {
    background: t.card,
    borderRadius: 12,
    boxShadow: ELEVATION_1,
  };

  const SectionHead = ({ overline, title, sub }) => (
    <div style={{ marginBottom: 32 }}>
      {overline ? (
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: t.accent, marginBottom: 8 }}>
          {overline}
        </div>
      ) : null}
      <h2 style={{ margin: 0, fontFamily: headingFont, fontSize: 'clamp(1.6rem, 3.2vw, 2.2rem)', fontWeight: 500, color: t.ink, letterSpacing: '-0.01em' }}>
        {title}
      </h2>
      {sub ? (
        <p style={{ margin: '10px 0 0', color: t.muted, fontSize: 15, maxWidth: 580, lineHeight: 1.65 }}>{sub}</p>
      ) : null}
    </div>
  );

  const Empty = ({ children }) => (
    <div style={{ ...card, padding: 36, textAlign: 'center', border: `1px dashed ${t.border}` }}>
      <p style={{ margin: 0, color: t.muted, fontSize: 14 }}>{children}</p>
    </div>
  );

  const Chip = ({ children, filled }) => (
    <span
      className="mat-chip"
      style={{
        fontSize: 12,
        fontWeight: 500,
        padding: '6px 14px',
        borderRadius: 999,
        letterSpacing: '0.02em',
        color: filled ? t.accent : t.muted,
        background: filled ? `color-mix(in srgb, ${t.accent} 12%, transparent)` : t.card,
        border: `1px solid ${filled ? `color-mix(in srgb, ${t.accent} 35%, transparent)` : t.border}`,
      }}
    >
      {children}
    </span>
  );

  const FilledButton = ({ children, onClick, href }) => {
    const style = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      fontFamily: bodyFont,
      fontSize: 14,
      fontWeight: 600,
      padding: '12px 28px',
      borderRadius: 20,
      background: t.accent,
      color: t.bg,
      border: 'none',
      boxShadow: ELEVATION_1,
      cursor: 'pointer',
      textDecoration: 'none',
    };
    return href ? (
      <a href={href} className="mat-btn" style={style}>{children}</a>
    ) : (
      <button type="button" onClick={onClick} className="mat-btn" style={style}>{children}</button>
    );
  };

  const OutlinedButton = ({ children, onClick, href }) => {
    const style = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      fontFamily: bodyFont,
      fontSize: 14,
      fontWeight: 600,
      padding: '12px 28px',
      borderRadius: 20,
      background: 'transparent',
      color: t.accent,
      border: `1px solid ${t.accent}`,
      cursor: 'pointer',
      textDecoration: 'none',
    };
    return href ? (
      <a href={href} className="mat-btn" style={style}>{children}</a>
    ) : (
      <button type="button" onClick={onClick} className="mat-btn" style={style}>{children}</button>
    );
  };

  const ProjectCard = ({ project }) => (
    <motion.article {...fadeUp} className="mat-card-hover" style={{ ...card, padding: 24, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: ELEVATION_1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        {project.tag ? (
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: t.accent }}>{project.tag}</div>
        ) : <span />}
        {project.status ? <Chip filled>{project.status}</Chip> : null}
      </div>
      <h3 style={{ margin: 0, fontFamily: headingFont, fontSize: 21, fontWeight: 500, color: t.ink }}>{project.title || 'Untitled project'}</h3>
      {project.description ? (
        <p style={{ margin: 0, color: t.muted, fontSize: 14, lineHeight: 1.7 }}>{project.description}</p>
      ) : null}
      {project.highlights && project.highlights.length ? (
        <ul style={{ margin: 0, paddingLeft: 20, color: t.muted, fontSize: 13, lineHeight: 1.75 }}>
          {project.highlights.slice(0, 3).map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
      ) : null}
      {project.tech && project.tech.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
          {project.tech.map((tech, i) => (
            <Chip key={i}>{tech}</Chip>
          ))}
        </div>
      ) : null}
      {project.github || project.demo ? (
        <div style={{ display: 'flex', gap: 12, marginTop: 'auto', paddingTop: 12 }}>
          {project.github ? (
            <a href={project.github} target="_blank" rel="noreferrer" className="mat-btn" style={{ fontSize: 13, fontWeight: 600, color: t.accent, textDecoration: 'none', padding: '8px 18px', borderRadius: 20, border: `1px solid ${t.accent}` }}>
              GitHub
            </a>
          ) : null}
          {project.demo ? (
            <a href={project.demo} target="_blank" rel="noreferrer" className="mat-btn" style={{ fontSize: 13, fontWeight: 600, color: '#fff', background: t.accent, textDecoration: 'none', padding: '8px 18px', borderRadius: 20, boxShadow: ELEVATION_1 }}>
              Live demo
            </a>
          ) : null}
        </div>
      ) : null}
    </motion.article>
  );

  const ProjectsGrid = ({ limit }) => {
    const shown = typeof limit === 'number' ? projects.slice(0, limit) : projects;
    if (!shown.length) return <Empty>No projects published yet.</Empty>;
    return (
      <div className="mat-grid">
        {shown.map((p, i) => (
          <ProjectCard key={p.id || p.title || i} project={p} />
        ))}
      </div>
    );
  };

  const SkillsGroups = () => {
    if (!skills.length) return <Empty>No skills listed yet.</Empty>;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {skills.map((cat, ci) => (
          <motion.div {...fadeUp} key={cat.label || ci} style={{ ...card, padding: '20px 24px', boxShadow: ELEVATION_1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: t.accent, marginBottom: 14 }}>
              {cat.label || 'Skills'}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {(cat.items || []).map((item, ii) => (
                <Chip key={item + ii}>{item}</Chip>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderHome = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 72 }}>
      <motion.section {...fadeUp} style={{ ...card, borderRadius: 16, padding: 'clamp(28px, 5vw, 56px)', boxShadow: ELEVATION_1, overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, ${t.accent}, color-mix(in srgb, ${t.accent} 40%, transparent))` }} />
        {hero.avatar ? (
          <img
            src={hero.avatar}
            alt={name}
            style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', marginBottom: 24, boxShadow: ELEVATION_2, border: `3px solid ${t.card}` }}
          />
        ) : null}
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: t.accent, marginBottom: 12 }}>
          {hero.location || 'Portfolio'}
        </div>
        <h1 style={{ margin: 0, fontFamily: headingFont, fontSize: 'clamp(2.4rem, 6.5vw, 4.2rem)', fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.1, color: t.ink }}>
          {name}
        </h1>
        <p style={{ margin: '16px 0 0', fontFamily: headingFont, fontSize: 'clamp(1.05rem, 2.2vw, 1.35rem)', fontWeight: 400, color: t.muted }}>
          {role}
        </p>
        {hero.tagline ? (
          <p style={{ margin: '12px 0 0', color: t.muted, fontSize: 15, maxWidth: 620, lineHeight: 1.7 }}>{hero.tagline}</p>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 32 }}>
          <FilledButton onClick={() => goto('work')}>{hero.ctaLabel || 'View my work'}</FilledButton>
          {email ? (
            <OutlinedButton href={`mailto:${email}`}>{hero.secondaryLabel || 'Get in touch'}</OutlinedButton>
          ) : (
            <OutlinedButton onClick={() => goto('contact')}>{hero.secondaryLabel || 'Get in touch'}</OutlinedButton>
          )}
        </div>
      </motion.section>

      {stats.length ? (
        <motion.div {...fadeUp} className="mat-stats" style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(stats.length, 3)}, minmax(0, 1fr))`, gap: 16 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ ...card, padding: '24px 24px', textAlign: 'center', boxShadow: ELEVATION_1 }}>
              <div style={{ fontFamily: headingFont, fontSize: 34, fontWeight: 500, color: t.accent }}>{s.value}</div>
              <div style={{ marginTop: 6, fontSize: 13, color: t.muted, letterSpacing: '0.04em' }}>{s.label}</div>
            </div>
          ))}
        </motion.div>
      ) : null}

      <motion.section {...fadeUp}>
        <SectionHead overline="Featured" title={projectsBlock.heading || 'Selected Work'} sub={projectsBlock.subheading} />
        <ProjectsGrid limit={2} />
        {projects.length > 2 ? (
          <div style={{ marginTop: 24 }}>
            <OutlinedButton onClick={() => goto('work')}>View all work →</OutlinedButton>
          </div>
        ) : null}
      </motion.section>

      <motion.section {...fadeUp}>
        <SectionHead overline="Expertise" title={skillsBlock.heading || 'Toolkit'} />
        <SkillsGroups />
      </motion.section>
    </div>
  );

  const renderWork = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
      <motion.div {...fadeUp}>
        <SectionHead overline="Portfolio" title={projectsBlock.heading || 'Work'} sub={projectsBlock.subheading} />
      </motion.div>
      <ProjectsGrid />
    </div>
  );

  const renderAbout = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 64 }}>
      <motion.section {...fadeUp} style={{ ...card, borderRadius: 16, padding: 'clamp(26px, 5vw, 48px)', boxShadow: ELEVATION_1 }}>
        <SectionHead overline="Profile" title={aboutBlock.heading || 'About me'} />
        {aboutBlock.body ? (
          <p style={{ margin: 0, color: t.muted, fontSize: 'clamp(1rem, 1.8vw, 1.12rem)', lineHeight: 1.85, maxWidth: 760 }}>
            {aboutBlock.body}
          </p>
        ) : null}
        {aboutBlock.highlight ? (
          <div
            style={{
              marginTop: 28,
              padding: '20px 26px',
              borderRadius: 12,
              background: `color-mix(in srgb, ${t.accent} 12%, ${t.card})`,
              border: `1px solid color-mix(in srgb, ${t.accent} 30%, transparent)`,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: t.accent, marginBottom: 8 }}>
              Guiding principle
            </div>
            <p style={{ margin: 0, fontFamily: headingFont, fontSize: 'clamp(1.05rem, 2vw, 1.3rem)', fontWeight: 400, color: t.ink, lineHeight: 1.55 }}>
              {aboutBlock.highlight}
            </p>
          </div>
        ) : null}
      </motion.section>

      {timeline.length ? (
        <motion.section {...fadeUp}>
          <SectionHead overline="Path" title={timelineBlock.heading || 'Journey'} />
          <div style={{ ...card, padding: '28px 32px', boxShadow: ELEVATION_1 }}>
            {timeline.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 24, position: 'relative', paddingBottom: i === timeline.length - 1 ? 0 : 32 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: t.accent, marginTop: 6, boxShadow: `0 0 0 4px color-mix(in srgb, ${t.accent} 18%, transparent)` }} />
                  {i < timeline.length - 1 ? <span style={{ width: 2, flex: 1, background: t.border, marginTop: 6 }} /> : null}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', color: t.accent }}>{item.year}</div>
                  <h3 style={{ margin: '4px 0 0', fontFamily: headingFont, fontSize: 18, fontWeight: 500, color: t.ink }}>{item.title}</h3>
                  {item.description ? (
                    <p style={{ margin: '6px 0 0', color: t.muted, fontSize: 14, lineHeight: 1.7, maxWidth: 640 }}>{item.description}</p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      ) : null}

      {books.length ? (
        <motion.section {...fadeUp}>
          <SectionHead overline="Library" title={booksBlock.heading || 'Books'} sub={booksBlock.subheading} />
          <div className="mat-grid">
            {books.map((b, i) => (
              <div key={i} className="mat-card-hover" style={{ ...card, padding: 24, boxShadow: ELEVATION_1 }}>
                <Chip filled>{b.genre || 'Book'}</Chip>
                <h3 style={{ margin: '14px 0 0', fontFamily: headingFont, fontSize: 18, fontWeight: 500, color: t.ink }}>{b.title}</h3>
                {b.subtitle ? <p style={{ margin: '8px 0 0', color: t.muted, fontSize: 13, lineHeight: 1.65 }}>{b.subtitle}</p> : null}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
                  <span style={{ fontSize: 12, color: t.muted }}>{b.pages || ''}</span>
                  {b.url ? (
                    <a href={b.url} target="_blank" rel="noreferrer" className="mat-btn" style={{ fontSize: 13, fontWeight: 600, color: t.accent, textDecoration: 'none' }}>
                      View →
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      ) : null}

      {research.length ? (
        <motion.section {...fadeUp}>
          <SectionHead overline="Papers" title={researchBlock.heading || 'Research'} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {research.map((r, i) => (
              <div key={i} className="mat-card-hover" style={{ ...card, padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 18, flexWrap: 'wrap', boxShadow: ELEVATION_1 }}>
                <div>
                  <h3 style={{ margin: 0, fontFamily: headingFont, fontSize: 16, fontWeight: 500, color: t.ink }}>{r.title}</h3>
                  <div style={{ marginTop: 6, fontSize: 13, color: t.muted }}>{[r.venue, r.type].filter(Boolean).join(' · ')}</div>
                </div>
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noreferrer" className="mat-btn" style={{ fontSize: 13, fontWeight: 600, color: t.accent, textDecoration: 'none', padding: '8px 20px', borderRadius: 20, border: `1px solid ${t.accent}` }}>
                    Read
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </motion.section>
      ) : null}

      {testimonials.length ? (
        <motion.section {...fadeUp}>
          <SectionHead overline="Voices" title={testimonialsBlock.heading || 'Testimonials'} />
          <div className="mat-grid">
            {testimonials.map((tm, i) => (
              <div key={i} style={{ ...card, padding: 24, boxShadow: ELEVATION_1 }}>
                <div style={{ fontSize: 28, lineHeight: 1, color: t.accent, fontFamily: headingFont }}>“</div>
                <p style={{ margin: '8px 0 0', color: t.ink, fontSize: 14, lineHeight: 1.75 }}>{tm.quote || tm.text}</p>
                <div style={{ marginTop: 16, fontSize: 13, color: t.muted }}>
                  <strong style={{ color: t.ink }}>{tm.author || tm.name}</strong>
                  {tm.role ? ` · ${tm.role}` : ''}
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      ) : null}
    </div>
  );

  const renderContact = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <motion.section {...fadeUp} style={{ ...card, borderRadius: 16, padding: 'clamp(26px, 5vw, 48px)', boxShadow: ELEVATION_1 }}>
        <SectionHead overline="Get in touch" title={contactBlock.heading || 'Let’s connect'} sub={contactBlock.body} />
        {email ? (
          <div style={{ marginTop: 8, marginBottom: links.length ? 24 : 0 }}>
            <FilledButton href={`mailto:${email}`}>✉ &nbsp;{email}</FilledButton>
          </div>
        ) : null}
        {links.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {links.map((l, i) => (
              <OutlinedButton key={i} href={l.url}>{l.label} ↗</OutlinedButton>
            ))}
          </div>
        ) : null}
      </motion.section>

      <motion.section {...fadeUp} style={{ ...card, borderRadius: 16, padding: 'clamp(26px, 5vw, 48px)', boxShadow: ELEVATION_1 }}>
        <SectionHead overline="Direct line" title="Send a message" />
        {formSent ? (
          <div
            style={{
              padding: '18px 24px',
              borderRadius: 12,
              background: `color-mix(in srgb, ${t.accent} 12%, ${t.card})`,
              border: `1px solid color-mix(in srgb, ${t.accent} 30%, transparent)`,
              color: t.ink,
              fontSize: 14,
            }}
          >
            ✓ Message sent — thank you! I’ll get back to you soon.
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="mat-form-row">
              <input
                className="mat-input"
                type="text"
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <input
                className="mat-input"
                type="email"
                placeholder="Your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <textarea
              className="mat-input"
              placeholder="Your message"
              rows={5}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              style={{ resize: 'vertical' }}
            />
            {formError ? (
              <p style={{ margin: 0, color: '#d32f2f', fontSize: 13, fontWeight: 500 }}>{formError}</p>
            ) : null}
            <div>
              <FilledButton>Send message</FilledButton>
            </div>
          </form>
        )}
      </motion.section>
    </div>
  );

  return (
    <div
      className={`mat-root template-${t.id}`}
      style={{
        minHeight: '100vh',
        background: t.bg,
        color: t.ink,
        fontFamily: bodyFont,
      }}
    >
      <style>{`
        .mat-btn { transition: box-shadow 0.2s ease, transform 0.12s ease, background 0.2s ease, filter 0.2s ease; }
        .mat-btn:hover { box-shadow: ${ELEVATION_2}; }
        .mat-btn:active { transform: scale(0.97); }
        .mat-card-hover:hover { box-shadow: ${ELEVATION_2} !important; transform: translateY(-2px); }
        .mat-card-hover { transition: box-shadow 0.25s ease, transform 0.25s ease; }
        .mat-chip { transition: background 0.2s ease, border-color 0.2s ease; }
        .mat-chip:hover { border-color: ${t.accent} !important; }
        .mat-navlink { background: transparent; border: none; color: inherit; font-family: inherit; font-size: 14px; font-weight: 500; padding: 8px 16px; border-radius: 20px; cursor: pointer; transition: background 0.2s ease, color 0.2s ease; }
        .mat-navlink:hover { background: color-mix(in srgb, ${t.accent} 10%, transparent); }
        .mat-navlink--active { background: color-mix(in srgb, ${t.accent} 16%, transparent) !important; color: ${t.accent} !important; font-weight: 700; }
        .mat-iconbtn { width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: transparent; border: none; color: inherit; font-size: 17px; cursor: pointer; transition: background 0.2s ease; }
        .mat-iconbtn:hover { background: color-mix(in srgb, ${t.accent} 12%, transparent); }
        .mat-input { width: 100%; box-sizing: border-box; background: color-mix(in srgb, ${t.ink} 4%, transparent); border: 1px solid ${t.border}; border-radius: 8px; padding: 14px 16px; font-family: inherit; font-size: 14px; color: inherit; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
        .mat-input:focus { outline: none; border-color: ${t.accent}; box-shadow: 0 0 0 2px color-mix(in srgb, ${t.accent} 22%, transparent); }
        .mat-input::placeholder { color: ${t.muted}; opacity: 0.7; }
        .mat-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
        .mat-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .mat-fab { position: fixed; right: 24px; bottom: 24px; z-index: 60; width: 56px; height: 56px; border-radius: 16px; border: none; background: ${t.accent}; color: #fff; font-size: 22px; cursor: pointer; box-shadow: 0 4px 10px rgba(0,0,0,0.24), 0 10px 28px rgba(0,0,0,0.2); transition: box-shadow 0.2s ease, transform 0.15s ease; display: flex; align-items: center; justify-content: center; text-decoration: none; }
        .mat-fab:hover { box-shadow: 0 8px 18px rgba(0,0,0,0.3), 0 16px 40px rgba(0,0,0,0.24); transform: translateY(-2px); }
        .mat-fab:active { transform: scale(0.95); }
        @media (max-width: 768px) {
          .mat-grid { grid-template-columns: 1fr !important; }
          .mat-form-row { grid-template-columns: 1fr; }
          .mat-navlink { padding: 6px 10px; font-size: 13px; }
          .mat-stats { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 50, background: t.card, boxShadow: ELEVATION_1 }}>
          <nav style={{ maxWidth: 1040, margin: '0 auto', padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: 64, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => goto('home')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: headingFont, fontSize: 19, fontWeight: 500, color: t.ink, padding: 0, letterSpacing: '-0.01em' }}
            >
              {brand}
            </button>
            <div className="mat-navlinks" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mat-navlink${current === item.id ? ' mat-navlink--active' : ''}`}
                  onClick={() => goto(item.id)}
                  style={{ color: current === item.id ? t.accent : t.muted }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {email ? (
                <a href={`mailto:${email}`} className="mat-iconbtn" title="Email" style={{ color: t.ink, textDecoration: 'none' }}>
                  ✉
                </a>
              ) : null}
              {onOpenRecruiterHUD ? (
                <button type="button" onClick={onOpenRecruiterHUD} className="mat-navlink" style={{ color: t.accent, border: `1px solid color-mix(in srgb, ${t.accent} 40%, transparent)`, fontWeight: 600 }}>
                  ⚡ Quick Scan
                </button>
              ) : null}
            </div>
          </nav>
        </header>

        <main style={{ flex: 1, width: '100%', maxWidth: 1040, margin: '0 auto', padding: '48px 20px 96px' }}>
          {current === 'home' ? renderHome() : null}
          {current === 'work' ? renderWork() : null}
          {current === 'about' ? renderAbout() : null}
          {current === 'contact' ? renderContact() : null}
        </main>

        <footer style={{ background: t.card, borderTop: `1px solid ${t.border}`, padding: '24px 20px' }}>
          <div style={{ maxWidth: 1040, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: 13, color: t.muted }}>
            <span>© 2026 {brand}{!isPro ? ' · Made with Careerfolio ✦' : ''}</span>
            <span style={{ letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 11, fontWeight: 700, color: t.accent }}>Material</span>
          </div>
        </footer>

        {email ? (
          <a href={`mailto:${email}`} className="mat-fab" title={`Email ${email}`} aria-label="Send email">
            ✉
          </a>
        ) : null}
      </div>
    </div>
  );
}
