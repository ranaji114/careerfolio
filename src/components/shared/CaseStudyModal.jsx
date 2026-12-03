import React from 'react';

export default function CaseStudyModal({ isOpen = true, project, onClose, t }) {
  if (!isOpen || !project) return null;

  const accentColor = t?.accent || '#38bdf8';
  const bgCard = t?.card || '#0f172a';
  const textInk = t?.ink || '#f8fafc';
  const textMuted = t?.muted || '#94a3b8';
  const borderColor = t?.border || '#1e293b';

  return (
    <div
      className="upgrade-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ zIndex: 100000 }}
    >
      <div
        className="ai-modal-card"
        style={{
          maxWidth: 820,
          width: '94%',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: bgCard,
          color: textInk,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          padding: 36,
          boxShadow: '0 25px 60px rgba(0,0,0,0.75)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, borderBottom: `1px solid ${borderColor}`, paddingBottom: 18 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{ color: accentColor, fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                ◈ Case Study & Architecture
              </span>
              {project.status && (
                <span style={{ background: `${accentColor}22`, color: accentColor, border: `1px solid ${accentColor}44`, fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 10 }}>
                  {project.status}
                </span>
              )}
            </div>
            <h1 style={{ color: textInk, margin: '2px 0 6px', fontSize: 26, fontWeight: 800 }}>
              {project.title}
            </h1>
            {project.tag && (
              <p style={{ color: textMuted, fontSize: 13, margin: 0 }}>
                {project.tag}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: textMuted, fontSize: 26, cursor: 'pointer', lineHeight: 1 }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Action Links */}
        {(project.demo || project.github || project.liveUrl || project.githubUrl) && (
          <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
            {(project.demo || project.liveUrl) && (
              <a
                href={project.demo || project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button"
                style={{
                  background: accentColor,
                  color: t?.bg || '#090d16',
                  textDecoration: 'none',
                  fontWeight: 800,
                  fontSize: 13,
                  padding: '8px 16px',
                  borderRadius: 8,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                🌐 Launch Live System ↗
              </a>
            )}
            {(project.github || project.githubUrl) && (
              <a
                href={project.github || project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-outline"
                style={{
                  borderColor: borderColor,
                  color: textInk,
                  textDecoration: 'none',
                  fontSize: 13,
                  padding: '8px 16px',
                  borderRadius: 8,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                ⚡ Source Code ↗
              </a>
            )}
          </div>
        )}

        {/* Body content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Overview */}
          <div>
            <h3 style={{ color: accentColor, fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 8px' }}>
              01 // Overview & Scope
            </h3>
            <p style={{ color: textInk, fontSize: 14.5, lineHeight: 1.6, margin: 0 }}>
              {project.description || 'Full-stack software engineering project.'}
            </p>
          </div>

          {/* Problem & Solution Grid */}
          {(project.problem || project.solution) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              {project.problem && (
                <div style={{ background: '#171410', border: '1px solid #f59e0b33', borderRadius: 12, padding: 18 }}>
                  <strong style={{ color: '#f59e0b', fontSize: 13, display: 'block', marginBottom: 6 }}>
                    ✦ The Challenge / Problem
                  </strong>
                  <p style={{ color: '#cbd5e1', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                    {project.problem}
                  </p>
                </div>
              )}
              {project.solution && (
                <div style={{ background: '#0a1a12', border: '1px solid #10b98133', borderRadius: 12, padding: 18 }}>
                  <strong style={{ color: '#10b981', fontSize: 13, display: 'block', marginBottom: 6 }}>
                    ✓ The Architectural Solution
                  </strong>
                  <p style={{ color: '#cbd5e1', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                    {project.solution}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Key Engineering Highlights */}
          {project.highlights && project.highlights.length > 0 && (
            <div>
              <h3 style={{ color: accentColor, fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 10px' }}>
                02 // Engineering Deliverables & Key Highlights
              </h3>
              <ul style={{ margin: 0, paddingLeft: 20, color: textInk, fontSize: 13.5, lineHeight: 1.6 }}>
                {project.highlights.map((h, i) => (
                  <li key={i} style={{ marginBottom: 8 }}>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tech Stack Chips */}
          {project.tech && project.tech.length > 0 && (
            <div>
              <h3 style={{ color: accentColor, fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 10px' }}>
                03 // Technical Stack & Runtime
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {project.tech.map((tItem, ti) => (
                  <span
                    key={ti}
                    style={{
                      background: `${accentColor}18`,
                      color: accentColor,
                      border: `1px solid ${accentColor}33`,
                      padding: '4px 10px',
                      borderRadius: 6,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {tItem}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Architecture / Challenges / Metrics */}
          {(project.architecture || project.challenges || project.metrics) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {project.architecture && (
                <div style={{ background: '#090d16', border: `1px solid ${borderColor}`, borderRadius: 10, padding: 16 }}>
                  <strong style={{ color: textInk, fontSize: 13, display: 'block', marginBottom: 6 }}>
                    🏗 System Architecture & Topology:
                  </strong>
                  <p style={{ color: textMuted, fontSize: 13, margin: 0, lineHeight: 1.5 }}>
                    {project.architecture}
                  </p>
                </div>
              )}
              {project.metrics && (
                <div style={{ background: '#0a1a12', border: '1px solid #10b98133', borderRadius: 10, padding: 16 }}>
                  <strong style={{ color: '#10b981', fontSize: 13, display: 'block', marginBottom: 6 }}>
                    📊 Quantified Production Metrics:
                  </strong>
                  <p style={{ color: '#6ee7b7', fontSize: 13, margin: 0, lineHeight: 1.5 }}>
                    {project.metrics}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ marginTop: 32, paddingTop: 18, borderTop: `1px solid ${borderColor}`, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            className="button button-outline"
            onClick={onClose}
            style={{ borderColor: borderColor, color: textInk }}
          >
            Close Case Study
          </button>
        </div>
      </div>
    </div>
  );
}
