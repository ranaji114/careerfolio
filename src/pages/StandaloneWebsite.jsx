import React, { useState, useEffect } from 'react';
import RecruiterHUD from '../components/shared/RecruiterHUD';
import { findPortfolioBySlugOrId } from '../utils/publicRouting';
import { fetchPublicPortfolio } from '../utils/cloudSync';
import { BLOCK_TYPES } from '../data/defaultPortfolio';
import { incrementViewCount } from '../utils/analytics';

export default function StandaloneWebsite({ slugOrId }) {
  const [showRecruiterHUD, setShowRecruiterHUD] = useState(false);
  const localPortfolio = findPortfolioBySlugOrId(slugOrId);
  const [cloudPortfolio, setCloudPortfolio] = useState(null);

  // Cloud-first public route: if the D1 backend knows this slug, its version
  // wins (it is the canonical published copy). Localstorage stays the fallback
  // for the offline demo.
  useEffect(() => {
    let cancelled = false;
    fetchPublicPortfolio(slugOrId).then((remote) => {
      if (!cancelled && remote) setCloudPortfolio(remote);
    });
    return () => {
      cancelled = true;
    };
  }, [slugOrId]);

  const portfolio = cloudPortfolio || localPortfolio;

  const homeBlocks = portfolio?.pages?.home?.blocks || [];
  const heroBlock = homeBlocks.find((block) => block.type === BLOCK_TYPES.HERO) || {};
  const aboutBlock = homeBlocks.find((block) => block.type === BLOCK_TYPES.ABOUT)
    || portfolio?.pages?.about?.blocks?.find((block) => block.type === BLOCK_TYPES.ABOUT) || {};
  const projectsBlock = homeBlocks.find((block) => block.type === BLOCK_TYPES.PROJECTS)
    || portfolio?.pages?.work?.blocks?.find((block) => block.type === BLOCK_TYPES.PROJECTS) || {};
  const skillsBlock = homeBlocks.find((block) => block.type === BLOCK_TYPES.SKILLS) || {};

  const name = heroBlock.name || 'Personal Profile';
  const role = heroBlock.role || 'Developer & Creator';
  const location = heroBlock.location || '';
  const email = heroBlock.email || '';
  const tagline = heroBlock.tagline || '';
  const projects = projectsBlock.projects || [];
  const skillCategories = skillsBlock.categories || [];

  useEffect(() => {
    if (portfolio?.id) incrementViewCount(portfolio.id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (portfolio) document.title = `${name} — ${role}`;
    return () => { document.title = 'Careerfolio'; };
  }, [name, role, portfolio]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setShowRecruiterHUD((previous) => !previous);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!portfolio) {
    return (
      <div className="standalone-404">
        <div className="standalone-404-card">
          <span className="brand-star">✦</span>
          <h2>Profile not found</h2>
          <p>The link "{slugOrId}" doesn't exist or hasn't been saved yet.</p>
          <a href="/" className="button button-lime">Go to Careerfolio Home →</a>
        </div>
      </div>
    );
  }

  return (
    <div className="standalone-website-root" style={{ minHeight: '100vh', background: '#0a0f0d', color: '#e8f5ee', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: 760 }}>
        <header style={{ marginBottom: 48, paddingBottom: 32, borderBottom: '1px solid #1e2e26' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 36, fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.04em', color: '#ffffff' }}>{name}</h1>
              <p style={{ fontSize: 18, color: '#7af844', margin: '0 0 12px', fontWeight: 600 }}>{role}</p>
              {tagline && <p style={{ fontSize: 15, color: '#94a3b8', margin: '0 0 16px', maxWidth: 540 }}>{tagline}</p>}
              <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#6b8f7a', flexWrap: 'wrap' }}>
                {location && <span>📍 {location}</span>}
                {email && <a href={`mailto:${email}`} style={{ color: '#7af844', textDecoration: 'none' }}>✉ {email}</a>}
              </div>
            </div>
            <button onClick={() => setShowRecruiterHUD(true)} style={{ background: '#111a16', border: '1px solid #1e2e26', color: '#7af844', padding: '8px 14px', borderRadius: 8, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>⌘K Quick View</button>
          </div>
        </header>

        {aboutBlock.body && <section style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#7af844', marginBottom: 12 }}>About</h2>
          <p style={{ fontSize: 16, lineHeight: 1.7, color: '#cbd5e1', margin: 0, whiteSpace: 'pre-line' }}>{aboutBlock.body}</p>
        </section>}

        {projects.length > 0 && <section style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#7af844', marginBottom: 20 }}>Selected Work</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {projects.map((project, index) => <article key={project.id || index} style={{ background: '#111a16', border: '1px solid #1e2e26', borderRadius: 12, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: '#ffffff' }}>{project.title}</h3>
                <div style={{ display: 'flex', gap: 12 }}>
                  {project.demo && <a href={project.demo} target="_blank" rel="noreferrer" style={{ color: '#7af844', fontSize: 13 }}>Live ↗</a>}
                  {project.github && <a href={project.github} target="_blank" rel="noreferrer" style={{ color: '#94a3b8', fontSize: 13 }}>GitHub ↗</a>}
                </div>
              </div>
              {project.description && <p style={{ fontSize: 14, color: '#94a3b8', margin: '0 0 16px', lineHeight: 1.5 }}>{project.description}</p>}
              {project.tech?.length > 0 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {project.tech.map((tech, techIndex) => <span key={techIndex} style={{ background: '#0a0f0d', border: '1px solid #1e2e26', color: '#cbd5e1', padding: '3px 8px', borderRadius: 6, fontSize: 11 }}>{tech}</span>)}
              </div>}
            </article>)}
          </div>
        </section>}

        {skillCategories.length > 0 && <section style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#7af844', marginBottom: 16 }}>Skills &amp; Toolkit</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {skillCategories.map((category, index) => <div key={index}>
              {category.label && <h3 style={{ fontSize: 13, color: '#6b8f7a', margin: '0 0 8px' }}>{category.label}</h3>}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{(category.items || []).map((skill, skillIndex) => <span key={skillIndex} style={{ background: '#111a16', border: '1px solid #1e2e26', color: '#e8f5ee', padding: '6px 12px', borderRadius: 8, fontSize: 13 }}>{skill}</span>)}</div>
            </div>)}
          </div>
        </section>}

        <footer style={{ paddingTop: 32, borderTop: '1px solid #1e2e26', textAlign: 'center', fontSize: 12, color: '#6b8f7a' }}>Published with Careerfolio</footer>
      </div>
      {showRecruiterHUD && <RecruiterHUD portfolio={portfolio} isPro={portfolio.isPro} onClose={() => setShowRecruiterHUD(false)} />}
    </div>
  );
}
