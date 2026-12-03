import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

const NAV_ITEMS = [
  { id: 'home', label: 'home' },
  { id: 'work', label: 'work' },
  { id: 'about', label: 'about' },
  { id: 'contact', label: 'contact' },
];

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.45, ease: 'easeOut' },
};

const isLiveStatus = (status) => {
  const s = String(status || '').toLowerCase();
  return s.includes('live') || s.includes('active') || s.includes('shipped') || s.includes('deployed');
};

export default function DarkLayout({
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

  const mono = t.fonts?.mono || '"JetBrains Mono", "Fira Code", ui-monospace, monospace';

  const MicroLabel = ({ n, text }) => (
    <div style={{ fontFamily: mono, fontSize: 13, color: t.muted, marginBottom: 18, letterSpacing: '0.02em' }}>
      <span style={{ opacity: 0.6 }}>// </span>
      <span style={{ color: t.accent }}>{`0${n}.`}</span>
      <span style={{ color: t.muted }}> {String(text).toUpperCase()}</span>
    </div>
  );

  const Section = ({ n, title, sub, children }) => (
    <motion.section {...fadeUp} style={{ marginBottom: 88 }}>
      <MicroLabel n={n} text={title} />
      <h2 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 'clamp(1.6rem, 3.2vw, 2.2rem)', fontWeight: 700, letterSpacing: '-0.02em', color: t.ink }}>
        {title}
      </h2>
      {sub ? (
        <p style={{ margin: '10px 0 0', fontFamily: mono, fontSize: 13, color: t.muted, maxWidth: 620, lineHeight: 1.7 }}>{sub}</p>
      ) : null}
      <div style={{ marginTop: 32 }}>{children}</div>
    </motion.section>
  );

  const Empty = ({ children }) => (
    <div className="dark-empty" style={{ border: `1px dashed ${t.border}`, borderRadius: 10, padding: 32, textAlign: 'center' }}>
      <p style={{ margin: 0, fontFamily: mono, fontSize: 13, color: t.muted }}>{'// '}{children}</p>
    </div>
  );

  const StatusDot = ({ status }) => {
    const live = isLiveStatus(status);
    const color = live ? '#4ade80' : '#f87171';
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: mono, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, boxShadow: `0 0 10px ${color}`, display: 'inline-block' }} />
        {status || (live ? 'live' : 'archived')}
      </span>
    );
  };

  const PullRow = ({ project }) => (
    <motion.article {...fadeUp} className="dark-pr" style={{ border: `1px solid ${t.border}`, borderRadius: 10, background: 'rgba(255,255,255,0.02)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', borderBottom: `1px solid ${t.border}`, background: 'rgba(255,255,255,0.03)', flexWrap: 'wrap' }}>
        <StatusDot status={project.status} />
        <h3 style={{ margin: 0, fontFamily: mono, fontSize: 15, fontWeight: 600, color: t.ink, flex: 1, minWidth: 160 }}>
          {project.title || 'untitled-project'}
        </h3>
        {project.tag ? (
          <span style={{ fontFamily: mono, fontSize: 11, color: t.muted, opacity: 0.8 }}>{project.tag}</span>
        ) : null}
      </div>
      <div style={{ padding: '18px 20px' }}>
        {project.description ? (
          <p style={{ margin: 0, color: t.muted, fontSize: 14, lineHeight: 1.7, maxWidth: 780 }}>{project.description}</p>
        ) : null}
        {project.highlights && project.highlights.length ? (
          <ul style={{ margin: '14px 0 0', padding: 0, listStyle: 'none' }}>
            {project.highlights.slice(0, 3).map((h, i) => (
              <li key={i} style={{ fontFamily: mono, fontSize: 13, color: t.muted, lineHeight: 1.8 }}>
                <span style={{ color: '#4ade80' }}>+ </span>{h}
              </li>
            ))}
          </ul>
        ) : null}
        {project.tech && project.tech.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            {project.tech.map((tech, i) => (
              <span key={i} className="dark-chip" style={{ fontFamily: mono, fontSize: 11, color: t.muted, padding: '3px 10px', borderRadius: 999, border: `1px solid ${t.border}` }}>
                {tech}
              </span>
            ))}
          </div>
        ) : null}
        {project.github || project.demo ? (
          <div style={{ display: 'flex', gap: 16, marginTop: 18, flexWrap: 'wrap' }}>
            {project.github ? (
              <a href={project.github} target="_blank" rel="noreferrer" className="dark-link" style={{ fontFamily: mono, fontSize: 13, color: t.accent, textDecoration: 'none' }}>
                git clone ↗
              </a>
            ) : null}
            {project.demo ? (
              <a href={project.demo} target="_blank" rel="noreferrer" className="dark-link" style={{ fontFamily: mono, fontSize: 13, color: t.accent, textDecoration: 'none' }}>
                npm run demo ↗
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </motion.article>
  );

  const ProjectsList = ({ limit }) => {
    const shown = typeof limit === 'number' ? projects.slice(0, limit) : projects;
    if (!shown.length) return <Empty>No projects in this branch yet.</Empty>;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {shown.map((p, i) => (
          <PullRow key={p.id || p.title || i} project={p} />
        ))}
      </div>
    );
  };

  const TerminalStats = () => {
    if (!stats.length) return null;
    return (
      <motion.div {...fadeUp} style={{ border: `1px solid ${t.border}`, borderRadius: 10, overflow: 'hidden', maxWidth: 640 }}>
        <div style={{ display: 'flex', gap: 6, padding: '10px 14px', borderBottom: `1px solid ${t.border}`, background: 'rgba(255,255,255,0.03)' }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f87171' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#fbbf24' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#4ade80' }} />
          <span style={{ fontFamily: mono, fontSize: 11, color: t.muted, marginLeft: 10 }}>~/stats — zsh</span>
        </div>
        <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ fontFamily: mono, fontSize: 14, color: t.muted, lineHeight: 1.7 }}>
              <span style={{ color: '#4ade80' }}>➜ </span>
              <span style={{ color: t.ink, fontWeight: 600 }}>{s.value}</span>
              <span> {s.label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    );
  };

  const renderHome = () => (
    <div>
      <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} style={{ padding: 'clamp(16px, 4vw, 48px) 0 88px' }}>
        <div style={{ fontFamily: mono, fontSize: 13, color: t.muted, marginBottom: 18 }}>
          <span style={{ color: '#4ade80' }}>➜</span> <span style={{ color: t.muted }}>~</span> <span style={{ opacity: 0.6 }}>cat about-me.txt</span>
        </div>
        <h1 style={{ margin: 0, fontFamily: t.fonts?.heading, fontSize: 'clamp(2.4rem, 7vw, 4.4rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.08, color: t.ink }}>
          {name}
          <span className="dark-caret" aria-hidden="true">▍</span>
        </h1>
        <p style={{ margin: '16px 0 0', fontFamily: mono, fontSize: 'clamp(0.95rem, 2vw, 1.15rem)', color: t.accent, lineHeight: 1.6 }}>
          {role}
        </p>
        {hero.tagline ? (
          <p style={{ margin: '14px 0 0', color: t.muted, fontSize: 15, maxWidth: 620, lineHeight: 1.75 }}>{hero.tagline}</p>
        ) : null}
        {hero.location ? (
          <div style={{ marginTop: 14, fontFamily: mono, fontSize: 12, color: t.muted }}>
            <span style={{ opacity: 0.6 }}>// </span>📍 {hero.location}
          </div>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 34 }}>
          <button type="button" className="dark-btn dark-btn--solid" onClick={() => goto('work')}>
            {hero.ctaLabel || 'View my work'}
          </button>
          {email ? (
            <a href={`mailto:${email}`} className="dark-btn dark-btn--ghost" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
              {hero.secondaryLabel || 'Get in touch'}
            </a>
          ) : (
            <button type="button" className="dark-btn dark-btn--ghost" onClick={() => goto('contact')}>
              {hero.secondaryLabel || 'Get in touch'}
            </button>
          )}
        </div>
      </motion.section>

      {stats.length ? (
        <div style={{ marginBottom: 88 }}>
          <TerminalStats />
        </div>
      ) : null}

      <Section n={1} title={projectsBlock.heading || 'Selected Work'} sub={projectsBlock.subheading}>
        <ProjectsList limit={2} />
        {projects.length > 2 ? (
          <div style={{ marginTop: 20 }}>
            <button type="button" className="dark-btn dark-btn--ghost" onClick={() => goto('work')}>
              git log --all →
            </button>
          </div>
        ) : null}
      </Section>

      <Section n={2} title={skillsBlock.heading || 'Toolkit'}>
        {!skills.length ? (
          <Empty>skills.json is empty.</Empty>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {skills.map((cat, ci) => (
              <div key={cat.label || ci} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 14 }}>
                <span style={{ minWidth: 140, fontFamily: mono, fontSize: 12, color: t.muted }}>
                  <span style={{ color: t.accent }}>const</span> {String(cat.label || 'skills').toLowerCase().replace(/\s+/g, '_')} <span style={{ opacity: 0.6 }}>=</span>
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, flex: 1 }}>
                  {(cat.items || []).map((item, ii) => (
                    <span key={item + ii} className="dark-chip dark-chip--hover" style={{ fontFamily: mono, fontSize: 12, color: t.ink, padding: '5px 12px', borderRadius: 6, border: `1px solid ${t.border}`, background: 'rgba(255,255,255,0.03)' }}>
                      "{item}"
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );

  const renderWork = () => (
    <div style={{ paddingTop: 'clamp(16px, 4vw, 48px)' }}>
      <Section n={2} title={projectsBlock.heading || 'Work'} sub={projectsBlock.subheading}>
        <ProjectsList />
      </Section>
    </div>
  );

  const renderAbout = () => (
    <div style={{ paddingTop: 'clamp(16px, 4vw, 48px)' }}>
      <Section n={3} title={aboutBlock.heading || 'About me'}>
        <div style={{ border: `1px solid ${t.border}`, borderRadius: 10, padding: '24px 26px', background: 'rgba(255,255,255,0.02)' }}>
          {aboutBlock.body ? (
            <p style={{ margin: 0, color: t.muted, fontSize: 'clamp(1rem, 1.8vw, 1.1rem)', lineHeight: 1.85, maxWidth: 760 }}>
              {aboutBlock.body}
            </p>
          ) : null}
          {aboutBlock.highlight ? (
            <div style={{ marginTop: 22, padding: '16px 20px', borderLeft: `3px solid ${t.accent}`, background: 'rgba(255,255,255,0.03)', borderRadius: '0 8px 8px 0' }}>
              <p style={{ margin: 0, fontFamily: mono, fontSize: 14, color: t.ink, lineHeight: 1.7 }}>
                <span style={{ color: t.muted, opacity: 0.6 }}>/** </span>
                {aboutBlock.highlight}
                <span style={{ color: t.muted, opacity: 0.6 }}> */</span>
              </p>
            </div>
          ) : null}
        </div>
      </Section>

      {timeline.length ? (
        <Section n={4} title={timelineBlock.heading || 'Journey'}>
          <div style={{ borderLeft: `1px solid ${t.border}`, paddingLeft: 26, display: 'flex', flexDirection: 'column', gap: 0 }}>
            {timeline.map((item, i) => (
              <div key={i} style={{ position: 'relative', paddingBottom: 30 }}>
                <span style={{ position: 'absolute', left: -31, top: 7, width: 9, height: 9, borderRadius: '50%', background: t.accent }} />
                <div style={{ fontFamily: mono, fontSize: 12, color: t.muted }}>
                  <span style={{ color: '#4ade80' }}>git commit</span> {item.year}
                </div>
                <h3 style={{ margin: '6px 0 0', fontFamily: t.fonts?.heading, fontSize: 18, color: t.ink }}>{item.title}</h3>
                {item.description ? (
                  <p style={{ margin: '8px 0 0', color: t.muted, fontSize: 14, lineHeight: 1.7, maxWidth: 660 }}>{item.description}</p>
                ) : null}
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {books.length ? (
        <Section n={5} title={booksBlock.heading || 'Books'} sub={booksBlock.subheading}>
          <div className="dark-grid">
            {books.map((b, i) => (
              <div key={i} className="dark-hover" style={{ border: `1px solid ${t.border}`, borderRadius: 10, padding: 20, background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ fontFamily: mono, fontSize: 11, color: t.muted, marginBottom: 10 }}>
                  <span style={{ color: '#fbbf24' }}>★</span> {b.genre || 'book'}
                </div>
                <h3 style={{ margin: 0, fontFamily: mono, fontSize: 15, color: t.ink }}>{b.title}</h3>
                {b.subtitle ? <p style={{ margin: '8px 0 0', color: t.muted, fontSize: 13, lineHeight: 1.6 }}>{b.subtitle}</p> : null}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                  <span style={{ fontFamily: mono, fontSize: 11, color: t.muted, opacity: 0.7 }}>{b.pages || ''}</span>
                  {b.url ? (
                    <a href={b.url} target="_blank" rel="noreferrer" className="dark-link" style={{ fontFamily: mono, fontSize: 12, color: t.accent, textDecoration: 'none' }}>
                      open ↗
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {research.length ? (
        <Section n={6} title={researchBlock.heading || 'Research'}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {research.map((r, i) => (
              <div key={i} className="dark-hover" style={{ border: `1px solid ${t.border}`, borderRadius: 10, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', background: 'rgba(255,255,255,0.02)' }}>
                <div>
                  <h3 style={{ margin: 0, fontFamily: mono, fontSize: 14, color: t.ink }}>{r.title}</h3>
                  <div style={{ marginTop: 6, fontFamily: mono, fontSize: 12, color: t.muted }}>
                    {[r.venue, r.type].filter(Boolean).join(' · ')}
                  </div>
                </div>
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noreferrer" className="dark-link" style={{ fontFamily: mono, fontSize: 12, color: t.accent, textDecoration: 'none' }}>
                    read ↗
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {testimonials.length ? (
        <Section n={7} title={testimonialsBlock.heading || 'Testimonials'}>
          <div className="dark-grid">
            {testimonials.map((tm, i) => (
              <div key={i} style={{ border: `1px solid ${t.border}`, borderRadius: 10, padding: 20, background: 'rgba(255,255,255,0.02)' }}>
                <p style={{ margin: 0, fontFamily: mono, fontSize: 13, color: t.ink, lineHeight: 1.75 }}>
                  <span style={{ color: t.muted, opacity: 0.6 }}>/* </span>{tm.quote || tm.text}<span style={{ color: t.muted, opacity: 0.6 }}> */</span>
                </p>
                <div style={{ marginTop: 14, fontFamily: mono, fontSize: 12, color: t.muted }}>
                  — <span style={{ color: t.accent }}>{tm.author || tm.name}</span>{tm.role ? ` · ${tm.role}` : ''}
                </div>
              </div>
            ))}
          </div>
        </Section>
      ) : null}
    </div>
  );

  const renderContact = () => (
    <div style={{ paddingTop: 'clamp(16px, 4vw, 48px)' }}>
      <Section n={8} title={contactBlock.heading || 'Contact'} sub={contactBlock.body}>
        {email ? (
          <div style={{ marginBottom: 28 }}>
            <a href={`mailto:${email}`} className="dark-btn dark-btn--solid" style={{ textDecoration: 'none', display: 'inline-block' }}>
              ✉ mailto:{email}
            </a>
          </div>
        ) : null}
        {links.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 36 }}>
            {links.map((l, i) => (
              <a key={i} href={l.url} target="_blank" rel="noreferrer" className="dark-btn dark-btn--ghost" style={{ textDecoration: 'none', fontFamily: mono, fontSize: 13 }}>
                {l.label} ↗
              </a>
            ))}
          </div>
        ) : null}
        <div style={{ border: `1px solid ${t.border}`, borderRadius: 10, overflow: 'hidden', maxWidth: 640, background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', gap: 6, padding: '10px 14px', borderBottom: `1px solid ${t.border}`, background: 'rgba(255,255,255,0.03)' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f87171' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#fbbf24' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#4ade80' }} />
            <span style={{ fontFamily: mono, fontSize: 11, color: t.muted, marginLeft: 10 }}>new-message.sh</span>
          </div>
          {formSent ? (
            <div style={{ padding: 24, fontFamily: mono, fontSize: 14, color: '#4ade80', lineHeight: 1.8 }}>
              ➜ message queued ✓<br />
              <span style={{ color: t.muted }}>// thank you — I’ll get back to you soon.</span>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="dark-form-row">
                <input
                  className="dark-input"
                  type="text"
                  placeholder="$ name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                <input
                  className="dark-input"
                  type="email"
                  placeholder="$ email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <textarea
                className="dark-input"
                placeholder="$ message"
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                style={{ resize: 'vertical' }}
              />
              {formError ? (
                <p style={{ margin: 0, fontFamily: mono, fontSize: 13, color: '#f87171' }}>Error: {formError}</p>
              ) : null}
              <div>
                <button type="submit" className="dark-btn dark-btn--solid">./send --now</button>
              </div>
            </form>
          )}
        </div>
      </Section>
    </div>
  );

  return (
    <div
      className={`dark-root template-${t.id}`}
      style={{
        minHeight: '100vh',
        background: t.bg,
        color: t.ink,
        fontFamily: t.fonts?.body,
      }}
    >
      <style>{`
        .dark-root {
          background-image:
            repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 48px),
            repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 48px);
        }
        .dark-caret { display: inline-block; margin-left: 6px; color: ${t.accent}; animation: dark-blink 1.05s steps(1) infinite; font-weight: 400; }
        @keyframes dark-blink { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
        .dark-btn { font-family: inherit; font-size: 14px; font-weight: 600; padding: 11px 24px; border-radius: 8px; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease; }
        .dark-btn:active { transform: translateY(1px); }
        .dark-btn--solid { background: ${t.accent}; color: ${t.bg}; border: 1px solid ${t.accent}; }
        .dark-btn--solid:hover { box-shadow: 0 0 24px ${t.accent}55; filter: brightness(1.1); }
        .dark-btn--ghost { background: transparent; color: ${t.ink}; border: 1px solid ${t.border}; }
        .dark-btn--ghost:hover { border-color: ${t.accent}; color: ${t.accent}; }
        .dark-pr:hover { border-color: ${t.accent}66 !important; background: rgba(255,255,255,0.035) !important; }
        .dark-hover:hover { border-color: ${t.accent}66 !important; background: rgba(255,255,255,0.035) !important; }
        .dark-chip--hover:hover { border-color: ${t.accent}88; color: ${t.accent}; }
        .dark-link:hover { text-decoration: underline; }
        .dark-navlink { background: transparent; border: none; color: inherit; font-family: ui-monospace, monospace; font-size: 13px; padding: 6px 12px; border-radius: 6px; cursor: pointer; transition: color 0.2s ease, background 0.2s ease; }
        .dark-navlink:hover { background: rgba(255,255,255,0.06); color: ${t.accent}; }
        .dark-navlink--active { color: ${t.accent} !important; background: rgba(255,255,255,0.06); }
        .dark-input { width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.3); border: 1px solid ${t.border}; border-radius: 8px; padding: 12px 14px; font-family: ui-monospace, monospace; font-size: 13px; color: inherit; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
        .dark-input:focus { outline: none; border-color: ${t.accent}; box-shadow: 0 0 0 2px ${t.accent}33; }
        .dark-input::placeholder { color: rgba(255,255,255,0.25); }
        .dark-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
        .dark-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        @media (max-width: 768px) {
          .dark-grid { grid-template-columns: 1fr !important; }
          .dark-form-row { grid-template-columns: 1fr; }
          .dark-navlink { padding: 5px 8px; font-size: 12px; }
        }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 40, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderBottom: `1px solid ${t.border}` }}>
          <nav style={{ maxWidth: 1020, margin: '0 auto', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => goto('home')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: mono, fontSize: 14, fontWeight: 700, color: t.ink, padding: 0 }}
            >
              <span style={{ color: t.accent }}>~/$</span> {brand}
            </button>
            <div className="dark-navlinks" style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {NAV_ITEMS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={`dark-navlink${current === item.id ? ' dark-navlink--active' : ''}`}
                  onClick={() => goto(item.id)}
                  style={{ color: current === item.id ? t.accent : t.muted }}
                >
                  <span style={{ opacity: 0.55 }}>./</span>{item.label}
                </button>
              ))}
            </div>
            {onOpenRecruiterHUD ? (
              <button type="button" onClick={onOpenRecruiterHUD} className="dark-navlink" style={{ color: t.accent, border: `1px solid ${t.border}`, borderRadius: 6 }}>
                ⚡ quick-scan
              </button>
            ) : null}
          </nav>
        </header>

        <main style={{ flex: 1, width: '100%', maxWidth: 1020, margin: '0 auto', padding: '40px 20px 80px' }}>
          {current === 'home' ? renderHome() : null}
          {current === 'work' ? renderWork() : null}
          {current === 'about' ? renderAbout() : null}
          {current === 'contact' ? renderContact() : null}
        </main>

        <footer style={{ borderTop: `1px solid ${t.border}`, padding: '20px' }}>
          <div style={{ maxWidth: 1020, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontFamily: mono, fontSize: 12, color: t.muted }}>
            <span>
              <span style={{ opacity: 0.6 }}>© </span>2026 {brand}{!isPro ? ' · Made with Careerfolio ✦' : ''}
            </span>
            <span style={{ opacity: 0.6 }}>exit 0</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
