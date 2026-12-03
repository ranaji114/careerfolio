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
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: 'easeOut' },
};

export default function AuroraLayout({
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

  const panel = {
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(125,250,219,0.22)',
    borderRadius: '18px',
    boxShadow: '0 0 28px rgba(125,250,219,0.06), inset 0 1px 0 rgba(255,255,255,0.06)',
  };

  const SectionHead = ({ index, title, sub }) => (
    <div style={{ marginBottom: 34 }}>
      <div style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 12, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#7dfadb', marginBottom: 10 }}>
        {`◦ 0${index} — ${title}`}
      </div>
      <h2 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 'clamp(1.7rem, 3.4vw, 2.4rem)', fontWeight: 700, letterSpacing: '-0.02em', color: t.ink }}>
        {title}
      </h2>
      {sub ? (
        <p style={{ margin: '10px 0 0', color: t.muted, fontSize: 15, maxWidth: 580, lineHeight: 1.65 }}>{sub}</p>
      ) : null}
    </div>
  );

  const Empty = ({ children }) => (
    <div style={{ ...panel, padding: 36, textAlign: 'center' }}>
      <p style={{ margin: 0, color: t.muted, fontSize: 15 }}>{children}</p>
    </div>
  );

  const GlowLink = ({ href, children, primary }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="aurora-link"
      style={{
        color: primary ? '#7dfadb' : t.ink,
        fontSize: 14,
        fontWeight: 600,
        textDecoration: 'none',
        padding: '8px 18px',
        borderRadius: 999,
        border: `1px solid ${primary ? 'rgba(125,250,219,0.45)' : 'rgba(255,255,255,0.16)'}`,
        background: primary ? 'rgba(125,250,219,0.08)' : 'transparent',
        boxShadow: primary ? '0 0 18px rgba(125,250,219,0.18)' : 'none',
      }}
    >
      {children}
    </a>
  );

  const ProjectRow = ({ project }) => (
    <motion.article {...fadeUp} className="aurora-row" style={{ ...panel, padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <h3 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 22, color: t.ink, letterSpacing: '-0.01em' }}>
          {project.title || 'Untitled project'}
        </h3>
        {project.status ? (
          <span style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#7dfadb', padding: '4px 12px', borderRadius: 999, border: '1px solid rgba(125,250,219,0.35)', boxShadow: '0 0 14px rgba(125,250,219,0.15)' }}>
            {project.status}
          </span>
        ) : null}
      </div>
      {project.tag ? (
        <div style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 12, color: '#a78bfa', letterSpacing: '0.1em' }}>{project.tag}</div>
      ) : null}
      {project.description ? (
        <p style={{ margin: 0, color: t.muted, fontSize: 15, lineHeight: 1.7, maxWidth: 760 }}>{project.description}</p>
      ) : null}
      {project.highlights && project.highlights.length ? (
        <ul style={{ margin: 0, paddingLeft: 18, color: t.muted, fontSize: 14, lineHeight: 1.75 }}>
          {project.highlights.slice(0, 3).map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
      ) : null}
      {project.tech && project.tech.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {project.tech.map((tech, i) => (
            <span key={i} style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 12, color: t.muted, padding: '4px 12px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.03)' }}>
              {tech}
            </span>
          ))}
        </div>
      ) : null}
      {project.github || project.demo ? (
        <div style={{ display: 'flex', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
          {project.github ? <GlowLink href={project.github}>GitHub ↗</GlowLink> : null}
          {project.demo ? <GlowLink href={project.demo} primary>Live demo ↗</GlowLink> : null}
        </div>
      ) : null}
    </motion.article>
  );

  const ProjectsList = ({ limit }) => {
    const shown = typeof limit === 'number' ? projects.slice(0, limit) : projects;
    if (!shown.length) return <Empty>No projects published yet — the aurora is still forming.</Empty>;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {shown.map((p, i) => (
          <ProjectRow key={p.id || p.title || i} project={p} />
        ))}
      </div>
    );
  };

  const renderHome = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 96 }}>
      <section style={{ padding: 'clamp(24px, 5vw, 48px) 0 0', position: 'relative' }}>
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: 'easeOut' }}>
          {hero.avatar ? (
            <img
              src={hero.avatar}
              alt={name}
              style={{ width: 76, height: 76, borderRadius: '50%', objectFit: 'cover', border: '1px solid rgba(125,250,219,0.5)', boxShadow: '0 0 32px rgba(125,250,219,0.3)', marginBottom: 26 }}
            />
          ) : null}
          <div style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 13, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#7dfadb', marginBottom: 18 }}>
            {hero.location || '◦ Portfolio'}
          </div>
          <h1
            className="aurora-hero-title"
            style={{
              margin: 0,
              fontFamily: t.fonts?.heading,
              fontSize: 'clamp(2.5rem, 7.5vw, 4.8rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.06,
              background: 'linear-gradient(100deg, #7dfadb 5%, #8b5cf6 55%, #60a5fa 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              color: 'transparent',
            }}
          >
            {name}
          </h1>
          <p style={{ margin: '20px 0 0', fontFamily: t.fonts?.heading, fontSize: 'clamp(1.05rem, 2.2vw, 1.4rem)', color: t.ink, fontWeight: 500 }}>
            {role}
          </p>
          {hero.tagline ? (
            <p style={{ margin: '14px 0 0', color: t.muted, fontSize: 16, maxWidth: 640, lineHeight: 1.75 }}>{hero.tagline}</p>
          ) : null}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 36 }}>
            <button type="button" className="aurora-cta" onClick={() => goto('work')}>
              {hero.ctaLabel || 'View my work'} →
            </button>
            {email ? (
              <a href={`mailto:${email}`} className="aurora-cta aurora-cta--ghost" style={{ color: t.ink, textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                {hero.secondaryLabel || 'Get in touch'}
              </a>
            ) : (
              <button type="button" className="aurora-cta aurora-cta--ghost" onClick={() => goto('contact')} style={{ color: t.ink }}>
                {hero.secondaryLabel || 'Get in touch'}
              </button>
            )}
          </div>
        </motion.div>
      </section>

      {stats.length ? (
        <motion.div {...fadeUp} style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ ...panel, borderRadius: 14, padding: '18px 28px', flex: '1 1 160px' }}>
              <div style={{ fontFamily: t.fonts?.heading, fontSize: 30, fontWeight: 700, color: '#7dfadb', textShadow: '0 0 22px rgba(125,250,219,0.5)' }}>{s.value}</div>
              <div style={{ marginTop: 4, fontFamily: t.fonts?.mono || 'monospace', fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: t.muted }}>{s.label}</div>
            </div>
          ))}
        </motion.div>
      ) : null}

      <motion.section {...fadeUp}>
        <SectionHead index={1} title={projectsBlock.heading || 'Selected Work'} sub={projectsBlock.subheading} />
        <ProjectsList limit={2} />
        {projects.length > 2 ? (
          <div style={{ marginTop: 22 }}>
            <button type="button" className="aurora-cta aurora-cta--ghost" onClick={() => goto('work')} style={{ color: t.ink }}>
              All projects →
            </button>
          </div>
        ) : null}
      </motion.section>

      <motion.section {...fadeUp}>
        <SectionHead index={2} title={skillsBlock.heading || 'Toolkit'} />
        {!skills.length ? (
          <Empty>No skills listed yet.</Empty>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {skills.map((cat, ci) => (
              <div key={cat.label || ci} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 14 }}>
                <span style={{ minWidth: 130, fontFamily: t.fonts?.mono || 'monospace', fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#a78bfa' }}>
                  {cat.label || 'Skills'}
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, flex: 1 }}>
                  {(cat.items || []).map((item, ii) => (
                    <span key={item + ii} className="aurora-chip" style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 13, color: t.ink, padding: '7px 16px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.04)' }}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.section>
    </div>
  );

  const renderWork = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
      <motion.div {...fadeUp}>
        <SectionHead index={2} title={projectsBlock.heading || 'Work'} sub={projectsBlock.subheading} />
      </motion.div>
      <ProjectsList />
    </div>
  );

  const renderAbout = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 80 }}>
      <motion.section {...fadeUp} style={{ ...panel, borderRadius: 22, padding: 'clamp(28px, 5vw, 52px)' }}>
        <h2 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', color: t.ink }}>
          {aboutBlock.heading || 'About me'}
        </h2>
        {aboutBlock.body ? (
          <p style={{ margin: '20px 0 0', color: t.muted, fontSize: 'clamp(1rem, 1.8vw, 1.12rem)', lineHeight: 1.85, maxWidth: 740 }}>
            {aboutBlock.body}
          </p>
        ) : null}
        {aboutBlock.highlight ? (
          <blockquote
            style={{
              margin: '36px 0 0',
              padding: '24px 30px',
              borderLeft: '2px solid #7dfadb',
              borderRadius: '0 18px 18px 0',
              background: 'linear-gradient(90deg, rgba(125,250,219,0.07), rgba(139,92,246,0.05) 70%, transparent)',
              boxShadow: 'inset 0 0 32px rgba(125,250,219,0.05)',
              fontFamily: t.fonts?.heading,
              fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)',
              lineHeight: 1.5,
              color: t.ink,
            }}
          >
            {aboutBlock.highlight}
          </blockquote>
        ) : null}
      </motion.section>

      {timeline.length ? (
        <motion.section {...fadeUp}>
          <SectionHead index={3} title={timelineBlock.heading || 'Journey'} />
          <div className="aurora-timeline">
            {timeline.map((item, i) => (
              <div key={i} style={{ position: 'relative', paddingBottom: 34 }}>
                <span className="aurora-timeline-dot" />
                <div style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 13, color: '#7dfadb', letterSpacing: '0.14em', textShadow: '0 0 14px rgba(125,250,219,0.5)' }}>{item.year}</div>
                <h3 style={{ margin: '6px 0 0', fontFamily: t.fonts?.heading, fontSize: 19, color: t.ink }}>{item.title}</h3>
                {item.description ? (
                  <p style={{ margin: '8px 0 0', color: t.muted, fontSize: 15, lineHeight: 1.7, maxWidth: 660 }}>{item.description}</p>
                ) : null}
              </div>
            ))}
          </div>
        </motion.section>
      ) : null}

      {books.length ? (
        <motion.section {...fadeUp}>
          <SectionHead index={4} title={booksBlock.heading || 'Books'} sub={booksBlock.subheading} />
          <div className="aurora-grid">
            {books.map((b, i) => (
              <div key={i} className="aurora-hover" style={{ ...panel, borderRadius: 16, padding: 24 }}>
                <div style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#a78bfa' }}>{b.genre || 'Book'}</div>
                <h3 style={{ margin: '10px 0 0', fontFamily: t.fonts?.heading, fontSize: 19, color: t.ink }}>{b.title}</h3>
                {b.subtitle ? <p style={{ margin: '8px 0 0', color: t.muted, fontSize: 14, lineHeight: 1.6 }}>{b.subtitle}</p> : null}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                  <span style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 12, color: t.muted }}>{b.pages || ''}</span>
                  {b.url ? <GlowLink href={b.url} primary>View ↗</GlowLink> : null}
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      ) : null}

      {research.length ? (
        <motion.section {...fadeUp}>
          <SectionHead index={5} title={researchBlock.heading || 'Research'} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {research.map((r, i) => (
              <div key={i} className="aurora-hover" style={{ ...panel, borderRadius: 16, padding: '20px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 17, color: t.ink }}>{r.title}</h3>
                  <div style={{ marginTop: 6, fontFamily: t.fonts?.mono || 'monospace', fontSize: 12, color: t.muted, letterSpacing: '0.06em' }}>
                    {[r.venue, r.type].filter(Boolean).join(' · ')}
                  </div>
                </div>
                {r.url ? <GlowLink href={r.url} primary>Read ↗</GlowLink> : null}
              </div>
            ))}
          </div>
        </motion.section>
      ) : null}

      {testimonials.length ? (
        <motion.section {...fadeUp}>
          <SectionHead index={6} title={testimonialsBlock.heading || 'Testimonials'} />
          <div className="aurora-grid">
            {testimonials.map((tm, i) => (
              <div key={i} style={{ ...panel, borderRadius: 16, padding: 24 }}>
                <p style={{ margin: 0, color: t.ink, fontSize: 15, lineHeight: 1.75 }}>“{tm.quote || tm.text}”</p>
                <div style={{ marginTop: 16, fontSize: 13, color: t.muted }}>
                  <strong style={{ color: '#7dfadb' }}>{tm.author || tm.name}</strong>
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
      <motion.section {...fadeUp} style={{ ...panel, borderRadius: 22, padding: 'clamp(28px, 5vw, 52px)' }}>
        <div style={{ fontFamily: t.fonts?.mono || 'monospace', fontSize: 12, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#7dfadb', marginBottom: 12 }}>
          ◦ 07 — Signal
        </div>
        <h2 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 'clamp(1.8rem, 3.6vw, 2.6rem)', color: t.ink, letterSpacing: '-0.02em' }}>
          {contactBlock.heading || 'Let’s connect'}
        </h2>
        {contactBlock.body ? (
          <p style={{ margin: '16px 0 0', color: t.muted, fontSize: 16, lineHeight: 1.75, maxWidth: 640 }}>{contactBlock.body}</p>
        ) : null}
        {email ? (
          <div style={{ marginTop: 28 }}>
            <a href={`mailto:${email}`} className="aurora-cta" style={{ textDecoration: 'none', display: 'inline-block' }}>
              ✉ &nbsp;{email}
            </a>
          </div>
        ) : null}
        {links.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22 }}>
            {links.map((l, i) => (
              <GlowLink key={i} href={l.url}>{l.label} ↗</GlowLink>
            ))}
          </div>
        ) : null}
      </motion.section>

      <motion.section {...fadeUp} style={{ ...panel, borderRadius: 22, padding: 'clamp(28px, 5vw, 52px)' }}>
        <h3 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 22, color: t.ink }}>Transmit a message</h3>
        {formSent ? (
          <div style={{ marginTop: 20, padding: '18px 24px', borderRadius: 14, border: '1px solid rgba(125,250,219,0.4)', background: 'rgba(125,250,219,0.06)', boxShadow: '0 0 24px rgba(125,250,219,0.15)', color: t.ink, fontSize: 15 }}>
            ✦ Signal received — thank you. I’ll respond soon.
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 22 }}>
            <div className="aurora-form-row">
              <input
                className="aurora-input"
                type="text"
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <input
                className="aurora-input"
                type="email"
                placeholder="Your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <textarea
              className="aurora-input"
              placeholder="Your message"
              rows={5}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
            {formError ? (
              <p style={{ margin: 0, color: '#fca5a5', fontSize: 14 }}>{formError}</p>
            ) : null}
            <div>
              <button type="submit" className="aurora-cta">Send message ✦</button>
            </div>
          </form>
        )}
      </motion.section>
    </div>
  );

  return (
    <div
      className={`aurora-root template-${t.id}`}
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
        .aurora-blob { position: fixed; border-radius: 9999px; pointer-events: none; z-index: 0; filter: blur(70px); will-change: transform; }
        .aurora-blob--teal { width: 52vw; height: 52vw; min-width: 380px; min-height: 380px; top: -18vw; left: -8vw; background: radial-gradient(circle at 40% 40%, rgba(125,250,219,0.5), rgba(125,250,219,0.12) 45%, transparent 70%); animation: aurora-drift-1 24s ease-in-out infinite alternate; }
        .aurora-blob--violet { width: 46vw; height: 46vw; min-width: 340px; min-height: 340px; top: 24vh; right: -14vw; background: radial-gradient(circle at 55% 45%, rgba(139,92,246,0.45), rgba(139,92,246,0.1) 48%, transparent 72%); animation: aurora-drift-2 30s ease-in-out infinite alternate; }
        .aurora-blob--blue { width: 40vw; height: 40vw; min-width: 300px; min-height: 300px; bottom: -14vw; left: 18vw; background: conic-gradient(from 120deg at 50% 50%, rgba(96,165,250,0.35), rgba(125,250,219,0.14), rgba(139,92,246,0.3), rgba(96,165,250,0.35)); animation: aurora-drift-3 19s ease-in-out infinite alternate; }
        @keyframes aurora-drift-1 { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(7vw, 6vh) scale(1.14); } 100% { transform: translate(2vw, 12vh) scale(0.96); } }
        @keyframes aurora-drift-2 { 0% { transform: translate(0, 0) scale(1.05); } 50% { transform: translate(-6vw, -8vh) scale(0.92); } 100% { transform: translate(-3vw, 4vh) scale(1.1); } }
        @keyframes aurora-drift-3 { 0% { transform: translate(0, 0) rotate(0deg) scale(0.95); } 100% { transform: translate(5vw, -6vh) rotate(28deg) scale(1.12); } }
        .aurora-cta { display: inline-flex; align-items: center; gap: 8px; background: linear-gradient(100deg, rgba(125,250,219,0.16), rgba(139,92,246,0.2)); color: #7dfadb; border: 1px solid rgba(125,250,219,0.45); border-radius: 999px; padding: 13px 30px; font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: 0 0 24px rgba(125,250,219,0.16), inset 0 0 18px rgba(125,250,219,0.05); transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease; text-decoration: none; }
        .aurora-cta:hover { transform: translateY(-2px); border-color: rgba(125,250,219,0.8); box-shadow: 0 0 42px rgba(125,250,219,0.35), inset 0 0 24px rgba(125,250,219,0.08); }
        .aurora-cta--ghost { background: transparent; border-color: rgba(255,255,255,0.18); color: inherit; box-shadow: none; }
        .aurora-cta--ghost:hover { border-color: rgba(255,255,255,0.4); box-shadow: 0 0 24px rgba(255,255,255,0.08); }
        .aurora-row:hover { border-color: rgba(125,250,219,0.5) !important; box-shadow: 0 0 44px rgba(125,250,219,0.14), inset 0 1px 0 rgba(255,255,255,0.08) !important; }
        .aurora-hover:hover { border-color: rgba(125,250,219,0.45) !important; box-shadow: 0 0 36px rgba(125,250,219,0.12) !important; }
        .aurora-link { transition: box-shadow 0.25s ease, border-color 0.25s ease, background 0.25s ease; }
        .aurora-link:hover { border-color: rgba(125,250,219,0.7) !important; box-shadow: 0 0 26px rgba(125,250,219,0.3) !important; background: rgba(125,250,219,0.12) !important; }
        .aurora-chip:hover { border-color: rgba(125,250,219,0.5); box-shadow: 0 0 16px rgba(125,250,219,0.15); }
        .aurora-timeline { position: relative; margin-left: 8px; padding-left: 34px; border-left: 2px solid transparent; border-image: linear-gradient(180deg, #7dfadb, #8b5cf6, transparent) 1; }
        .aurora-timeline-dot { position: absolute; left: -41px; top: 6px; width: 12px; height: 12px; border-radius: 50%; background: #7dfadb; box-shadow: 0 0 16px rgba(125,250,219,0.9), 0 0 34px rgba(125,250,219,0.4); }
        .aurora-navlink { background: transparent; border: 1px solid transparent; color: inherit; padding: 8px 16px; border-radius: 999px; font-size: 14px; cursor: pointer; transition: color 0.25s ease, background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease; }
        .aurora-navlink:hover { background: rgba(255,255,255,0.05); }
        .aurora-navlink--active { color: #7dfadb !important; border-color: rgba(125,250,219,0.4); box-shadow: 0 0 18px rgba(125,250,219,0.15); }
        .aurora-input { width: 100%; box-sizing: border-box; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.14); border-radius: 12px; padding: 14px 18px; font-size: 15px; color: inherit; transition: border-color 0.25s ease, box-shadow 0.25s ease; }
        .aurora-input:focus { outline: none; border-color: rgba(125,250,219,0.6); box-shadow: 0 0 0 3px rgba(125,250,219,0.12), 0 0 24px rgba(125,250,219,0.1); }
        .aurora-input::placeholder { color: rgba(255,255,255,0.3); }
        .aurora-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
        .aurora-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 768px) {
          .aurora-grid { grid-template-columns: 1fr !important; }
          .aurora-form-row { grid-template-columns: 1fr; }
          .aurora-navlink { padding: 6px 10px; font-size: 13px; }
        }
      `}</style>

      <div className="aurora-blob aurora-blob--teal" />
      <div className="aurora-blob aurora-blob--violet" />
      <div className="aurora-blob aurora-blob--blue" />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 40, backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', background: 'rgba(0,0,0,0.35)', borderBottom: '1px solid rgba(125,250,219,0.14)' }}>
          <nav style={{ maxWidth: 1060, margin: '0 auto', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => goto('home')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: t.fonts?.heading, fontSize: 17, fontWeight: 700, color: t.ink, padding: 0, letterSpacing: '-0.01em' }}
            >
              {brand}
              <span style={{ color: '#7dfadb', textShadow: '0 0 14px rgba(125,250,219,0.8)' }}>_</span>
            </button>
            <div className="aurora-navlinks" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`aurora-navlink${current === item.id ? ' aurora-navlink--active' : ''}`}
                  onClick={() => goto(item.id)}
                  style={{ color: current === item.id ? '#7dfadb' : t.muted }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {onOpenRecruiterHUD ? (
              <button type="button" onClick={onOpenRecruiterHUD} className="aurora-navlink" style={{ color: '#7dfadb', border: '1px solid rgba(125,250,219,0.35)', fontWeight: 600 }}>
                ⚡ Quick Scan
              </button>
            ) : null}
          </nav>
        </header>

        <main style={{ flex: 1, width: '100%', maxWidth: 1060, margin: '0 auto', padding: '64px 20px 90px' }}>
          {current === 'home' ? renderHome() : null}
          {current === 'work' ? renderWork() : null}
          {current === 'about' ? renderAbout() : null}
          {current === 'contact' ? renderContact() : null}
        </main>

        <footer style={{ borderTop: '1px solid rgba(125,250,219,0.14)', padding: '24px 20px' }}>
          <div style={{ maxWidth: 1060, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontFamily: t.fonts?.mono || 'monospace', fontSize: 12, letterSpacing: '0.08em', color: t.muted }}>
            <span>© 2026 {brand}{!isPro ? ' · Made with Careerfolio ✦' : ''}</span>
            <span style={{ color: '#7dfadb', textShadow: '0 0 12px rgba(125,250,219,0.5)' }}>◦ aurora</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
