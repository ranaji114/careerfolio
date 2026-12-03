import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

/* ------------------------------------------------------------------ */
/*  AiUILayout — 'aiui'                                                */
/*  AI-interface conversation: each section is a chat exchange (user   */
/*  pill right, assistant bubble left with real data), thinking dots,  */
/*  typing caret, fixed prompt bar that routes keywords to pages,      */
/*  slim icon nav rail (top bar on mobile).                            */
/* ------------------------------------------------------------------ */

const NAV_ITEMS = [
  { id: 'home', icon: '◧', label: 'Home' },
  { id: 'work', icon: '⚡', label: 'Work' },
  { id: 'about', icon: '◍', label: 'About' },
  { id: 'contact', icon: '✉', label: 'Contact' },
];

function routePrompt(text) {
  const q = (text || '').toLowerCase();
  if (/(work|project|built|build|portfolio|github|repo)/.test(q)) return 'work';
  if (/(about|bio|who|journey|timeline|book|research|story)/.test(q)) return 'about';
  if (/(contact|email|reach|hire|touch|message)/.test(q)) return 'contact';
  return 'home';
}

export default function AiUILayout({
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
  const [prompt, setPrompt] = useState('');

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

  const handlePromptSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const target = routePrompt(prompt);
    setPrompt('');
    if (onChangePage) onChangePage(target);
  };

  const goTo = (p) => onChangePage && onChangePage(p);

  const ThinkingDots = () => (
    <span className="ai-thinking" aria-hidden="true">
      <span className="ai-dot" style={{ background: t.muted }} />
      <span className="ai-dot" style={{ background: t.muted }} />
      <span className="ai-dot" style={{ background: t.muted }} />
    </span>
  );

  const AssistantLabel = () => (
    <div className="ai-assistant-label" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>
      {name} <span style={{ color: t.accent }}>✦</span>
    </div>
  );

  const UserBubble = ({ text }) => (
    <motion.div
      className="ai-row ai-row-user"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="ai-bubble ai-bubble-user" style={{ background: t.card, color: t.ink }}>
        {text}
      </div>
    </motion.div>
  );

  const AssistantBubble = ({ children }) => (
    <motion.div
      className="ai-row ai-row-assistant"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
    >
      <div className="ai-bubble ai-bubble-assistant" style={{ background: t.card, color: t.ink, border: `1px solid ${t.border}` }}>
        <AssistantLabel />
        {children}
        <span className="ai-caret" style={{ background: t.accent }} aria-hidden="true" />
      </div>
    </motion.div>
  );

  const empty = (msg) => <p className="ai-empty" style={{ color: t.muted }}>{msg}</p>;

  /* ---------------- exchanges per page ---------------- */

  const renderHome = () => (
    <div className="ai-thread">
      <UserBubble text={`Who is ${name}?`} />
      <AssistantBubble>
        <div className="ai-hero">
          {hero.avatar ? (
            <img src={hero.avatar} alt={name} className="ai-avatar" style={{ borderColor: t.accent }} />
          ) : (
            <div className="ai-avatar ai-avatar-ph" style={{ background: t.accent, color: '#fff', fontFamily: t.fonts?.heading }}>
              {name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="ai-h1" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{name}</h1>
            <p className="ai-role" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>{role}</p>
            {hero.tagline ? <p className="ai-desc" style={{ color: t.muted }}>{hero.tagline}</p> : null}
            {hero.location ? <p className="ai-loc" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>📍 {hero.location}</p> : null}
          </div>
        </div>
        {stats.length ? (
          <div className="ai-stats">
            {stats.map((s, i) => (
              <div key={i} className="ai-stat" style={{ background: t.bg, border: `1px solid ${t.border}` }}>
                <span className="ai-stat-value" style={{ fontFamily: t.fonts?.heading, color: t.accent }}>{s.value}</span>
                <span className="ai-stat-label" style={{ color: t.muted }}>{s.label}</span>
              </div>
            ))}
          </div>
        ) : null}
        <div className="ai-chip-row">
          <button type="button" className="ai-mini-btn" style={{ background: t.accent, color: '#fff' }} onClick={() => goTo('work')}>
            What have you built? →
          </button>
          <button type="button" className="ai-mini-btn ai-mini-ghost" style={{ border: `1px solid ${t.border}`, color: t.ink }} onClick={() => goTo('contact')}>
            How do I reach you?
          </button>
        </div>
      </AssistantBubble>

      {skills.length ? (
        <>
          <UserBubble text="What's in your toolkit?" />
          <AssistantBubble>
            <div className="ai-skills">
              {skills.map((c, i) => (
                <div key={i} className="ai-skill-cat" style={{ background: t.bg, border: `1px solid ${t.border}` }}>
                  <div className="ai-skill-label" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>{c.label}</div>
                  <div className="ai-chips">
                    {(c.items || []).map((it, j) => (
                      <span key={j} className="ai-chip" style={{ border: `1px solid ${t.border}`, color: t.muted, fontFamily: t.fonts?.mono }}>{it}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </AssistantBubble>
        </>
      ) : null}

      {testimonials.length ? (
        <>
          <UserBubble text="What do people say about you?" />
          <AssistantBubble>
            <div className="ai-list">
              {testimonials.map((tm, i) => (
                <div key={i} className="ai-quote" style={{ borderLeft: `2px solid ${t.accent}` }}>
                  <p style={{ color: t.ink }}>“{tm.quote || tm.text}”</p>
                  <footer style={{ color: t.muted }}>{tm.author || tm.name}{tm.role ? ` — ${tm.role}` : ''}</footer>
                </div>
              ))}
            </div>
          </AssistantBubble>
        </>
      ) : null}

      <div className="ai-thinking-row">
        <ThinkingDots />
      </div>
    </div>
  );

  const renderWork = () => (
    <div className="ai-thread">
      <UserBubble text="What have you built?" />
      <AssistantBubble>
        {projects.length ? (
          <div className="ai-list">
            {projects.map((p, i) => (
              <motion.div
                key={i}
                className="ai-project"
                style={{ background: t.bg, border: `1px solid ${t.border}` }}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.12 + i * 0.05 }}
              >
                <div className="ai-proj-head">
                  <h3 className="ai-proj-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{p.title}</h3>
                  {p.status ? (
                    <span className="ai-status" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{p.status}</span>
                  ) : null}
                </div>
                {p.tag ? <div className="ai-tag" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>{p.tag}</div> : null}
                {p.description ? <p className="ai-desc" style={{ color: t.muted }}>{p.description}</p> : null}
                {p.highlights?.length ? (
                  <ul className="ai-ul">
                    {p.highlights.map((h, j) => (
                      <li key={j} style={{ color: t.muted }}><span style={{ color: t.accent }}>›</span> {h}</li>
                    ))}
                  </ul>
                ) : null}
                {p.tech?.length ? (
                  <div className="ai-chips">
                    {p.tech.map((tech, j) => (
                      <span key={j} className="ai-chip" style={{ border: `1px solid ${t.border}`, color: t.muted, fontFamily: t.fonts?.mono }}>{tech}</span>
                    ))}
                  </div>
                ) : null}
                <div className="ai-links">
                  {p.github ? <a href={p.github} target="_blank" rel="noreferrer" style={{ color: t.accent }}>GitHub ↗</a> : null}
                  {p.demo ? <a href={p.demo} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Live ↗</a> : null}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          empty('No projects indexed yet — ask again soon.')
        )}
        <div className="ai-chip-row">
          <button type="button" className="ai-mini-btn ai-mini-ghost" style={{ border: `1px solid ${t.border}`, color: t.ink }} onClick={() => goTo('about')}>
            Tell me about you
          </button>
        </div>
      </AssistantBubble>
      <div className="ai-thinking-row"><ThinkingDots /></div>
    </div>
  );

  const renderAbout = () => (
    <div className="ai-thread">
      <UserBubble text="Tell me about yourself." />
      <AssistantBubble>
        {aboutBlock.body ? <p className="ai-desc ai-body" style={{ color: t.ink }}>{aboutBlock.body}</p> : empty('Bio not provided yet.')}
        {aboutBlock.highlight ? (
          <p className="ai-highlight" style={{ borderLeft: `2px solid ${t.accent}`, color: t.ink, fontFamily: t.fonts?.heading }}>
            {aboutBlock.highlight}
          </p>
        ) : null}
      </AssistantBubble>

      {timeline.length ? (
        <>
          <UserBubble text="What's your journey so far?" />
          <AssistantBubble>
            <div className="ai-timeline">
              {timeline.map((item, i) => (
                <div key={i} className="ai-tl-row">
                  <span className="ai-tl-dot" style={{ background: t.accent }} />
                  <div>
                    <span className="ai-tl-year" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{item.year}</span>
                    <div className="ai-tl-title" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>{item.title}</div>
                    {item.description ? <div className="ai-desc" style={{ color: t.muted }}>{item.description}</div> : null}
                  </div>
                </div>
              ))}
            </div>
          </AssistantBubble>
        </>
      ) : null}

      {research.length ? (
        <>
          <UserBubble text="Any research or writing?" />
          <AssistantBubble>
            <div className="ai-list">
              {research.map((r, i) => (
                <div key={i} className="ai-paper" style={{ borderBottom: `1px solid ${t.border}` }}>
                  {r.type ? <div className="ai-tag" style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{r.type}</div> : null}
                  <div className="ai-paper-title" style={{ color: t.ink, fontFamily: t.fonts?.heading }}>{r.title}</div>
                  <div className="ai-links">
                    {r.venue ? <span style={{ color: t.muted }}>{r.venue}</span> : null}
                    {r.url ? <a href={r.url} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Read ↗</a> : null}
                  </div>
                </div>
              ))}
            </div>
          </AssistantBubble>
        </>
      ) : null}

      {books.length ? (
        <>
          <UserBubble text="Have you published anything?" />
          <AssistantBubble>
            <div className="ai-books">
              {books.map((b, i) => (
                <div key={i} className="ai-book" style={{ background: t.bg, border: `1px solid ${t.border}` }}>
                  <div className="ai-book-title" style={{ fontFamily: t.fonts?.heading, color: t.ink }}>{b.title}</div>
                  {b.subtitle ? <div className="ai-desc" style={{ color: t.muted }}>{b.subtitle}</div> : null}
                  <div className="ai-book-meta" style={{ color: t.muted, fontFamily: t.fonts?.mono }}>
                    {[b.genre, b.pages].filter(Boolean).join(' — ')}
                  </div>
                  {b.url ? <a href={b.url} target="_blank" rel="noreferrer" style={{ color: t.accent }}>Find it ↗</a> : null}
                </div>
              ))}
            </div>
          </AssistantBubble>
        </>
      ) : null}
      <div className="ai-thinking-row"><ThinkingDots /></div>
    </div>
  );

  const renderContact = () => (
    <div className="ai-thread">
      <UserBubble text="How can I get in touch?" />
      <AssistantBubble>
        {contactBlock.body ? <p className="ai-desc ai-body" style={{ color: t.ink }}>{contactBlock.body}</p> : null}
        {contactBlock.email ? (
          <a className="ai-email" href={`mailto:${contactBlock.email}`} style={{ color: t.accent, fontFamily: t.fonts?.mono }}>{contactBlock.email}</a>
        ) : null}
        {links.length ? (
          <div className="ai-chips ai-link-chips">
            {links.map((l, i) => (
              <a key={i} href={l.url} target="_blank" rel="noreferrer" className="ai-chip ai-chip-link" style={{ border: `1px solid ${t.border}`, color: t.ink }}>
                {l.label} ↗
              </a>
            ))}
          </div>
        ) : empty('No links provided yet.')}

        {formSent ? (
          <p className="ai-sent" style={{ color: t.accent }}>✦ Message delivered. I'll respond soon.</p>
        ) : (
          <form onSubmit={handleContactSubmit} className="ai-form" noValidate>
            <div className="ai-form-row">
              <input
                className="ai-input"
                style={{ background: t.bg, border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
                placeholder="Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <input
                className="ai-input"
                type="email"
                style={{ background: t.bg, border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <textarea
              className="ai-input ai-textarea"
              style={{ background: t.bg, border: `1px solid ${t.border}`, color: t.ink, fontFamily: t.fonts?.body }}
              placeholder="Message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
            {formError ? <p className="ai-error" style={{ color: t.accent }}>{formError}</p> : null}
            <button type="submit" className="ai-mini-btn" style={{ background: t.accent, color: '#fff', alignSelf: 'flex-start' }}>
              Send message →
            </button>
          </form>
        )}
      </AssistantBubble>
      <div className="ai-thinking-row"><ThinkingDots /></div>
    </div>
  );

  /* ---------------- shell ---------------- */

  return (
    <div className="ai-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .ai-root { position: relative; }
        .ai-rail {
          position: fixed; left: 0; top: 0; bottom: 0; width: 62px; z-index: 30;
          display: flex; flex-direction: column; align-items: center; gap: 6px;
          padding: 18px 0; border-right: 1px solid ${t.border};
          background: ${t.card};
        }
        .ai-rail-btn {
          width: 42px; height: 42px; display: flex; align-items: center; justify-content: center;
          background: transparent; border: 1px solid transparent; border-radius: 12px 12px 12px 4px;
          color: ${t.muted}; font-size: 17px; cursor: pointer; transition: all 0.25s ease;
          position: relative;
        }
        .ai-rail-btn:hover { color: ${t.ink}; background: ${t.bg}; }
        .ai-rail-btn-active { color: ${t.accent}; background: ${t.bg}; border-color: ${t.border}; }
        .ai-rail-hud {
          margin-top: auto; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center;
          background: transparent; border: 1px dashed ${t.accent}; border-radius: 12px 12px 12px 4px;
          color: ${t.accent}; font-size: 11px; cursor: pointer;
        }
        .ai-topbar { display: none; }
        .ai-main {
          margin-left: 62px; padding-bottom: 120px;
        }
        .ai-header {
          position: sticky; top: 0; z-index: 20;
          display: flex; align-items: center; justify-content: space-between; gap: 14px;
          padding: 16px 28px; background: color-mix(in srgb, ${t.bg} 85%, transparent);
          backdrop-filter: blur(10px); border-bottom: 1px solid ${t.border};
        }
        .ai-header-title { font-size: 15px; font-weight: 700; background: none; border: none; cursor: pointer; color: inherit; font-family: inherit; padding: 0; }
        .ai-header-badge {
          font-size: 10.5px; letter-spacing: 0.1em; color: ${t.muted};
          border: 1px solid ${t.border}; border-radius: 999px; padding: 4px 11px; font-family: inherit;
        }
        .ai-thread { max-width: 760px; margin: 0 auto; padding: 34px 22px 20px; display: flex; flex-direction: column; gap: 22px; }
        .ai-row { display: flex; }
        .ai-row-user { justify-content: flex-end; }
        .ai-row-assistant { justify-content: flex-start; }
        .ai-bubble {
          max-width: 86%; border-radius: 18px 18px 18px 6px; padding: 18px 20px; position: relative;
          font-size: 14.5px; line-height: 1.65;
        }
        .ai-bubble-user {
          border-radius: 18px 18px 6px 18px; padding: 12px 18px; font-weight: 600; max-width: 70%;
        }
        .ai-assistant-label { font-size: 10.5px; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 12px; }
        .ai-caret {
          display: inline-block; width: 7px; height: 15px; margin-left: 3px; vertical-align: -2px;
          animation: ai-blink 1.05s steps(1) infinite; border-radius: 1px;
        }
        @keyframes ai-blink { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
        .ai-thinking { display: inline-flex; gap: 5px; align-items: center; padding: 6px 2px; }
        .ai-dot { width: 6px; height: 6px; border-radius: 50%; opacity: 0.7; animation: ai-pulse 1.4s ease-in-out infinite; }
        .ai-dot:nth-child(2) { animation-delay: 0.2s; }
        .ai-dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes ai-pulse { 0%, 100% { transform: translateY(0); opacity: 0.45; } 50% { transform: translateY(-4px); opacity: 1; } }
        .ai-thinking-row { padding-left: 8px; }
        .ai-hero { display: flex; gap: 18px; align-items: flex-start; margin-bottom: 4px; }
        .ai-avatar {
          width: 74px; height: 74px; border-radius: 16px 16px 16px 5px; object-fit: cover;
          border: 2px solid; flex-shrink: 0;
        }
        .ai-avatar-ph { display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 700; }
        .ai-h1 { font-size: 30px; margin: 0 0 4px; letter-spacing: -0.02em; font-weight: 800; }
        .ai-role { font-size: 14.5px; margin: 0 0 8px; font-weight: 600; }
        .ai-desc { font-size: 13.5px; line-height: 1.7; margin: 0; }
        .ai-loc { font-size: 11.5px; margin: 6px 0 0; }
        .ai-stats { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
        .ai-stat {
          display: flex; flex-direction: column; border-radius: 12px 12px 12px 4px; padding: 10px 16px; min-width: 96px;
        }
        .ai-stat-value { font-size: 22px; font-weight: 800; line-height: 1.1; }
        .ai-stat-label { font-size: 10.5px; margin-top: 2px; }
        .ai-chip-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
        .ai-mini-btn {
          border: none; border-radius: 999px; padding: 9px 16px; font-size: 12.5px; font-weight: 600;
          cursor: pointer; font-family: inherit; transition: transform 0.2s ease;
        }
        .ai-mini-btn:hover { transform: scale(0.97); }
        .ai-mini-ghost { background: transparent; }
        .ai-skills { display: flex; flex-direction: column; gap: 10px; }
        .ai-skill-cat { border-radius: 12px 12px 12px 4px; padding: 12px 16px; }
        .ai-skill-label { font-size: 13px; font-weight: 700; margin-bottom: 8px; }
        .ai-chips { display: flex; gap: 7px; flex-wrap: wrap; }
        .ai-chip { font-size: 11.5px; padding: 4px 11px; border-radius: 999px; }
        .ai-chip-link { text-decoration: none; font-weight: 600; }
        .ai-list { display: flex; flex-direction: column; gap: 12px; }
        .ai-project { border-radius: 14px 14px 14px 5px; padding: 16px 18px; }
        .ai-proj-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
        .ai-proj-title { font-size: 17px; margin: 0 0 4px; font-weight: 700; }
        .ai-status { font-size: 10px; letter-spacing: 0.12em; font-weight: 700; }
        .ai-tag { font-size: 11px; margin-bottom: 8px; }
        .ai-ul { list-style: none; margin: 8px 0; padding: 0; font-size: 13px; line-height: 1.75; }
        .ai-links { display: flex; gap: 16px; font-size: 13px; font-weight: 600; margin-top: 8px; align-items: center; flex-wrap: wrap; }
        .ai-links a { text-decoration: none; }
        .ai-body { font-size: 14.5px; }
        .ai-highlight { font-size: 15.5px; font-weight: 600; line-height: 1.55; padding: 4px 0 4px 14px; margin: 12px 0 0; }
        .ai-timeline { display: flex; flex-direction: column; gap: 14px; }
        .ai-tl-row { display: flex; gap: 14px; }
        .ai-tl-dot { width: 9px; height: 9px; border-radius: 50%; margin-top: 6px; flex-shrink: 0; }
        .ai-tl-year { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; }
        .ai-tl-title { font-size: 14.5px; font-weight: 700; margin: 2px 0; }
        .ai-paper { padding: 10px 0; }
        .ai-paper-title { font-size: 14px; font-weight: 600; line-height: 1.5; margin: 2px 0 6px; }
        .ai-books { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .ai-book { border-radius: 12px 12px 12px 4px; padding: 14px 16px; }
        .ai-book-title { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
        .ai-book-meta { font-size: 10.5px; margin: 6px 0; }
        .ai-book a { font-size: 12.5px; text-decoration: none; font-weight: 600; }
        .ai-quote { padding: 4px 0 4px 14px; }
        .ai-quote p { margin: 0 0 6px; font-size: 13.5px; line-height: 1.6; font-style: italic; }
        .ai-quote footer { font-size: 11.5px; }
        .ai-email { display: inline-block; font-size: 14px; margin: 10px 0 14px; text-decoration: none; word-break: break-all; }
        .ai-link-chips { margin-bottom: 16px; }
        .ai-form { display: flex; flex-direction: column; gap: 10px; margin-top: 6px; }
        .ai-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .ai-input { border-radius: 12px 12px 12px 4px; padding: 11px 14px; font-size: 13.5px; outline: none; }
        .ai-input:focus { border-color: ${t.accent} !important; }
        .ai-textarea { min-height: 96px; resize: vertical; }
        .ai-error { font-size: 12.5px; margin: 0; }
        .ai-sent { font-size: 14px; font-weight: 600; margin: 10px 0 0; }
        .ai-empty { font-size: 13.5px; }
        .ai-promptbar {
          position: fixed; left: 62px; right: 0; bottom: 0; z-index: 30;
          padding: 14px 22px 18px; background: color-mix(in srgb, ${t.bg} 90%, transparent);
          backdrop-filter: blur(10px); border-top: 1px solid ${t.border};
        }
        .ai-promptbar-inner { max-width: 760px; margin: 0 auto; display: flex; gap: 10px; }
        .ai-prompt-input {
          flex: 1; border-radius: 999px; padding: 13px 20px; font-size: 14px; outline: none;
          background: ${t.card}; border: 1px solid ${t.border}; color: ${t.ink}; font-family: inherit;
        }
        .ai-prompt-input:focus { border-color: ${t.accent}; }
        .ai-send {
          border: none; border-radius: 999px; padding: 0 22px; font-size: 13.5px; font-weight: 700;
          cursor: pointer; background: ${t.accent}; color: #ffffff; font-family: inherit;
          transition: transform 0.2s ease;
        }
        .ai-send:hover { transform: scale(0.97); }
        .ai-footer { margin-left: 62px; padding: 18px 28px 24px; font-size: 12px; color: ${t.muted}; display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
        @media (max-width: 768px) {
          .ai-rail { display: none; }
          .ai-main { margin-left: 0; padding-bottom: 130px; }
          .ai-footer { margin-left: 0; }
          .ai-promptbar { left: 0; }
          .ai-topbar {
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            padding: 12px 16px; border-bottom: 1px solid ${t.border}; background: ${t.card};
            position: sticky; top: 0; z-index: 40; overflow-x: auto;
          }
          .ai-topbar-brand { font-size: 14px; font-weight: 700; background: none; border: none; cursor: pointer; color: inherit; font-family: inherit; padding: 0; }
          .ai-topbar-nav { display: flex; gap: 4px; }
          .ai-topbar-btn {
            background: transparent; border: 1px solid transparent; color: ${t.muted};
            border-radius: 10px; padding: 7px 11px; font-size: 15px; cursor: pointer;
          }
          .ai-topbar-btn-active { color: ${t.accent}; border-color: ${t.border}; }
          .ai-form-row { grid-template-columns: 1fr; }
          .ai-books { grid-template-columns: 1fr; }
          .ai-bubble { max-width: 94%; }
          .ai-hero { flex-direction: column; }
        }
      `}</style>

      {/* left icon nav rail (desktop) */}
      <nav className="ai-rail" aria-label="Pages">
        {NAV_ITEMS.map((n) => (
          <button
            key={n.id}
            type="button"
            className={`ai-rail-btn${page === n.id ? ' ai-rail-btn-active' : ''}`}
            onClick={() => goTo(n.id)}
            aria-label={n.label}
            title={n.label}
          >
            {n.icon}
          </button>
        ))}
        {onOpenRecruiterHUD ? (
          <button type="button" className="ai-rail-hud" onClick={onOpenRecruiterHUD} title="Quick Scan">✦</button>
        ) : null}
      </nav>

      <div className="ai-main">
        {/* mobile top bar fallback */}
        <div className="ai-topbar">
          <button type="button" className="ai-topbar-brand" onClick={() => goTo('home')} style={{ fontFamily: t.fonts?.heading }}>
            {name} <span style={{ color: t.accent }}>✦</span>
          </button>
          <div className="ai-topbar-nav">
            {NAV_ITEMS.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`ai-topbar-btn${page === n.id ? ' ai-topbar-btn-active' : ''}`}
                onClick={() => goTo(n.id)}
                aria-label={n.label}
              >
                {n.icon}
              </button>
            ))}
            {onOpenRecruiterHUD ? (
              <button type="button" className="ai-topbar-btn" onClick={onOpenRecruiterHUD} aria-label="Quick Scan">✦</button>
            ) : null}
          </div>
        </div>

        <header className="ai-header">
          <button type="button" className="ai-header-title" onClick={() => goTo('home')} style={{ fontFamily: t.fonts?.heading }}>
            {name} <span style={{ color: t.accent }}>✦</span>
          </button>
          <span className="ai-header-badge" style={{ fontFamily: t.fonts?.mono }}>AI INTERFACE · ASK ANYTHING</span>
        </header>

        <main>
          {page === 'work' ? renderWork()
            : page === 'about' ? renderAbout()
            : page === 'contact' ? renderContact()
            : renderHome()}
        </main>

        <footer className="ai-footer" style={{ fontFamily: t.fonts?.mono }}>
          <span>© 2026 {hero.name || 'Portfolio'}</span>
          <span>{!isPro ? ' · Made with Careerfolio ✦' : ''}</span>
        </footer>
      </div>

      {/* fixed prompt bar */}
      <form className="ai-promptbar" onSubmit={handlePromptSubmit}>
        <div className="ai-promptbar-inner">
          <input
            className="ai-prompt-input"
            style={{ fontFamily: t.fonts?.body }}
            placeholder={`Ask about ${name}…`}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Ask a question"
          />
          <button type="submit" className="ai-send">Send ↑</button>
        </div>
      </form>
    </div>
  );
}
