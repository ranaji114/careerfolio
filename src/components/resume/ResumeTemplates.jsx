import React from 'react';

// ─── Free Template 1: Harvard ATS Classic (Single Column) ──────────────────────
export function ATSClassicTemplate({ data, t }) {
  const p = data.personal || {};
  return (
    <div className="res-doc res-ats-classic">
      <header className="res-classic-header">
        <h1 className="res-name">{p.name || 'Your Full Name'}</h1>
        <div className="res-contact-line">
          {p.location && <span>{p.location}</span>}
          {p.phone && <span>• {p.phone}</span>}
          {p.email && <span>• {p.email}</span>}
          {p.github && <span>• <a href={p.github} target="_blank" rel="noreferrer">GitHub</a></span>}
          {p.linkedin && <span>• <a href={p.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></span>}
          {p.website && <span>• {p.website}</span>}
        </div>
      </header>

      {data.summary && (
        <section className="res-sec">
          <h2 className="res-sec-title">Professional Summary</h2>
          <p className="res-body-text">{data.summary}</p>
        </section>
      )}

      {data.skills && data.skills.length > 0 && (
        <section className="res-sec">
          <h2 className="res-sec-title">Technical Skills</h2>
          <p className="res-body-text">
            <strong>Core Competencies:</strong> {data.skills.join(', ')}
          </p>
        </section>
      )}

      {data.experience && data.experience.length > 0 && (
        <section className="res-sec">
          <h2 className="res-sec-title">Professional Experience</h2>
          {data.experience.map((exp, i) => (
            <div key={exp.id || i} className="res-item">
              <div className="res-item-head">
                <strong>{exp.role}</strong>
                <span className="res-meta-date">{exp.period}</span>
              </div>
              <div className="res-item-sub">
                <em>{exp.company}</em>
                <span className="res-meta-loc">{exp.location}</span>
              </div>
              <ul className="res-bullets">
                {(exp.bullets || []).map((b, bi) => (
                  <li key={bi}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {data.projects && data.projects.length > 0 && (
        <section className="res-sec">
          <h2 className="res-sec-title">Technical Projects</h2>
          {data.projects.map((proj, i) => (
            <div key={proj.id || i} className="res-item">
              <div className="res-item-head">
                <strong>{proj.title}</strong>
                {proj.link && (
                  <span className="res-meta-link">
                    <a href={proj.link} target="_blank" rel="noreferrer">Demo / Code ↗</a>
                  </span>
                )}
              </div>
              {proj.tech && proj.tech.length > 0 && (
                <div className="res-item-tech">
                  <small>Tech: {proj.tech.join(' · ')}</small>
                </div>
              )}
              <ul className="res-bullets">
                {(proj.bullets || []).map((b, bi) => (
                  <li key={bi}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {data.education && data.education.length > 0 && (
        <section className="res-sec">
          <h2 className="res-sec-title">Education</h2>
          {data.education.map((edu, i) => (
            <div key={edu.id || i} className="res-item">
              <div className="res-item-head">
                <strong>{edu.institution}</strong>
                <span className="res-meta-date">{edu.period}</span>
              </div>
              <div className="res-item-sub">
                <span>{edu.degree} in {edu.field}</span>
                {edu.grade && <span className="res-meta-loc">{edu.grade}</span>}
              </div>
            </div>
          ))}
        </section>
      )}

      {data.certifications && data.certifications.length > 0 && (
        <section className="res-sec">
          <h2 className="res-sec-title">Certifications & Honors</h2>
          <ul className="res-bullets">
            {data.certifications.map((c, i) => (
              <li key={c.id || i}>
                <strong>{c.name}</strong> — {c.issuer} ({c.year})
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// ─── Free Template 2: Silicon Valley Modern (Split Column) ────────────────────
export function ModernTechTemplate({ data, t }) {
  const p = data.personal || {};
  return (
    <div className="res-doc res-modern-tech">
      <header className="res-modern-header">
        <div className="res-modern-title-group">
          <h1 className="res-modern-name">{p.name || 'Your Full Name'}</h1>
          <p className="res-modern-role" style={{ color: t.accent }}>{p.role || 'Full-Stack Software Engineer'}</p>
        </div>
        <div className="res-modern-contact-grid">
          {p.email && <div>✉ {p.email}</div>}
          {p.phone && <div>☎ {p.phone}</div>}
          {p.location && <div>📍 {p.location}</div>}
          {p.github && <div>⚡ <a href={p.github} target="_blank" rel="noreferrer">GitHub</a></div>}
          {p.linkedin && <div>in <a href={p.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></div>}
        </div>
      </header>

      <div className="res-split-body">
        {/* Left Column: Summary, Skills, Education */}
        <aside className="res-col-side">
          {data.summary && (
            <div className="res-sec">
              <h3 className="res-side-title" style={{ borderColor: t.accent }}>Profile</h3>
              <p className="res-side-text">{data.summary}</p>
            </div>
          )}

          {data.skills && data.skills.length > 0 && (
            <div className="res-sec">
              <h3 className="res-side-title" style={{ borderColor: t.accent }}>Skills & Tools</h3>
              <div className="res-skill-tags">
                {data.skills.map((s, i) => (
                  <span key={i} className="res-skill-pill" style={{ borderColor: t.accent }}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {data.education && data.education.length > 0 && (
            <div className="res-sec">
              <h3 className="res-side-title" style={{ borderColor: t.accent }}>Education</h3>
              {data.education.map((edu, i) => (
                <div key={i} className="res-side-edu">
                  <strong>{edu.degree}</strong>
                  <div>{edu.field}</div>
                  <small>{edu.institution}</small>
                  <small className="res-date-muted">{edu.period}</small>
                </div>
              ))}
            </div>
          )}

          {data.certifications && data.certifications.length > 0 && (
            <div className="res-sec">
              <h3 className="res-side-title" style={{ borderColor: t.accent }}>Credentials</h3>
              {data.certifications.map((c, i) => (
                <div key={i} className="res-side-cert">
                  <strong>{c.name}</strong>
                  <small>{c.issuer} · {c.year}</small>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Right Column: Experience, Projects */}
        <main className="res-col-main">
          {data.experience && data.experience.length > 0 && (
            <section className="res-sec">
              <h3 className="res-main-title" style={{ color: t.accent }}>Experience</h3>
              {data.experience.map((exp, i) => (
                <div key={i} className="res-card-item">
                  <div className="res-card-head">
                    <div>
                      <strong className="res-card-role">{exp.role}</strong>
                      <span className="res-card-company"> @ {exp.company}</span>
                    </div>
                    <span className="res-card-period">{exp.period}</span>
                  </div>
                  <ul className="res-bullets">
                    {(exp.bullets || []).map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {data.projects && data.projects.length > 0 && (
            <section className="res-sec">
              <h3 className="res-main-title" style={{ color: t.accent }}>Featured Systems</h3>
              {data.projects.map((proj, i) => (
                <div key={i} className="res-card-item">
                  <div className="res-card-head">
                    <strong className="res-card-role">{proj.title}</strong>
                    {proj.link && (
                      <a href={proj.link} target="_blank" rel="noreferrer" className="res-proj-link" style={{ color: t.accent }}>
                        View live ↗
                      </a>
                    )}
                  </div>
                  {proj.tech && proj.tech.length > 0 && (
                    <div className="res-tech-chips">
                      {proj.tech.map((tc, ti) => (
                        <span key={ti}>{tc}</span>
                      ))}
                    </div>
                  )}
                  <ul className="res-bullets">
                    {(proj.bullets || []).map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

// ─── Free Template 3: Clean Minimalist ────────────────────────────────────────
export function CleanMinimalTemplate({ data, t }) {
  const p = data.personal || {};
  return (
    <div className="res-doc res-clean-minimal">
      <header className="res-min-head">
        <h1 className="res-min-name">{p.name}</h1>
        <p className="res-min-kicker">{p.role} · {p.location}</p>
        <p className="res-min-contacts">
          {[p.email, p.phone, p.github, p.linkedin, p.website].filter(Boolean).join('  /  ')}
        </p>
      </header>

      {data.summary && (
        <div className="res-min-summary">
          <p>{data.summary}</p>
        </div>
      )}

      {data.skills && data.skills.length > 0 && (
        <div className="res-min-row">
          <div className="res-min-label">SKILLS</div>
          <div className="res-min-content">{data.skills.join('  ·  ')}</div>
        </div>
      )}

      {data.experience && data.experience.length > 0 && (
        <div className="res-min-row">
          <div className="res-min-label">EXPERIENCE</div>
          <div className="res-min-content">
            {data.experience.map((exp, i) => (
              <div key={i} className="res-min-block">
                <div className="res-min-block-top">
                  <strong>{exp.role}, {exp.company}</strong>
                  <span>{exp.period}</span>
                </div>
                <ul className="res-bullets">
                  {(exp.bullets || []).map((b, bi) => (
                    <li key={bi}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.projects && data.projects.length > 0 && (
        <div className="res-min-row">
          <div className="res-min-label">PROJECTS</div>
          <div className="res-min-content">
            {data.projects.map((proj, i) => (
              <div key={i} className="res-min-block">
                <div className="res-min-block-top">
                  <strong>{proj.title}</strong>
                  <span>{proj.tech?.join(', ')}</span>
                </div>
                <ul className="res-bullets">
                  {(proj.bullets || []).map((b, bi) => (
                    <li key={bi}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.education && data.education.length > 0 && (
        <div className="res-min-row">
          <div className="res-min-label">EDUCATION</div>
          <div className="res-min-content">
            {data.education.map((edu, i) => (
              <div key={i} className="res-min-block-top">
                <strong>{edu.institution}</strong>
                <span>{edu.degree} · {edu.period}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Free Template 4: Monospace Terminal ──────────────────────────────────────
export function MonoDeveloperTemplate({ data, t }) {
  const p = data.personal || {};
  return (
    <div className="res-doc res-mono-dev">
      <div className="res-mono-topbar">
        <span className="dot dot-red" />
        <span className="dot dot-yellow" />
        <span className="dot dot-green" />
        <span className="res-mono-term-title">~/{p.name?.toLowerCase().replace(/\s+/g, '-')}/resume.md</span>
      </div>

      <header className="res-mono-header">
        <div className="res-mono-prompt"># IDENTITY</div>
        <h1 className="res-mono-name">{p.name || 'Anonymous Developer'}</h1>
        <p className="res-mono-subtitle">&gt; {p.role} [{p.location}]</p>
        <div className="res-mono-meta">
          <span>email: {p.email}</span>
          <span>github: {p.github}</span>
          <span>web: {p.website}</span>
        </div>
      </header>

      {data.summary && (
        <section className="res-mono-sec">
          <div className="res-mono-prompt">## 01. SUMMARY</div>
          <p className="res-mono-text">{data.summary}</p>
        </section>
      )}

      {data.skills && data.skills.length > 0 && (
        <section className="res-mono-sec">
          <div className="res-mono-prompt">## 02. STACK</div>
          <div className="res-mono-skills">
            {data.skills.map((s, i) => (
              <span key={i} className="res-mono-badge">[{s}]</span>
            ))}
          </div>
        </section>
      )}

      {data.experience && data.experience.length > 0 && (
        <section className="res-mono-sec">
          <div className="res-mono-prompt">## 03. EXPERIENCE</div>
          {data.experience.map((exp, i) => (
            <div key={i} className="res-mono-item">
              <div className="res-mono-item-header">
                <strong>* {exp.role}</strong>
                <span>@{exp.company} // {exp.period}</span>
              </div>
              <ul className="res-mono-bullets">
                {(exp.bullets || []).map((b, bi) => (
                  <li key={bi}>-&gt; {b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {data.projects && data.projects.length > 0 && (
        <section className="res-mono-sec">
          <div className="res-mono-prompt">## 04. SHIPMENTS</div>
          {data.projects.map((proj, i) => (
            <div key={i} className="res-mono-item">
              <div className="res-mono-item-header">
                <strong>git clone {proj.title}</strong>
                <span>{proj.tech?.join(' | ')}</span>
              </div>
              <ul className="res-mono-bullets">
                {(proj.bullets || []).map((b, bi) => (
                  <li key={bi}>-&gt; {b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

// ─── Pro Template 5: Executive Elite Pro (Outstanding Luxury) ──────────────────
export function ExecutiveProTemplate({ data, t }) {
  const p = data.personal || {};
  return (
    <div className="res-doc res-executive-pro">
      <header className="res-exec-banner">
        <div className="res-exec-banner-inner">
          <div className="res-exec-name-box">
            <h1 className="res-exec-name">{p.name || 'Executive Leader'}</h1>
            <p className="res-exec-role">{p.role}</p>
          </div>
          <div className="res-exec-contacts">
            <div><i className="res-ico">✉</i> {p.email}</div>
            <div><i className="res-ico">☎</i> {p.phone}</div>
            <div><i className="res-ico">📍</i> {p.location}</div>
            <div><i className="res-ico">⚡</i> {p.linkedin || p.website}</div>
          </div>
        </div>
      </header>

      <div className="res-exec-body">
        {data.summary && (
          <section className="res-exec-sec">
            <h2 className="res-exec-sec-title"><span>01</span> Executive Profile</h2>
            <p className="res-exec-summary-text">{data.summary}</p>
          </section>
        )}

        {data.skills && data.skills.length > 0 && (
          <section className="res-exec-sec">
            <h2 className="res-exec-sec-title"><span>02</span> Areas of Expertise</h2>
            <div className="res-exec-skills-grid">
              {data.skills.map((s, i) => (
                <div key={i} className="res-exec-skill-chip">
                  <span className="res-exec-bullet">◆</span> {s}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.experience && data.experience.length > 0 && (
          <section className="res-exec-sec">
            <h2 className="res-exec-sec-title"><span>03</span> Leadership & Track Record</h2>
            {data.experience.map((exp, i) => (
              <div key={i} className="res-exec-item">
                <div className="res-exec-item-bar">
                  <div>
                    <h3 className="res-exec-item-role">{exp.role}</h3>
                    <span className="res-exec-item-company">{exp.company} · {exp.location}</span>
                  </div>
                  <span className="res-exec-badge">{exp.period}</span>
                </div>
                <ul className="res-exec-bullets">
                  {(exp.bullets || []).map((b, bi) => (
                    <li key={bi}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {data.projects && data.projects.length > 0 && (
          <section className="res-exec-sec">
            <h2 className="res-exec-sec-title"><span>04</span> Flagship Engineering Projects</h2>
            <div className="res-exec-projects-grid">
              {data.projects.map((proj, i) => (
                <div key={i} className="res-exec-proj-card">
                  <div className="res-exec-proj-head">
                    <strong>{proj.title}</strong>
                    {proj.link && <span>↗</span>}
                  </div>
                  <p className="res-exec-proj-tech">{proj.tech?.join(' • ')}</p>
                  <p className="res-exec-proj-desc">{proj.bullets?.[0]}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.education && data.education.length > 0 && (
          <section className="res-exec-sec">
            <h2 className="res-exec-sec-title"><span>05</span> Credentials & Academic Background</h2>
            {data.education.map((edu, i) => (
              <div key={i} className="res-exec-edu-row">
                <strong>{edu.degree} in {edu.field}</strong> — {edu.institution} ({edu.period})
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

// ─── Pro Template 6: Nordic Editorial Pro ─────────────────────────────────────
export function NordicEditorialProTemplate({ data, t }) {
  const p = data.personal || {};
  return (
    <div className="res-doc res-nordic-pro">
      <div className="res-nordic-sidebar">
        <div className="res-nordic-mark">✦ CAREERFOLIO</div>
        <h1 className="res-nordic-side-name">{p.name}</h1>
        <p className="res-nordic-side-role">{p.role}</p>

        <div className="res-nordic-side-sec">
          <label>CONTACT</label>
          <p>{p.email}</p>
          <p>{p.phone}</p>
          <p>{p.location}</p>
        </div>

        <div className="res-nordic-side-sec">
          <label>LINKS</label>
          <p>{p.github}</p>
          <p>{p.linkedin}</p>
          <p>{p.website}</p>
        </div>

        {data.skills && data.skills.length > 0 && (
          <div className="res-nordic-side-sec">
            <label>EXPERTISE</label>
            <div className="res-nordic-pills">
              {data.skills.map((s, i) => (
                <span key={i}>{s}</span>
              ))}
            </div>
          </div>
        )}

        {data.education && data.education.length > 0 && (
          <div className="res-nordic-side-sec">
            <label>EDUCATION</label>
            {data.education.map((edu, i) => (
              <div key={i} className="res-nordic-edu">
                <strong>{edu.degree}</strong>
                <small>{edu.institution}</small>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="res-nordic-main">
        {data.summary && (
          <div className="res-nordic-lead">
            <p>{data.summary}</p>
          </div>
        )}

        {data.experience && data.experience.length > 0 && (
          <section className="res-nordic-section">
            <h2 className="res-nordic-heading">Selected Work Experience</h2>
            {data.experience.map((exp, i) => (
              <div key={i} className="res-nordic-entry">
                <div className="res-nordic-time">{exp.period}</div>
                <div className="res-nordic-content">
                  <div className="res-nordic-title-row">
                    <h3>{exp.role}</h3>
                    <span className="res-nordic-corp">{exp.company}</span>
                  </div>
                  <ul className="res-bullets">
                    {(exp.bullets || []).map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </section>
        )}

        {data.projects && data.projects.length > 0 && (
          <section className="res-nordic-section">
            <h2 className="res-nordic-heading">Key Production Systems</h2>
            {data.projects.map((proj, i) => (
              <div key={i} className="res-nordic-entry">
                <div className="res-nordic-time">{proj.tech?.slice(0, 2).join(' / ')}</div>
                <div className="res-nordic-content">
                  <div className="res-nordic-title-row">
                    <h3>{proj.title}</h3>
                  </div>
                  <ul className="res-bullets">
                    {(proj.bullets || []).map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

// ─── Pro Template 7: Cyber Hacker CLI Pro ────────────────────────────────────
export function MatrixCLIProTemplate({ data, t }) {
  const p = data.personal || {};
  return (
    <div className="res-doc res-matrix-cli-pro">
      <div className="res-cli-chrome">
        <span className="res-cli-dot red" />
        <span className="res-cli-dot yellow" />
        <span className="res-cli-dot green" />
        <span className="res-cli-session">root@{p.name?.toLowerCase().replace(/\s+/g, '')}:~</span>
      </div>

      <div className="res-cli-inner">
        <div className="res-cli-line">
          <span className="res-cli-prompt">$ whoami --verbose</span>
        </div>
        <div className="res-cli-out">
          <div className="res-cli-hero">
            <h1 className="res-cli-name">&gt;&gt; {p.name}</h1>
            <p className="res-cli-role">ROLE: {p.role} | LOC: {p.location}</p>
            <p className="res-cli-comms">COMMS: {p.email} | GITHUB: {p.github} | WEB: {p.website}</p>
          </div>
        </div>

        {data.summary && (
          <>
            <div className="res-cli-line"><span className="res-cli-prompt">$ cat /etc/bio.txt</span></div>
            <div className="res-cli-out"><p className="res-cli-p">{data.summary}</p></div>
          </>
        )}

        {data.skills && data.skills.length > 0 && (
          <>
            <div className="res-cli-line"><span className="res-cli-prompt">$ bin/env --get-skills</span></div>
            <div className="res-cli-out">
              <div className="res-cli-chips">
                {data.skills.map((s, i) => (
                  <span key={i} className="res-cli-chip">[OK: {s}]</span>
                ))}
              </div>
            </div>
          </>
        )}

        {data.experience && data.experience.length > 0 && (
          <>
            <div className="res-cli-line"><span className="res-cli-prompt">$ systemctl status experience.service</span></div>
            <div className="res-cli-out">
              {data.experience.map((exp, i) => (
                <div key={i} className="res-cli-block">
                  <div className="res-cli-block-head">
                    <span className="res-cli-star">●</span> <strong>{exp.role}</strong> @ {exp.company} [{exp.period}]
                  </div>
                  <ul className="res-cli-bullets">
                    {(exp.bullets || []).map((b, bi) => (
                      <li key={bi}>[+] {b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </>
        )}

        {data.projects && data.projects.length > 0 && (
          <>
            <div className="res-cli-line"><span className="res-cli-prompt">$ docker ps --format="built-systems"</span></div>
            <div className="res-cli-out">
              {data.projects.map((proj, i) => (
                <div key={i} className="res-cli-block">
                  <div className="res-cli-block-head">
                    <span className="res-cli-star">▲</span> <strong>{proj.title}</strong> — {proj.tech?.join(' · ')}
                  </div>
                  <ul className="res-cli-bullets">
                    {(proj.bullets || []).map((b, bi) => (
                      <li key={bi}>&gt; {b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Premium ATS-Friendly Templates (7)
// These are fully self-contained (inline styles) so they never depend on
// external CSS and always render identically in previews, modals and print.
// ════════════════════════════════════════════════════════════════════════════

const RT_FONT_STACKS = {
  serif: "Georgia, 'Times New Roman', Times, serif",
  sans: "'DM Sans', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
  mono: "'DM Mono', 'SF Mono', Consolas, 'Courier New', monospace",
};

// Shared bullet list renderer for the premium templates
function RtBullets({ items, marker = '•', markerColor, markerSize = 10, textStyle }) {
  if (!items || items.length === 0) return null;
  return (
    <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: 0 }}>
      {items.map((b, i) => (
        <li
          key={i}
          style={{
            display: 'flex',
            gap: 7,
            margin: 0,
            padding: 0,
            ...(textStyle || {}),
          }}
        >
          <span style={{ flexShrink: 0, color: markerColor, fontSize: markerSize, lineHeight: 'inherit' }}>
            {marker}
          </span>
          <span style={{ flex: 1 }}>{b}</span>
        </li>
      ))}
    </ul>
  );
}

// Renders bullet text with numeric metrics highlighted in the accent color
function RtMetricText({ text, color }) {
  const parts = String(text).split(/(\$?\d[\d,.]*(?:\s?(?:%|x|k|m|bn|mm|b))?)/gi);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 1) {
          return (
            <strong key={i} style={{ color, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
              {part.trim()}
            </strong>
          );
        }
        return part ? <React.Fragment key={i}>{part}</React.Fragment> : null;
      })}
    </>
  );
}

// ─── Premium 1: Executive Serif (classic exec, centered header, thick rules) ─
export function ExecutiveSerifTemplate({ data, t }) {
  const p = data.personal || {};
  const accent = t.accent;
  const serif = RT_FONT_STACKS.serif;

  const sec = { marginBottom: 16 };
  const secTitle = {
    fontSize: 11.5,
    letterSpacing: '0.24em',
    textTransform: 'uppercase',
    color: accent,
    margin: '0 0 8px',
    fontWeight: 700,
    fontFamily: serif,
  };
  const thickRule = {
    borderTop: `3px solid ${accent}`,
    borderBottom: '1px solid #d6d3d1',
    margin: '0 0 12px',
  };
  const roleRow = { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 };

  return (
    <div className="res-doc rt-exec-serif" style={{ fontFamily: serif, color: '#1c1917' }}>
      <header style={{ textAlign: 'center', paddingBottom: 10, marginBottom: 14, borderBottom: `4px double ${accent}` }}>
        <h1 style={{ margin: '0 0 4px', fontSize: 27, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          {p.name || 'Executive Leader'}
        </h1>
        {p.role && (
          <p style={{ margin: '0 0 6px', fontSize: 13, fontStyle: 'italic', color: '#57534e' }}>{p.role}</p>
        )}
        <div style={{ fontSize: 11, color: '#44403c', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '4px 10px' }}>
          {[p.location, p.phone, p.email, p.website, p.linkedin, p.github].filter(Boolean).map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
      </header>

      {data.summary && (
        <section style={sec}>
          <h2 style={secTitle}>Executive Summary</h2>
          <div style={thickRule} />
          <p style={{ margin: 0, textAlign: 'justify', fontSize: 12.5, lineHeight: 1.55 }}>{data.summary}</p>
        </section>
      )}

      {data.skills && data.skills.length > 0 && (
        <section style={sec}>
          <h2 style={secTitle}>Core Competencies</h2>
          <div style={thickRule} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '3px 16px', fontSize: 12 }}>
            {data.skills.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 6 }}>
                <span style={{ color: accent }}>▪</span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.experience && data.experience.length > 0 && (
        <section style={sec}>
          <h2 style={secTitle}>Professional Experience</h2>
          <div style={thickRule} />
          {data.experience.map((exp, i) => (
            <div key={exp.id || i} style={{ marginBottom: 10 }}>
              <div style={roleRow}>
                <strong style={{ fontSize: 13.5, letterSpacing: '0.02em' }}>{exp.role}</strong>
                <span style={{ fontSize: 11.5, color: '#57534e', whiteSpace: 'nowrap' }}>{exp.period}</span>
              </div>
              <div style={{ fontSize: 12, fontStyle: 'italic', color: '#78716c', marginBottom: 2 }}>
                {exp.company}{exp.location ? ` · ${exp.location}` : ''}
              </div>
              <RtBullets items={exp.bullets} marker="–" markerColor={accent} textStyle={{ fontSize: 12, lineHeight: 1.45 }} />
            </div>
          ))}
        </section>
      )}

      {data.projects && data.projects.length > 0 && (
        <section style={sec}>
          <h2 style={secTitle}>Selected Initiatives</h2>
          <div style={thickRule} />
          {data.projects.map((proj, i) => (
            <div key={proj.id || i} style={{ marginBottom: 8 }}>
              <div style={roleRow}>
                <strong style={{ fontSize: 13 }}>{proj.title}</strong>
                {proj.link && <span style={{ fontSize: 10.5, color: accent }}>View ↗</span>}
              </div>
              {proj.tech && proj.tech.length > 0 && (
                <div style={{ fontSize: 11, color: '#78716c', marginBottom: 2 }}>{proj.tech.join(' · ')}</div>
              )}
              <RtBullets items={proj.bullets} marker="–" markerColor={accent} textStyle={{ fontSize: 12, lineHeight: 1.45 }} />
            </div>
          ))}
        </section>
      )}

      {data.education && data.education.length > 0 && (
        <section style={sec}>
          <h2 style={secTitle}>Education</h2>
          <div style={thickRule} />
          {data.education.map((edu, i) => (
            <div key={edu.id || i} style={{ marginBottom: 6 }}>
              <div style={roleRow}>
                <strong style={{ fontSize: 12.5 }}>{edu.degree} in {edu.field}</strong>
                <span style={{ fontSize: 11.5, color: '#57534e', whiteSpace: 'nowrap' }}>{edu.period}</span>
              </div>
              <div style={{ fontSize: 12, color: '#57534e' }}>
                {edu.institution}{edu.grade ? ` · ${edu.grade}` : ''}
              </div>
            </div>
          ))}
        </section>
      )}

      {data.certifications && data.certifications.length > 0 && (
        <section style={{ ...sec, marginBottom: 0 }}>
          <h2 style={secTitle}>Honors & Certifications</h2>
          <div style={thickRule} />
          {data.certifications.map((c, i) => (
            <div key={c.id || i} style={{ fontSize: 12, marginBottom: 3 }}>
              <strong>{c.name}</strong> — {c.issuer} ({c.year})
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

// ─── Premium 2: Tech Lead Two-Column (dark accent sidebar) ───────────────────
export function TechLeadTwoColumnTemplate({ data, t }) {
  const p = data.personal || {};
  const accent = t.accent;
  const sans = RT_FONT_STACKS.sans;

  const sideTitle = {
    fontSize: 10.5,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    color: accent,
    margin: '0 0 7px',
    fontWeight: 700,
    borderBottom: `1px solid ${accent}55`,
    paddingBottom: 4,
  };
  const mainTitle = {
    fontSize: 13,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: '#0f172a',
    margin: '0 0 8px',
    fontWeight: 800,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  };

  return (
    <div className="res-doc rt-tech-lead" style={{ fontFamily: sans, padding: 0, display: 'flex', color: '#1e293b' }}>
      {/* Dark accent sidebar */}
      <aside style={{ width: '34%', background: '#0f172a', color: '#cbd5e1', padding: '22px 16px', boxSizing: 'border-box' }}>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: accent, color: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20, marginBottom: 12 }}>
          {(p.name || 'TL').split(' ').map((w) => w[0]).filter(Boolean).slice(0, 2).join('')}
        </div>

        <div style={{ marginBottom: 16 }}>
          <h3 style={sideTitle}>Contact</h3>
          {[p.email, p.phone, p.location, p.website].filter(Boolean).map((c, i) => (
            <div key={i} style={{ fontSize: 10.5, marginBottom: 4, wordBreak: 'break-word' }}>{c}</div>
          ))}
        </div>

        {p.github || p.linkedin ? (
          <div style={{ marginBottom: 16 }}>
            <h3 style={sideTitle}>Profiles</h3>
            {p.github && <div style={{ fontSize: 10.5, marginBottom: 4, wordBreak: 'break-word' }}>github: {p.github}</div>}
            {p.linkedin && <div style={{ fontSize: 10.5, marginBottom: 4, wordBreak: 'break-word' }}>in: {p.linkedin}</div>}
          </div>
        ) : null}

        {data.skills && data.skills.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <h3 style={sideTitle}>Stack & Tools</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {data.skills.map((s, i) => (
                <span key={i} style={{ fontSize: 9.5, padding: '3px 8px', borderRadius: 4, background: '#1e293b', border: `1px solid ${accent}44`, color: '#e2e8f0' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {data.education && data.education.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <h3 style={sideTitle}>Education</h3>
            {data.education.map((edu, i) => (
              <div key={edu.id || i} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#f1f5f9' }}>{edu.degree}</div>
                <div style={{ fontSize: 10.5 }}>{edu.field}</div>
                <div style={{ fontSize: 10, color: '#94a3b8' }}>{edu.institution}</div>
                <div style={{ fontSize: 10, color: accent }}>{edu.period}</div>
              </div>
            ))}
          </div>
        )}

        {data.certifications && data.certifications.length > 0 && (
          <div>
            <h3 style={sideTitle}>Credentials</h3>
            {data.certifications.map((c, i) => (
              <div key={c.id || i} style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#f1f5f9' }}>{c.name}</div>
                <div style={{ fontSize: 9.5, color: '#94a3b8' }}>{c.issuer} · {c.year}</div>
              </div>
            ))}
          </div>
        )}
      </aside>

      {/* Main column */}
      <main style={{ flex: 1, padding: '22px 20px', boxSizing: 'border-box', minWidth: 0 }}>
        <h1 style={{ margin: '0 0 2px', fontSize: 25, fontWeight: 800, letterSpacing: '-0.02em', color: '#0f172a' }}>
          {p.name || 'Tech Lead'}
        </h1>
        <p style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 600, color: accent }}>{p.role || 'Engineering Leader'}</p>

        {data.summary && (
          <p style={{ margin: '0 0 14px', fontSize: 11.5, lineHeight: 1.55, color: '#334155' }}>{data.summary}</p>
        )}

        {data.experience && data.experience.length > 0 && (
          <section style={{ marginBottom: 14 }}>
            <h2 style={mainTitle}>
              <span style={{ width: 14, height: 3, background: accent, display: 'inline-block', borderRadius: 2 }} />
              Leadership Experience
            </h2>
            {data.experience.map((exp, i) => (
              <div key={exp.id || i} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                  <strong style={{ fontSize: 13, color: '#0f172a' }}>{exp.role}</strong>
                  <span style={{ fontSize: 10.5, fontWeight: 700, color: accent, whiteSpace: 'nowrap' }}>{exp.period}</span>
                </div>
                <div style={{ fontSize: 11.5, color: '#64748b', marginBottom: 3 }}>{exp.company}{exp.location ? ` · ${exp.location}` : ''}</div>
                <RtBullets items={exp.bullets} marker="▸" markerColor={accent} textStyle={{ fontSize: 11.5, lineHeight: 1.5 }} />
              </div>
            ))}
          </section>
        )}

        {data.projects && data.projects.length > 0 && (
          <section>
            <h2 style={mainTitle}>
              <span style={{ width: 14, height: 3, background: accent, display: 'inline-block', borderRadius: 2 }} />
              Platform & Systems Work
            </h2>
            {data.projects.map((proj, i) => (
              <div key={proj.id || i} style={{ marginBottom: 10, border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                  <strong style={{ fontSize: 12.5, color: '#0f172a' }}>{proj.title}</strong>
                  {proj.link && <span style={{ fontSize: 10, color: accent, whiteSpace: 'nowrap' }}>Live ↗</span>}
                </div>
                {proj.tech && proj.tech.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, margin: '4px 0' }}>
                    {proj.tech.map((tc, ti) => (
                      <span key={ti} style={{ fontSize: 9, padding: '2px 7px', borderRadius: 10, background: '#f1f5f9', color: '#475569' }}>{tc}</span>
                    ))}
                  </div>
                )}
                <RtBullets items={proj.bullets} marker="▸" markerColor={accent} textStyle={{ fontSize: 11.5, lineHeight: 1.5 }} />
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

// ─── Premium 3: Academic CV (papers / talks emphasis) ────────────────────────
export function AcademicCVTemplate({ data, t }) {
  const p = data.personal || {};
  const accent = t.accent;
  const serif = RT_FONT_STACKS.serif;

  const secTitle = {
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: '#1c1917',
    margin: '0 0 8px',
    paddingBottom: 3,
    borderBottom: `2px solid ${accent}`,
  };
  const sec = { marginBottom: 15 };

  return (
    <div className="res-doc rt-academic-cv" style={{ fontFamily: serif, color: '#1c1917' }}>
      <header style={{ textAlign: 'center', marginBottom: 14 }}>
        <h1 style={{ margin: '0 0 3px', fontSize: 25, fontWeight: 700, letterSpacing: '0.03em' }}>
          {p.name || 'Research Candidate'}
        </h1>
        {p.role && <p style={{ margin: '0 0 6px', fontSize: 12.5, fontStyle: 'italic', color: '#57534e' }}>{p.role}</p>}
        <div style={{ fontSize: 10.5, color: '#44403c', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '3px 10px' }}>
          {[p.email, p.phone, p.location, p.website, p.github, p.linkedin].filter(Boolean).map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
      </header>

      {data.summary && (
        <section style={sec}>
          <h2 style={secTitle}>Research Interests</h2>
          <p style={{ margin: 0, textAlign: 'justify', fontSize: 12, lineHeight: 1.55 }}>{data.summary}</p>
        </section>
      )}

      {data.education && data.education.length > 0 && (
        <section style={sec}>
          <h2 style={secTitle}>Education</h2>
          {data.education.map((edu, i) => (
            <div key={edu.id || i} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                <strong style={{ fontSize: 12.5 }}>{edu.degree} in {edu.field}</strong>
                <span style={{ fontSize: 11, color: '#57534e', whiteSpace: 'nowrap' }}>{edu.period}</span>
              </div>
              <div style={{ fontSize: 11.5, fontStyle: 'italic' }}>{edu.institution}</div>
              {edu.grade && <div style={{ fontSize: 11, color: '#57534e' }}>{edu.grade}</div>}
            </div>
          ))}
        </section>
      )}

      {data.certifications && data.certifications.length > 0 && (
        <section style={sec}>
          <h2 style={secTitle}>Publications, Talks & Awards</h2>
          <ol style={{ margin: 0, paddingLeft: 18 }}>
            {data.certifications.map((c, i) => (
              <li key={c.id || i} style={{ fontSize: 11.5, lineHeight: 1.5, marginBottom: 4 }}>
                <strong>{c.name}</strong>
                <em> — {c.issuer}</em>, {c.year}.
              </li>
            ))}
          </ol>
        </section>
      )}

      {data.experience && data.experience.length > 0 && (
        <section style={sec}>
          <h2 style={secTitle}>Research & Professional Experience</h2>
          {data.experience.map((exp, i) => (
            <div key={exp.id || i} style={{ marginBottom: 9 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                <strong style={{ fontSize: 12.5 }}>{exp.role}</strong>
                <span style={{ fontSize: 11, color: '#57534e', whiteSpace: 'nowrap' }}>{exp.period}</span>
              </div>
              <div style={{ fontSize: 11.5, fontStyle: 'italic', color: '#44403c', marginBottom: 2 }}>
                {exp.company}{exp.location ? `, ${exp.location}` : ''}
              </div>
              <RtBullets items={exp.bullets} marker="•" markerColor={accent} textStyle={{ fontSize: 11.5, lineHeight: 1.5 }} />
            </div>
          ))}
        </section>
      )}

      {data.projects && data.projects.length > 0 && (
        <section style={sec}>
          <h2 style={secTitle}>Selected Projects & Software</h2>
          {data.projects.map((proj, i) => (
            <div key={proj.id || i} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                <strong style={{ fontSize: 12 }}>{proj.title}</strong>
                {proj.link && <span style={{ fontSize: 10, color: accent, whiteSpace: 'nowrap' }}>Repository ↗</span>}
              </div>
              {proj.tech && proj.tech.length > 0 && (
                <div style={{ fontSize: 10.5, color: '#78716c', marginBottom: 2 }}>Keywords: {proj.tech.join(', ')}</div>
              )}
              <RtBullets items={proj.bullets} marker="•" markerColor={accent} textStyle={{ fontSize: 11.5, lineHeight: 1.5 }} />
            </div>
          ))}
        </section>
      )}

      {data.skills && data.skills.length > 0 && (
        <section style={{ marginBottom: 0 }}>
          <h2 style={secTitle}>Methods & Technical Skills</h2>
          <p style={{ margin: 0, fontSize: 11.5, lineHeight: 1.6 }}>
            {data.skills.join(' · ')}
          </p>
        </section>
      )}
    </div>
  );
}

// ─── Premium 4: Hybrid Modern (timeline left rail) ───────────────────────────
export function HybridModernTemplate({ data, t }) {
  const p = data.personal || {};
  const accent = t.accent;
  const sans = RT_FONT_STACKS.sans;

  const railItem = {
    position: 'relative',
    padding: '0 0 14px 22px',
    borderLeft: '2px solid #ede9fe',
  };
  const railDot = {
    position: 'absolute',
    left: -7,
    top: 3,
    width: 10,
    height: 10,
    borderRadius: '50%',
    background: accent,
    border: '2px solid #ffffff',
    boxShadow: `0 0 0 2px ${accent}55`,
  };
  const secLabel = {
    fontSize: 10.5,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: accent,
    fontWeight: 800,
    margin: '0 0 10px',
  };

  return (
    <div className="res-doc rt-hybrid-modern" style={{ fontFamily: sans, color: '#1e293b' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, paddingBottom: 12, marginBottom: 14, borderBottom: '1px solid #e2e8f0' }}>
        <div>
          <h1 style={{ margin: '0 0 3px', fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: '#0f172a' }}>
            {p.name || 'Your Name'}
          </h1>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: accent }}>{p.role || 'Product Engineer'}</p>
        </div>
        <div style={{ textAlign: 'right', fontSize: 10.5, color: '#64748b', display: 'grid', gap: 2 }}>
          {[p.email, p.phone, p.location].filter(Boolean).map((c, i) => (
            <span key={i}>{c}</span>
          ))}
          {p.website && <span style={{ color: accent, fontWeight: 700 }}>{p.website}</span>}
        </div>
      </header>

      {data.summary && (
        <p style={{ margin: '0 0 14px', fontSize: 12, lineHeight: 1.6, color: '#334155', background: '#f8fafc', borderLeft: `3px solid ${accent}`, padding: '8px 12px', borderRadius: '0 8px 8px 0' }}>
          {data.summary}
        </p>
      )}

      {data.skills && data.skills.length > 0 && (
        <section style={{ marginBottom: 16 }}>
          <h2 style={secLabel}>Toolkit</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {data.skills.map((s, i) => (
              <span key={i} style={{ fontSize: 10.5, fontWeight: 600, padding: '4px 11px', borderRadius: 999, border: `1.5px solid ${accent}`, color: '#0f172a', background: `${accent}14` }}>
                {s}
              </span>
            ))}
          </div>
        </section>
      )}

      {data.experience && data.experience.length > 0 && (
        <section style={{ marginBottom: 16 }}>
          <h2 style={secLabel}>Experience</h2>
          {data.experience.map((exp, i) => (
            <div key={exp.id || i} style={railItem}>
              <span style={railDot} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                <strong style={{ fontSize: 13.5, color: '#0f172a' }}>{exp.role}</strong>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: accent, whiteSpace: 'nowrap', background: `${accent}12`, padding: '2px 8px', borderRadius: 4 }}>{exp.period}</span>
              </div>
              <div style={{ fontSize: 11.5, color: '#64748b', marginBottom: 3 }}>{exp.company}{exp.location ? ` · ${exp.location}` : ''}</div>
              <RtBullets items={exp.bullets} marker="●" markerColor={accent} markerSize={6} textStyle={{ fontSize: 11.5, lineHeight: 1.5, color: '#334155' }} />
            </div>
          ))}
        </section>
      )}

      {data.projects && data.projects.length > 0 && (
        <section style={{ marginBottom: 16 }}>
          <h2 style={secLabel}>Shipped Work</h2>
          {data.projects.map((proj, i) => (
            <div key={proj.id || i} style={railItem}>
              <span style={railDot} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                <strong style={{ fontSize: 12.5, color: '#0f172a' }}>{proj.title}</strong>
                {proj.link && <span style={{ fontSize: 10, color: accent, fontWeight: 700, whiteSpace: 'nowrap' }}>Open ↗</span>}
              </div>
              {proj.tech && proj.tech.length > 0 && (
                <div style={{ fontSize: 10.5, color: '#64748b', marginBottom: 3 }}>{proj.tech.join(' · ')}</div>
              )}
              <RtBullets items={proj.bullets} marker="●" markerColor={accent} markerSize={6} textStyle={{ fontSize: 11.5, lineHeight: 1.5, color: '#334155' }} />
            </div>
          ))}
        </section>
      )}

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        {data.education && data.education.length > 0 && (
          <div>
            <h2 style={secLabel}>Education</h2>
            {data.education.map((edu, i) => (
              <div key={edu.id || i} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{edu.degree}</div>
                <div style={{ fontSize: 11 }}>{edu.field} · {edu.institution}</div>
                <div style={{ fontSize: 10.5, color: accent, fontWeight: 600 }}>{edu.period}{edu.grade ? ` · ${edu.grade}` : ''}</div>
              </div>
            ))}
          </div>
        )}
        {data.certifications && data.certifications.length > 0 && (
          <div>
            <h2 style={secLabel}>Credentials</h2>
            {data.certifications.map((c, i) => (
              <div key={c.id || i} style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0f172a' }}>{c.name}</div>
                <div style={{ fontSize: 10.5, color: '#64748b' }}>{c.issuer} · {c.year}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ─── Premium 5: Sales Impact (metrics-first, bold numbers) ───────────────────
export function SalesImpactTemplate({ data, t }) {
  const p = data.personal || {};
  const accent = t.accent;
  const sans = RT_FONT_STACKS.sans;

  const secLabel = {
    fontSize: 11,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    fontWeight: 800,
    color: '#0f172a',
    margin: '0 0 8px',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  };
  const bulletStyle = { fontSize: 11.5, lineHeight: 1.5, color: '#1e293b' };

  return (
    <div className="res-doc rt-sales-impact" style={{ fontFamily: sans, padding: 0, color: '#1e293b' }}>
      {/* Bold metrics-first header band */}
      <header style={{ background: '#0f172a', color: '#ffffff', padding: '20px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: '0 0 2px', fontSize: 27, fontWeight: 900, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
              {p.name || 'Sales Professional'}
            </h1>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: accent, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {p.role || 'Account Executive'}
            </p>
          </div>
          <div style={{ fontSize: 10.5, color: '#cbd5e1', display: 'grid', gap: 2, textAlign: 'right' }}>
            {[p.email, p.phone, p.location, p.linkedin].filter(Boolean).map((c, i) => (
              <span key={i}>{c}</span>
            ))}
          </div>
        </div>
        <div style={{ height: 4, background: `linear-gradient(90deg, ${accent}, ${accent}22)`, borderRadius: 2, marginTop: 12 }} />
      </header>

      <div style={{ padding: '16px 28px 20px' }}>
        {data.summary && (
          <p style={{ margin: '0 0 14px', fontSize: 12, lineHeight: 1.55, fontWeight: 500 }}>{data.summary}</p>
        )}

        {data.skills && data.skills.length > 0 && (
          <section style={{ marginBottom: 14 }}>
            <h2 style={secLabel}>
              <span style={{ width: 18, height: 4, background: accent, display: 'inline-block', borderRadius: 2 }} />
              Core Competencies
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {data.skills.map((s, i) => (
                <span key={i} style={{ fontSize: 10.5, fontWeight: 800, padding: '4px 10px', borderRadius: 4, background: '#fff7ed', border: `1.5px solid ${accent}`, color: '#7c2d12' }}>
                  {s}
                </span>
              ))}
            </div>
          </section>
        )}

        {data.experience && data.experience.length > 0 && (
          <section style={{ marginBottom: 14 }}>
            <h2 style={secLabel}>
              <span style={{ width: 18, height: 4, background: accent, display: 'inline-block', borderRadius: 2 }} />
              Performance Record
            </h2>
            {data.experience.map((exp, i) => (
              <div key={exp.id || i} style={{ marginBottom: 11, background: '#f8fafc', borderLeft: `4px solid ${accent}`, borderRadius: '0 8px 8px 0', padding: '9px 12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ fontSize: 14, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.01em' }}>{exp.role}</strong>
                    <span style={{ fontSize: 12, color: '#64748b' }}> — {exp.company}</span>
                  </div>
                  <span style={{ fontSize: 10.5, fontWeight: 800, color: '#ffffff', background: accent, padding: '2px 9px', borderRadius: 4, whiteSpace: 'nowrap' }}>{exp.period}</span>
                </div>
                {exp.bullets && exp.bullets.length > 0 && (
                  <ul style={{ listStyle: 'none', margin: '5px 0 0', padding: 0 }}>
                    {exp.bullets.map((b, bi) => (
                      <li key={bi} style={{ display: 'flex', gap: 7, ...bulletStyle }}>
                        <span style={{ color: accent, fontWeight: 900, flexShrink: 0 }}>▲</span>
                        <span><RtMetricText text={b} color={accent} /></span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {data.projects && data.projects.length > 0 && (
          <section style={{ marginBottom: 14 }}>
            <h2 style={secLabel}>
              <span style={{ width: 18, height: 4, background: accent, display: 'inline-block', borderRadius: 2 }} />
              Deals & Campaigns Delivered
            </h2>
            {data.projects.map((proj, i) => (
              <div key={proj.id || i} style={{ marginBottom: 9 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                  <strong style={{ fontSize: 12.5, color: '#0f172a' }}>{proj.title}</strong>
                  {proj.link && <span style={{ fontSize: 10, fontWeight: 800, color: accent, whiteSpace: 'nowrap' }}>Case Study ↗</span>}
                </div>
                {proj.tech && proj.tech.length > 0 && (
                  <div style={{ fontSize: 10.5, color: '#64748b', marginBottom: 3 }}>{proj.tech.join(' · ')}</div>
                )}
                {proj.bullets && proj.bullets.length > 0 && (
                  <ul style={{ listStyle: 'none', margin: '3px 0 0', padding: 0 }}>
                    {proj.bullets.map((b, bi) => (
                      <li key={bi} style={{ display: 'flex', gap: 7, ...bulletStyle }}>
                        <span style={{ color: accent, fontWeight: 900, flexShrink: 0 }}>▲</span>
                        <span><RtMetricText text={b} color={accent} /></span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {data.education && data.education.length > 0 && (
          <section style={{ marginBottom: 0 }}>
            <h2 style={secLabel}>
              <span style={{ width: 18, height: 4, background: accent, display: 'inline-block', borderRadius: 2 }} />
              Education
            </h2>
            {data.education.map((edu, i) => (
              <div key={edu.id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, marginBottom: 5 }}>
                <strong style={{ fontSize: 12 }}>{edu.degree} in {edu.field} — {edu.institution}</strong>
                <span style={{ fontSize: 11, color: '#64748b', whiteSpace: 'nowrap' }}>{edu.period}{edu.grade ? ` · ${edu.grade}` : ''}</span>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

// ─── Premium 6: Swiss Resume (strict grid, red accents, no color blocks) ─────
export function SwissResumeTemplate({ data, t }) {
  const p = data.personal || {};
  const accent = t.accent;
  const sans = RT_FONT_STACKS.sans;

  const row = {
    display: 'grid',
    gridTemplateColumns: '110px 1fr',
    gap: 14,
    padding: '9px 0',
    borderBottom: '1px solid #e5e7eb',
  };
  const label = {
    fontSize: 9.5,
    fontWeight: 800,
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
    color: accent,
    paddingTop: 2,
  };
  const entryHead = { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 };

  return (
    <div className="res-doc rt-swiss-resume" style={{ fontFamily: sans, color: '#111827' }}>
      <header style={{ paddingBottom: 12, marginBottom: 4, borderBottom: `3px solid ${accent}` }}>
        <h1 style={{ margin: '0 0 2px', fontSize: 34, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1.05, textTransform: 'uppercase' }}>
          {p.name || 'Your Name'}
        </h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          {p.role && (
            <span style={{ fontSize: 12.5, fontWeight: 700, color: accent, textTransform: 'uppercase', letterSpacing: '0.14em' }}>
              {p.role}
            </span>
          )}
          <span style={{ fontSize: 10.5, color: '#4b5563' }}>
            {[p.location, p.email, p.phone, p.website, p.github, p.linkedin].filter(Boolean).join('  ·  ')}
          </span>
        </div>
      </header>

      {data.summary && (
        <div style={row}>
          <div style={label}>Profile</div>
          <p style={{ margin: 0, fontSize: 11.5, lineHeight: 1.55 }}>{data.summary}</p>
        </div>
      )}

      {data.skills && data.skills.length > 0 && (
        <div style={row}>
          <div style={label}>Competence</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2px 16px', fontSize: 11.5 }}>
            {data.skills.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 6 }}>
                <span style={{ color: accent, fontWeight: 900 }}>/</span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.experience && data.experience.length > 0 && (
        <div style={row}>
          <div style={label}>Experience</div>
          <div>
            {data.experience.map((exp, i) => (
              <div key={exp.id || i} style={{ marginBottom: 9 }}>
                <div style={entryHead}>
                  <strong style={{ fontSize: 12.5 }}>{exp.role}</strong>
                  <span style={{ fontSize: 10.5, color: '#6b7280', fontVariantNumeric: 'tabular-nums' }}>{exp.period}</span>
                </div>
                <div style={{ fontSize: 11, color: '#4b5563', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {exp.company}{exp.location ? ` — ${exp.location}` : ''}
                </div>
                <RtBullets items={exp.bullets} marker="—" markerColor={accent} textStyle={{ fontSize: 11, lineHeight: 1.45 }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {data.projects && data.projects.length > 0 && (
        <div style={row}>
          <div style={label}>Projects</div>
          <div>
            {data.projects.map((proj, i) => (
              <div key={proj.id || i} style={{ marginBottom: 8 }}>
                <div style={entryHead}>
                  <strong style={{ fontSize: 12 }}>{proj.title}</strong>
                  {proj.link && <span style={{ fontSize: 9.5, color: accent, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Link ↗</span>}
                </div>
                {proj.tech && proj.tech.length > 0 && (
                  <div style={{ fontSize: 10, color: '#6b7280', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {proj.tech.join(' / ')}
                  </div>
                )}
                <RtBullets items={proj.bullets} marker="—" markerColor={accent} textStyle={{ fontSize: 11, lineHeight: 1.45 }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {data.education && data.education.length > 0 && (
        <div style={row}>
          <div style={label}>Education</div>
          <div>
            {data.education.map((edu, i) => (
              <div key={edu.id || i} style={{ marginBottom: 6 }}>
                <div style={entryHead}>
                  <strong style={{ fontSize: 12 }}>{edu.degree} in {edu.field}</strong>
                  <span style={{ fontSize: 10.5, color: '#6b7280', fontVariantNumeric: 'tabular-nums' }}>{edu.period}</span>
                </div>
                <div style={{ fontSize: 11, color: '#4b5563' }}>
                  {edu.institution}{edu.grade ? ` — ${edu.grade}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.certifications && data.certifications.length > 0 && (
        <div style={{ ...row, borderBottom: 'none' }}>
          <div style={label}>Diplomas</div>
          <div style={{ fontSize: 11.5 }}>
            {data.certifications.map((c, i) => (
              <div key={c.id || i} style={{ marginBottom: 3 }}>
                <strong>{c.name}</strong> — {c.issuer}, {c.year}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Premium 7: Data Scientist (skills matrix header) ────────────────────────
export function DataScientistTemplate({ data, t }) {
  const p = data.personal || {};
  const accent = t.accent;
  const sans = RT_FONT_STACKS.sans;

  // Stable pseudo-proficiency derived from the skill name (0-100%)
  const skillLevel = (s) => 55 + ([...String(s)].reduce((a, ch) => a + ch.charCodeAt(0), 0) * 7) % 46;

  const secTitle = {
    fontSize: 11,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    fontWeight: 800,
    color: '#0f172a',
    margin: '0 0 8px',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  };

  return (
    <div className="res-doc rt-data-scientist" style={{ fontFamily: sans, padding: 0, color: '#1e293b' }}>
      {/* Skills matrix header */}
      <header style={{ padding: '18px 24px 14px', borderBottom: `3px solid ${accent}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: '0 0 2px', fontSize: 25, fontWeight: 800, letterSpacing: '-0.02em', color: '#0f172a' }}>
              {p.name || 'Data Scientist'}
            </h1>
            <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: accent }}>
              {p.role || 'Machine Learning Engineer'}
            </p>
          </div>
          <div style={{ fontSize: 10, color: '#475569', textAlign: 'right', display: 'grid', gap: 2 }}>
            {[p.email, p.phone, p.location, p.github, p.linkedin].filter(Boolean).map((c, i) => (
              <span key={i}>{c}</span>
            ))}
          </div>
        </div>

        {data.skills && data.skills.length > 0 && (
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#64748b', marginBottom: 8 }}>
              Technical Skills Matrix
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '7px 14px' }}>
              {data.skills.map((s, i) => {
                const lvl = skillLevel(s);
                return (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s}</span>
                      <span style={{ color: accent }}>{lvl}</span>
                    </div>
                    <div style={{ height: 4, background: '#e2e8f0', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ width: `${lvl}%`, height: '100%', background: `linear-gradient(90deg, ${accent}, ${accent}88)`, borderRadius: 2 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <div style={{ padding: '14px 24px 18px' }}>
        {data.summary && (
          <p style={{ margin: '0 0 13px', fontSize: 11.5, lineHeight: 1.55, color: '#334155' }}>{data.summary}</p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 20 }}>
          {/* Left: experience */}
          <div>
            {data.experience && data.experience.length > 0 && (
              <section style={{ marginBottom: 14 }}>
                <h2 style={secTitle}>
                  <span style={{ width: 14, height: 3, background: accent, display: 'inline-block', borderRadius: 2 }} />
                  Experience
                </h2>
                {data.experience.map((exp, i) => (
                  <div key={exp.id || i} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                      <strong style={{ fontSize: 12.5, color: '#0f172a' }}>{exp.role}</strong>
                      <span style={{ fontSize: 10, color: accent, fontWeight: 700, whiteSpace: 'nowrap' }}>{exp.period}</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 3 }}>{exp.company}{exp.location ? ` · ${exp.location}` : ''}</div>
                    <RtBullets items={exp.bullets} marker="›" markerColor={accent} textStyle={{ fontSize: 11, lineHeight: 1.5 }} />
                  </div>
                ))}
              </section>
            )}

            {data.education && data.education.length > 0 && (
              <section style={{ marginBottom: data.certifications?.length ? 14 : 0 }}>
                <h2 style={secTitle}>
                  <span style={{ width: 14, height: 3, background: accent, display: 'inline-block', borderRadius: 2 }} />
                  Education
                </h2>
                {data.education.map((edu, i) => (
                  <div key={edu.id || i} style={{ marginBottom: 7 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0f172a' }}>{edu.degree} in {edu.field}</div>
                    <div style={{ fontSize: 10.5, color: '#64748b' }}>{edu.institution} · {edu.period}{edu.grade ? ` · ${edu.grade}` : ''}</div>
                  </div>
                ))}
              </section>
            )}
          </div>

          {/* Right: projects & credentials */}
          <div>
            {data.projects && data.projects.length > 0 && (
              <section style={{ marginBottom: 14 }}>
                <h2 style={secTitle}>
                  <span style={{ width: 14, height: 3, background: accent, display: 'inline-block', borderRadius: 2 }} />
                  Models & Projects
                </h2>
                {data.projects.map((proj, i) => (
                  <div key={proj.id || i} style={{ marginBottom: 9, border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                      <strong style={{ fontSize: 11.5, color: '#0f172a' }}>{proj.title}</strong>
                      {proj.link && <span style={{ fontSize: 9.5, color: accent, fontWeight: 700, whiteSpace: 'nowrap' }}>↗</span>}
                    </div>
                    {proj.tech && proj.tech.length > 0 && (
                      <div style={{ fontSize: 9, color: '#64748b', margin: '3px 0' }}>{proj.tech.join(' · ')}</div>
                    )}
                    <RtBullets items={proj.bullets} marker="›" markerColor={accent} textStyle={{ fontSize: 10.5, lineHeight: 1.5 }} />
                  </div>
                ))}
              </section>
            )}

            {data.certifications && data.certifications.length > 0 && (
              <section>
                <h2 style={secTitle}>
                  <span style={{ width: 14, height: 3, background: accent, display: 'inline-block', borderRadius: 2 }} />
                  Certifications
                </h2>
                {data.certifications.map((c, i) => (
                  <div key={c.id || i} style={{ marginBottom: 6 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#0f172a' }}>{c.name}</div>
                    <div style={{ fontSize: 10, color: '#64748b' }}>{c.issuer} · {c.year}</div>
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Dispatcher ────────────────────────────────────────────────────────
export default function ResumeRenderer({ data, templateId, isPro = false, formatting }) {
  const tid = templateId || data?.templateId || 'ats-classic';
  const fmt = formatting || data?.formatting || {};
  const fontScale = fmt.fontSize === 'compact' ? 0.9 : fmt.fontSize === 'roomy' ? 1.08 : 0.98;
  const spacingScale = fmt.spacing === 'compact' ? 0.85 : fmt.spacing === 'relaxed' ? 1.15 : 0.95;

  const defaultAccents = {
    'ats-classic': '#111827',
    'modern-tech': '#0284c7',
    'clean-minimal': '#27272a',
    'mono-developer': '#059669',
    'executive-pro': '#d97706',
    'nordic-editorial-pro': '#6366f1',
    'matrix-cli-pro': '#10b981',
    'executive-serif': '#1e3a5f',
    'tech-lead-two-column': '#0ea5e9',
    'academic-cv': '#7f1d1d',
    'hybrid-modern': '#8b5cf6',
    'sales-impact': '#ea580c',
    'swiss-resume': '#dc2626',
    'data-scientist': '#0891b2',
  };

  const activeAccent = fmt.accentColor || defaultAccents[tid] || '#111827';
  const t = { accent: activeAccent };

  const renderTemplate = () => {
    switch (tid) {
      case 'modern-tech':
        return <ModernTechTemplate data={data} t={t} />;
      case 'clean-minimal':
        return <CleanMinimalTemplate data={data} t={t} />;
      case 'mono-developer':
        return <MonoDeveloperTemplate data={data} t={t} />;
      case 'executive-pro':
        return <ExecutiveProTemplate data={data} t={t} />;
      case 'nordic-editorial-pro':
        return <NordicEditorialProTemplate data={data} t={t} />;
      case 'matrix-cli-pro':
        return <MatrixCLIProTemplate data={data} t={t} />;
      case 'executive-serif':
        return <ExecutiveSerifTemplate data={data} t={t} />;
      case 'tech-lead-two-column':
        return <TechLeadTwoColumnTemplate data={data} t={t} />;
      case 'academic-cv':
        return <AcademicCVTemplate data={data} t={t} />;
      case 'hybrid-modern':
        return <HybridModernTemplate data={data} t={t} />;
      case 'sales-impact':
        return <SalesImpactTemplate data={data} t={t} />;
      case 'swiss-resume':
        return <SwissResumeTemplate data={data} t={t} />;
      case 'data-scientist':
        return <DataScientistTemplate data={data} t={t} />;
      case 'ats-classic':
      default:
        return <ATSClassicTemplate data={data} t={t} />;
    }
  };

  return (
    <div
      className="res-single-page-wrapper"
      style={{
        '--res-font-scale': fontScale,
        '--res-spacing-scale': spacingScale,
        '--res-accent': activeAccent,
        display: 'flex',
        justifyContent: 'center',
        width: '100%',
      }}
    >
      {renderTemplate()}
    </div>
  );
}
