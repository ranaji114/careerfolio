import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.5, ease: 'easeOut' },
};

export default function GlassLayout({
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

  const glass = {
    background: 'rgba(255,255,255,0.06)',
    backdropFilter: 'blur(18px) saturate(140%)',
    WebkitBackdropFilter: 'blur(18px) saturate(140%)',
    border: '1px solid rgba(255,255,255,0.16)',
    borderRadius: '22px',
  };

  const SectionHead = ({ title, sub }) => (
    <div style={{ marginBottom: 30 }}>
      <h2 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 'clamp(1.7rem, 3.4vw, 2.4rem)', fontWeight: 700, letterSpacing: '-0.02em', color: t.ink }}>
        {title}
      </h2>
      {sub ? (
        <p style={{ margin: '10px 0 0', color: t.muted, fontSize: 16, maxWidth: 580, lineHeight: 1.6 }}>{sub}</p>
      ) : null}
      <div style={{ width: 56, height: 3, borderRadius: 999, marginTop: 16, background: `linear-gradient(90deg, ${t.accent}, transparent)` }} />
    </div>
  );

  const Empty = ({ children }) => (
    <div className="glass-empty" style={glass}>
      <p style={{ margin: 0, color: t.muted, fontSize: 15 }}>{children}</p>
    </div>
  );

  const TechChips = ({ items }) =>
    items && items.length ? (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
        {items.map((tech, i) => (
          <span key={tech + i} className="glass-chip" style={{ color: t.muted, fontSize: 12, padding: '5px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)' }}>
            {tech}
          </span>
        ))}
      </div>
    ) : null;

  const ProjectCard = ({ project }) => (
    <motion.article {...fadeUp} className="glass-card" style={{ ...glass, padding: 26, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>
          {project.tag || 'Project'}
        </span>
        {project.status ? (
          <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', color: t.muted, letterSpacing: '0.06em' }}>
            {project.status}
          </span>
        ) : null}
      </div>
      <h3 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 22, color: t.ink }}>{project.title || 'Untitled project'}</h3>
      {project.description ? (
        <p style={{ margin: 0, color: t.muted, fontSize: 15, lineHeight: 1.65 }}>{project.description}</p>
      ) : null}
      {project.highlights && project.highlights.length ? (
        <ul style={{ margin: 0, paddingLeft: 18, color: t.muted, fontSize: 14, lineHeight: 1.7 }}>
          {project.highlights.slice(0, 3).map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
      ) : null}
      <TechChips items={project.tech} />
      {project.github || project.demo ? (
        <div style={{ display: 'flex', gap: 12, marginTop: 'auto', paddingTop: 12 }}>
          {project.github ? (
            <a href={project.github} target="_blank" rel="noreferrer" className="glass-link" style={{ color: t.accent, fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
              GitHub ↗
            </a>
          ) : null}
          {project.demo ? (
            <a href={project.demo} target="_blank" rel="noreferrer" className="glass-link" style={{ color: t.ink, fontSize: 14, fontWeight: 600, textDecoration: 'none', opacity: 0.85 }}>
              Live demo ↗
            </a>
          ) : null}
        </div>
      ) : null}
    </motion.article>
  );

  const ProjectsGrid = ({ limit }) => {
    const shown = typeof limit === 'number' ? projects.slice(0, limit) : projects;
    if (!shown.length) return <Empty>No projects published yet — check back soon.</Empty>;
    return (
      <div className="glass-grid">
        {shown.map((p, i) => (
          <ProjectCard key={p.id || p.title || i} project={p} />
        ))}
      </div>
    );
  };

  const SkillsGroups = () => {
    if (!skills.length) return <Empty>No skills listed yet.</Empty>;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {skills.map((cat, ci) => (
          <motion.div {...fadeUp} key={cat.label || ci} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 12 }}>
            <span style={{ minWidth: 130, fontFamily: t.fonts?.mono || 'monospace', fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>
              {cat.label || 'Skills'}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, flex: 1 }}>
              {(cat.items || []).map((item, ii) => (
                <span key={item + ii} className="glass-chip" style={{ ...glass, borderRadius: 999, padding: '8px 18px', fontSize: 14, color: t.ink }}>
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  const StatsRow = () => {
    if (!stats.length) return null;
    return (
      <div className="glass-stats" style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {stats.map((s, i) => (
          <motion.div
            {...fadeUp}
            key={i}
            className="glass-card"
            style={{ ...glass, borderRadius: 20, padding: '20px 28px', minWidth: 150, flex: '1 1 150px' }}
          >
            <div style={{ fontFamily: t.fonts?.heading, fontSize: 32, fontWeight: 700, color: t.ink }}>{s.value}</div>
            <div style={{ marginTop: 4, fontSize: 13, color: t.muted, letterSpacing: '0.04em' }}>{s.label}</div>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderHome = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 84 }}>
      <section className="glass-hero glass-panel-lg" style={{ ...glass, borderRadius: 28, padding: 'clamp(32px, 6vw, 64px)', position: 'relative', overflow: 'hidden' }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }}>
          {hero.avatar ? (
            <img
              src={hero.avatar}
              alt={name}
              style={{ width: 84, height: 84, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.35)', marginBottom: 24, boxShadow: '0 8px 32px rgba(168,85,247,0.35)' }}
            />
          ) : null}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <span className="glass-chip" style={{ fontSize: 12, padding: '5px 14px', borderRadius: 999, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', color: t.accent, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {hero.location || 'Portfolio'}
            </span>
          </div>
          <h1
            className="glass-hero-name"
            style={{
              margin: 0,
              fontFamily: t.fonts?.heading,
              fontSize: 'clamp(2.6rem, 7.5vw, 5rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
              background: `linear-gradient(110deg, ${t.ink} 30%, ${t.accent} 75%, #ec4899 100%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              color: 'transparent',
            }}
          >
            {name}
          </h1>
          <p style={{ margin: '18px 0 0', fontFamily: t.fonts?.heading, fontSize: 'clamp(1.1rem, 2.4vw, 1.5rem)', color: t.ink, fontWeight: 500 }}>
            {role}
          </p>
          {hero.tagline ? (
            <p style={{ margin: '12px 0 0', color: t.muted, fontSize: 16, maxWidth: 620, lineHeight: 1.7 }}>{hero.tagline}</p>
          ) : null}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 34 }}>
            <button type="button" className="glass-btn glass-btn--primary" onClick={() => goto('work')} style={{ color: '#fff' }}>
              {hero.ctaLabel || 'View my work'}
            </button>
            {email ? (
              <a href={`mailto:${email}`} className="glass-btn" style={{ color: t.ink }}>
                {hero.secondaryLabel || 'Get in touch'}
              </a>
            ) : (
              <button type="button" className="glass-btn" onClick={() => goto('contact')} style={{ color: t.ink }}>
                {hero.secondaryLabel || 'Get in touch'}
              </button>
            )}
          </div>
        </motion.div>
      </section>

      {stats.length ? <StatsRow /> : null}

      <motion.section {...fadeUp}>
        <SectionHead title={projectsBlock.heading || 'Selected Work'} sub={projectsBlock.subheading} />
        <ProjectsGrid limit={2} />
        {projects.length > 2 ? (
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <button type="button" className="glass-btn" onClick={() => goto('work')} style={{ color: t.ink }}>
              View all work →
            </button>
          </div>
        ) : null}
      </motion.section>

      <motion.section {...fadeUp}>
        <SectionHead title={skillsBlock.heading || 'Toolkit'} />
        <SkillsGroups />
      </motion.section>
    </div>
  );

  const renderWork = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
      <motion.div {...fadeUp}>
        <SectionHead title={projectsBlock.heading || 'Work'} sub={projectsBlock.subheading} />
      </motion.div>
      <ProjectsGrid />
    </div>
  );

  const renderAbout = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 72 }}>
      <motion.section {...fadeUp} className="glass-about glass-panel-lg" style={{ ...glass, borderRadius: 28, padding: 'clamp(28px, 5vw, 52px)' }}>
        <h2 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', color: t.ink }}>
          {aboutBlock.heading || 'About me'}
        </h2>
        {aboutBlock.body ? (
          <p style={{ margin: '20px 0 0', color: t.muted, fontSize: 'clamp(1rem, 1.8vw, 1.15rem)', lineHeight: 1.8, maxWidth: 720 }}>
            {aboutBlock.body}
          </p>
        ) : null}
        {aboutBlock.highlight ? (
          <blockquote
            style={{
              margin: '36px 0 0',
              padding: '26px 32px',
              borderLeft: `3px solid ${t.accent}`,
              borderRadius: '0 22px 22px 0',
              background: 'rgba(255,255,255,0.05)',
              fontFamily: t.fonts?.heading,
              fontSize: 'clamp(1.25rem, 2.6vw, 1.7rem)',
              lineHeight: 1.45,
              color: t.ink,
              fontStyle: 'italic',
              boxShadow: `0 0 40px ${t.accent}22`,
            }}
          >
            “{aboutBlock.highlight}”
          </blockquote>
        ) : null}
      </motion.section>

      {timeline.length ? (
        <motion.section {...fadeUp}>
          <SectionHead title={timelineBlock.heading || 'Journey'} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0, borderLeft: '1px solid rgba(255,255,255,0.16)', paddingLeft: 28 }}>
            {timeline.map((item, i) => (
              <div key={i} style={{ position: 'relative', paddingBottom: 32 }}>
                <span style={{ position: 'absolute', left: -34, top: 6, width: 11, height: 11, borderRadius: '50%', background: t.accent, boxShadow: `0 0 14px ${t.accent}` }} />
                <div style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 13, color: t.accent, letterSpacing: '0.08em' }}>{item.year}</div>
                <h3 style={{ margin: '6px 0 0', fontFamily: t.fonts?.heading, fontSize: 19, color: t.ink }}>{item.title}</h3>
                {item.description ? (
                  <p style={{ margin: '8px 0 0', color: t.muted, fontSize: 15, lineHeight: 1.7, maxWidth: 640 }}>{item.description}</p>
                ) : null}
              </div>
            ))}
          </div>
        </motion.section>
      ) : null}

      {books.length ? (
        <motion.section {...fadeUp}>
          <SectionHead title={booksBlock.heading || 'Books'} sub={booksBlock.subheading} />
          <div className="glass-grid">
            {books.map((b, i) => (
              <div key={i} className="glass-card" style={{ ...glass, borderRadius: 20, padding: 24 }}>
                <div style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent, fontWeight: 600 }}>{b.genre || 'Book'}</div>
                <h3 style={{ margin: '10px 0 0', fontFamily: t.fonts?.heading, fontSize: 19, color: t.ink }}>{b.title}</h3>
                {b.subtitle ? <p style={{ margin: '8px 0 0', color: t.muted, fontSize: 14, lineHeight: 1.6 }}>{b.subtitle}</p> : null}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                  <span style={{ fontSize: 12, color: t.muted }}>{b.pages || ''}</span>
                  {b.url ? (
                    <a href={b.url} target="_blank" rel="noreferrer" className="glass-link" style={{ color: t.accent, fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
                      View ↗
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
          <SectionHead title={researchBlock.heading || 'Research'} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {research.map((r, i) => (
              <div key={i} className="glass-card glass-card--row" style={{ ...glass, borderRadius: 20, padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 17, color: t.ink }}>{r.title}</h3>
                  <div style={{ marginTop: 6, fontSize: 13, color: t.muted }}>{[r.venue, r.type].filter(Boolean).join(' · ')}</div>
                </div>
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noreferrer" className="glass-link" style={{ color: t.accent, fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
                    Read ↗
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </motion.section>
      ) : null}

      {testimonials.length ? (
        <motion.section {...fadeUp}>
          <SectionHead title={testimonialsBlock.heading || 'Testimonials'} />
          <div className="glass-grid">
            {testimonials.map((tm, i) => (
              <div key={i} className="glass-card" style={{ ...glass, borderRadius: 20, padding: 24 }}>
                <p style={{ margin: 0, color: t.ink, fontSize: 15, lineHeight: 1.7, fontStyle: 'italic' }}>
                  “{tm.quote || tm.text}”
                </p>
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
      <motion.section {...fadeUp} className="glass-panel-lg" style={{ ...glass, borderRadius: 28, padding: 'clamp(28px, 5vw, 52px)' }}>
        <h2 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 'clamp(1.8rem, 3.6vw, 2.6rem)', color: t.ink, letterSpacing: '-0.02em' }}>
          {contactBlock.heading || 'Let’s connect'}
        </h2>
        {contactBlock.body ? (
          <p style={{ margin: '16px 0 0', color: t.muted, fontSize: 16, lineHeight: 1.7, maxWidth: 620 }}>{contactBlock.body}</p>
        ) : null}
        {email ? (
          <div style={{ marginTop: 28 }}>
            <a href={`mailto:${email}`} className="glass-btn glass-btn--primary" style={{ color: '#fff', fontSize: 16, padding: '14px 32px' }}>
              ✉ &nbsp;{email}
            </a>
          </div>
        ) : null}
        {links.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
            {links.map((l, i) => (
              <a
                key={i}
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="glass-btn"
                style={{ color: t.ink, fontSize: 14, padding: '10px 22px' }}
              >
                {l.label} ↗
              </a>
            ))}
          </div>
        ) : null}
      </motion.section>

      <motion.section {...fadeUp} className="glass-panel-lg" style={{ ...glass, borderRadius: 28, padding: 'clamp(28px, 5vw, 52px)' }}>
        <h3 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 22, color: t.ink }}>Send a message</h3>
        {formSent ? (
          <div className="glass-chip" style={{ ...glass, marginTop: 20, padding: '18px 24px', borderRadius: 18, color: t.ink, fontSize: 15 }}>
            ✦ Message sent — thank you! I’ll get back to you soon.
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 22 }}>
            <div className="glass-form-row">
              <input
                className="glass-input"
                type="text"
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{ ...glass, borderRadius: 16, padding: '14px 18px', fontSize: 15, color: t.ink, background: 'rgba(255,255,255,0.05)' }}
              />
              <input
                className="glass-input"
                type="email"
                placeholder="Your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={{ ...glass, borderRadius: 16, padding: '14px 18px', fontSize: 15, color: t.ink, background: 'rgba(255,255,255,0.05)' }}
              />
            </div>
            <textarea
              className="glass-input"
              placeholder="Your message"
              rows={5}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              style={{ ...glass, borderRadius: 16, padding: '14px 18px', fontSize: 15, color: t.ink, background: 'rgba(255,255,255,0.05)', resize: 'vertical', fontFamily: 'inherit' }}
            />
            {formError ? (
              <p style={{ margin: 0, color: '#f472b6', fontSize: 14 }}>{formError}</p>
            ) : null}
            <div>
              <button type="submit" className="glass-btn glass-btn--primary" style={{ color: '#fff' }}>
                Send message ✦
              </button>
            </div>
          </form>
        )}
      </motion.section>
    </div>
  );

  return (
    <div
      className={`glass-root template-${t.id}`}
      style={{
        minHeight: '100vh',
        background: t.bg,
        color: t.ink,
        fontFamily: t.fonts?.body,
        position: 'relative',
        overflowX: 'hidden',
      }}
    >
      <style>{`
        .glass-blob { position: fixed; border-radius: 9999px; filter: blur(120px); opacity: 0.35; pointer-events: none; z-index: 0; }
        .glass-blob--a { width: 46vw; height: 46vw; min-width: 340px; min-height: 340px; top: -12vw; left: -10vw; background: radial-gradient(circle at 35% 35%, #a855f7, transparent 70%); animation: glass-drift-a 26s ease-in-out infinite alternate; }
        .glass-blob--b { width: 40vw; height: 40vw; min-width: 300px; min-height: 300px; top: 30vh; right: -12vw; background: radial-gradient(circle at 60% 40%, #3b82f6, transparent 70%); animation: glass-drift-b 22s ease-in-out infinite alternate; }
        .glass-blob--c { width: 34vw; height: 34vw; min-width: 260px; min-height: 260px; bottom: -8vw; left: 22vw; background: radial-gradient(circle at 50% 50%, #ec4899, transparent 70%); animation: glass-drift-c 30s ease-in-out infinite alternate; }
        @keyframes glass-drift-a { from { transform: translate(0, 0) scale(1); } to { transform: translate(6vw, 4vh) scale(1.12); } }
        @keyframes glass-drift-b { from { transform: translate(0, 0) scale(1.05); } to { transform: translate(-5vw, -6vh) scale(0.95); } }
        @keyframes glass-drift-c { from { transform: translate(0, 0) scale(0.95); } to { transform: translate(4vw, -4vh) scale(1.1); } }
        .glass-btn { transition: transform 0.25s ease, box-shadow 0.25s ease, background 0.25s ease, border-color 0.25s ease; cursor: pointer; }
        .glass-btn:hover { transform: translateY(-2px); background: rgba(255,255,255,0.14); border-color: rgba(255,255,255,0.4); box-shadow: 0 10px 36px rgba(168,85,247,0.35); }
        .glass-btn--primary:hover { box-shadow: 0 10px 44px rgba(168,85,247,0.55); }
        .glass-btn--primary { background: linear-gradient(135deg, rgba(168,85,247,0.6), rgba(59,130,246,0.6)) !important; border-color: rgba(255,255,255,0.35) !important; }
        .glass-card { transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease; }
        .glass-card:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.3); box-shadow: 0 18px 48px rgba(0,0,0,0.35), 0 0 32px rgba(168,85,247,0.18); }
        .glass-navlink { background: transparent; border: 1px solid transparent; color: inherit; padding: 8px 16px; border-radius: 999px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease; }
        .glass-navlink:hover { background: rgba(255,255,255,0.08); }
        .glass-navlink--active { background: rgba(255,255,255,0.12); border-color: rgba(255,255,255,0.28); box-shadow: 0 0 18px rgba(168,85,247,0.25); }
        .glass-input:focus { outline: none; border-color: rgba(255,255,255,0.4) !important; box-shadow: 0 0 0 3px rgba(168,85,247,0.25); }
        .glass-input::placeholder { color: rgba(255,255,255,0.35); }
        .glass-empty { padding: 36px; text-align: center; }
        .glass-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
        .glass-link:hover { text-shadow: 0 0 16px currentColor; }
        .glass-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 768px) {
          .glass-form-row { grid-template-columns: 1fr; }
          .glass-grid { grid-template-columns: 1fr !important; }
          .glass-navlink { padding: 6px 10px; font-size: 13px; }
        }
      `}</style>

      <div className="glass-blob glass-blob--a" />
      <div className="glass-blob glass-blob--b" />
      <div className="glass-blob glass-blob--c" />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <header style={{ position: 'sticky', top: 16, zIndex: 40, padding: '0 16px' }}>
          <nav
            style={{
              ...glass,
              borderRadius: 999,
              maxWidth: 1080,
              margin: '0 auto',
              padding: '10px 12px 10px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={() => goto('home')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: t.fonts?.heading, fontSize: 17, fontWeight: 700, color: t.ink, letterSpacing: '-0.01em', padding: 0 }}
            >
              {brand}
            </button>
            <div className="glass-navlinks" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`glass-navlink${current === item.id ? ' glass-navlink--active' : ''}`}
                  onClick={() => goto(item.id)}
                  style={{ color: current === item.id ? t.ink : t.muted }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {onOpenRecruiterHUD ? (
              <button
                type="button"
                onClick={onOpenRecruiterHUD}
                className="glass-navlink"
                style={{ color: t.accent, border: '1px solid rgba(255,255,255,0.2)', fontWeight: 600 }}
              >
                ⚡ Quick Scan
              </button>
            ) : null}
          </nav>
        </header>

        <main style={{ flex: 1, width: '100%', maxWidth: 1080, margin: '0 auto', padding: '56px 20px 80px' }}>
          {current === 'home' ? renderHome() : null}
          {current === 'work' ? renderWork() : null}
          {current === 'about' ? renderAbout() : null}
          {current === 'contact' ? renderContact() : null}
        </main>

        <footer
          style={{
            ...glass,
            borderRadius: '24px 24px 0 0',
            maxWidth: 1080,
            width: 'calc(100% - 32px)',
            margin: '0 auto',
            padding: '22px 28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            fontSize: 13,
            color: t.muted,
          }}
        >
          <span>© 2026 {brand}{!isPro ? ' · Made with Careerfolio ✦' : ''}</span>
          <span style={{ opacity: 0.7 }}>Designed in glass</span>
        </footer>
      </div>
    </div>
  );
}
