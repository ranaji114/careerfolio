import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

// ── color helper: tokens may be hex or any css color ────────────────────────
function hexToRgb(hex) {
  if (typeof hex !== 'string') return null;
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function withAlpha(color, a) {
  const rgb = hexToRgb(color);
  if (!rgb) return color;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}
function pickContrast(color, fallback = '#101018') {
  const rgb = hexToRgb(color);
  if (!rgb) return fallback;
  const [r, g, b] = rgb;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#101018' : '#ffffff';
}

// ── three.js hero scene: floating torus knot + icosahedron swarm ────────────
// Silent CSS-only fallback when WebGL is unavailable. Full cleanup on unmount.
function HeroScene({ accent }) {
  const hostRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;

    let raf = 0;

    try {
      const accentColor = new THREE.Color(accent || '#ff6b6b');
      const rimColor = accentColor.clone().offsetHSL(0.5, 0.05, 0.1);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
      camera.position.set(0, 0, 9);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      host.appendChild(canvas);

      // Accent-keyed lighting rig (directional lights only → version-stable)
      scene.add(new THREE.AmbientLight(0xffffff, 0.45));
      const key = new THREE.DirectionalLight(accentColor, 1.9);
      key.position.set(4, 3, 6);
      scene.add(key);
      const rim = new THREE.DirectionalLight(rimColor, 1.2);
      rim.position.set(-5, -2, -4);
      scene.add(rim);
      const top = new THREE.DirectionalLight(0xffffff, 0.5);
      top.position.set(0, 6, 3);
      scene.add(top);

      const group = new THREE.Group();
      scene.add(group);

      // Centerpiece: molten torus knot
      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.25, 0.36, 220, 36),
        new THREE.MeshStandardMaterial({ color: accentColor, metalness: 0.85, roughness: 0.22 })
      );
      knot.position.set(3.0, 0.25, -0.6);
      group.add(knot);

      // Icosahedron swarm — mix of solid chrome + accent wireframes
      const solids = [];
      for (let i = 0; i < 11; i++) {
        const size = 0.16 + (i % 3) * 0.13;
        const isWire = i % 3 === 2;
        const geo = new THREE.IcosahedronGeometry(size, 0);
        const mat = isWire
          ? new THREE.MeshBasicMaterial({ color: accentColor, wireframe: true, transparent: true, opacity: 0.55 })
          : new THREE.MeshStandardMaterial({
              color: i % 2 ? accentColor.clone().lerp(new THREE.Color(0xffffff), 0.55) : 0xdfe4ec,
              metalness: 0.75, roughness: 0.28, flatShading: true,
            });
        const mesh = new THREE.Mesh(geo, mat);
        const angle = (i / 11) * Math.PI * 2;
        const baseX = Math.cos(angle) * (3.4 + (i % 4) * 1.1) - 1.4;
        const baseY = Math.sin(angle * 1.35) * 2.1;
        mesh.position.set(baseX, baseY, -1.6 - (i % 5) * 0.85);
        mesh.userData = {
          baseY,
          spin: 0.25 + (i % 4) * 0.12,
          bobAmp: 0.16 + (i % 5) * 0.05,
          bobSpeed: 0.5 + (i % 4) * 0.22,
          phase: angle * 2.7,
        };
        group.add(mesh);
        solids.push(mesh);
      }

      // Subtle pointer parallax on the hero container
      let targetX = 0, targetY = 0, curX = 0, curY = 0;
      const parallaxHost = host.parentElement || host;
      const onPointerMove = (e) => {
        const rect = parallaxHost.getBoundingClientRect();
        targetX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        targetY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      };
      parallaxHost.addEventListener('pointermove', onPointerMove);

      // Resize handling
      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      // Animation loop (single static frame under prefers-reduced-motion)
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let last = performance.now();
      let elapsed = 0;
      const tick = (now) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        elapsed += dt;

        knot.rotation.x += 0.32 * dt;
        knot.rotation.y += 0.48 * dt;
        for (let i = 0; i < solids.length; i++) {
          const m = solids[i];
          const u = m.userData;
          m.rotation.x += u.spin * dt;
          m.rotation.y += u.spin * 1.35 * dt;
          m.position.y = u.baseY + Math.sin(elapsed * u.bobSpeed + u.phase) * u.bobAmp;
        }
        group.position.y = Math.sin(elapsed * 0.45) * 0.14;

        curX += (targetX - curX) * 0.045;
        curY += (targetY - curY) * 0.045;
        camera.position.x = curX * 0.7;
        camera.position.y = -curY * 0.45;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };
      if (reduceMotion) {
        renderer.render(scene, camera);
      } else {
        raf = requestAnimationFrame(tick);
      }

      return () => {
        cancelAnimationFrame(raf);
        parallaxHost.removeEventListener('pointermove', onPointerMove);
        ro.disconnect();
        try {
          scene.traverse((obj) => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((m) => m.dispose());
            }
          });
          renderer.dispose();
          if (canvas.parentNode === host) host.removeChild(canvas);
        } catch { /* noop */ }
      };
    } catch {
      setFailed(true);
      try { while (host.firstChild) host.removeChild(host.firstChild); } catch { /* noop */ }
      return undefined;
    }
  }, [failed, accent]);

  if (failed) return null;
  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}
    />
  );
}

const NAV_PAGES = ['home', 'work', 'about', 'contact'];
const NAV_LABELS = { home: 'Home', work: 'Work', about: 'About', contact: 'Contact' };

const liftIn = {
  initial: { opacity: 0, y: 34, z: -90 },
  whileInView: { opacity: 1, y: 0, z: 0 },
  viewport: { once: true, margin: '-70px' },
  transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
};

export default function ThreeDLayout({
  portfolio,
  page = 'home',
  t,
  editMode,
  onEditBlock,
  onChangePage,
  isPro,
  onOpenRecruiterHUD,
}) {
  const currentPage = NAV_PAGES.includes(page) ? page : 'home';

  const all = NAV_PAGES.flatMap((p) => portfolio?.pages?.[p]?.blocks || []);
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
  const accent = t.accent || '#ff6b6b';
  const onAccent = pickContrast(accent);
  const contactEmail = contactBlock.email || hero.email || '';
  const initials = (name || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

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

  // Deep card base
  const depthCard = {
    background: t.card,
    borderRadius: 20,
    border: `1px solid ${t.border}`,
    boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 10px 20px rgba(0,0,0,0.4), 0 0 40px ${withAlpha(accent, 0.07)}`,
  };
  const overline = {
    fontSize: 11, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase',
    color: accent,
  };
  const glowBtn = (filled) => ({
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: '13px 28px', borderRadius: 12,
    background: filled ? accent : 'transparent',
    color: filled ? onAccent : accent,
    fontFamily: t.fonts?.body, fontSize: 14, fontWeight: 700,
    border: filled ? 'none' : `1px solid ${withAlpha(accent, 0.5)}`,
    boxShadow: filled ? `0 12px 30px ${withAlpha(accent, 0.35)}` : 'none',
    cursor: 'pointer', textDecoration: 'none',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  });

  // 3D project card inside a perspective container
  const ProjectCard3D = ({ p, i }) => (
    <motion.article
      {...liftIn}
      whileHover={{ rotateX: 6, rotateY: -8, z: 40 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      style={{
        ...depthCard,
        transformStyle: 'preserve-3d',
        padding: 32,
        display: 'flex', flexDirection: 'column', gap: 15,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* depth glow behind the card face */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(420px 220px at 85% -10%, ${withAlpha(accent, 0.14)}, transparent 65%)`,
          transform: 'translateZ(-20px)', pointerEvents: 'none',
        }}
      />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <h3
          style={{
            fontFamily: t.fonts?.heading, fontSize: 24, fontWeight: 700, margin: 0,
            transform: 'translateZ(40px)',
          }}
        >
          {p.title || 'Untitled'}
        </h3>
        {p.status ? (
          <span
            style={{
              padding: '6px 14px', borderRadius: 999, fontSize: 10, fontWeight: 800,
              letterSpacing: '0.14em', textTransform: 'uppercase',
              background: withAlpha(accent, 0.16), color: accent,
              transform: 'translateZ(30px)', flexShrink: 0,
            }}
          >
            {p.status}
          </span>
        ) : null}
      </div>
      {p.tag ? (
        <div style={{ ...overline, fontSize: 10, transform: 'translateZ(30px)' }}>{p.tag}</div>
      ) : null}
      {p.description ? (
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: t.muted, transform: 'translateZ(24px)' }}>
          {p.description}
        </p>
      ) : null}
      {Array.isArray(p.highlights) && p.highlights.length > 0 ? (
        <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 7, transform: 'translateZ(20px)' }}>
          {p.highlights.map((h, j) => (
            <li key={j} style={{ fontSize: 14, lineHeight: 1.6, color: t.muted }}>{h}</li>
          ))}
        </ul>
      ) : null}
      {Array.isArray(p.tech) && p.tech.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 2, transform: 'translateZ(50px)' }}>
          {p.tech.map((c, j) => (
            <span
              key={j}
              style={{
                padding: '7px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600,
                background: withAlpha(accent, 0.1), color: accent,
                border: `1px solid ${withAlpha(accent, 0.25)}`,
                boxShadow: `0 8px 18px rgba(0,0,0,0.35), 0 0 12px ${withAlpha(accent, 0.12)}`,
              }}
            >
              {c}
            </span>
          ))}
        </div>
      ) : null}
      {(p.github || p.demo) && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6, transform: 'translateZ(46px)' }}>
          {p.demo ? <a href={p.demo} target="_blank" rel="noreferrer" style={glowBtn(true)} className="d3-btn">Open demo ↗</a> : null}
          {p.github ? <a href={p.github} target="_blank" rel="noreferrer" style={glowBtn(false)} className="d3-btn">GitHub ↗</a> : null}
        </div>
      )}
    </motion.article>
  );

  // Floating 3D skill tile — alternating depths
  const SkillTile = ({ label, items, i }) => {
    const depth = [36, -14, 22, -30][i % 4];
    const rotY = [-8, 6, -5, 8][i % 4];
    return (
      <motion.div
        {...liftIn}
        animate={{ y: [0, -7, 0] }}
        transition={{ y: { duration: 4 + (i % 4), repeat: Infinity, ease: 'easeInOut' } }}
        style={{
          ...depthCard,
          transformStyle: 'preserve-3d',
          transform: `translateZ(${depth}px) rotateY(${rotY}deg)`,
          padding: '26px 28px',
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14, transform: 'translateZ(30px)' }}>
          <span style={{ color: accent, marginRight: 8 }}>▚</span>{label}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, transform: 'translateZ(20px)' }}>
          {(items || []).map((s, j) => (
            <span
              key={j}
              style={{
                padding: '7px 15px', borderRadius: 9, fontSize: 12.5, fontWeight: 600,
                background: withAlpha(accent, 0.08), color: t.ink,
                border: `1px solid ${t.border}`,
                boxShadow: '0 6px 14px rgba(0,0,0,0.35)',
              }}
            >
              {s}
            </span>
          ))}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="d3-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body, overflowX: 'hidden' }}>
      <style>{`
        .d3-root { -webkit-font-smoothing: antialiased; }
        .d3-btn:hover { transform: translateY(-2px); }
        .d3-btn:active { transform: translateY(1px); }
        .d3-navlink {
          border: 1px solid transparent; background: transparent; cursor: pointer;
          font-size: 13px; font-weight: 600; padding: 10px 18px; border-radius: 10px;
          color: inherit; font-family: inherit; transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease;
        }
        .d3-input {
          width: 100%; padding: 14px 18px; border-radius: 12px; font-size: 14.5px;
          border: 1px solid ${t.border}; background: ${t.bg}; color: ${t.ink};
          outline: none; font-family: inherit; box-sizing: border-box;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .d3-input:focus { border-color: ${accent}; box-shadow: 0 0 0 3px ${withAlpha(accent, 0.2)}, 0 10px 24px rgba(0,0,0,0.4); }
        @media (max-width: 768px) {
          .d3-huge { font-size: 46px !important; }
          .d3-cols { grid-template-columns: 1fr !important; }
          .d3-perspective { grid-template-columns: 1fr !important; }
          .d3-skillgrid { grid-template-columns: 1fr !important; }
          .d3-skillgrid > div { transform: none !important; }
          .d3-avatarstack { transform: scale(0.8) !important; }
        }
      `}</style>

      {/* ── Nav ────────────────────────────────────────────────────────────── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: withAlpha(t.bg, 0.85), backdropFilter: 'blur(12px)', borderBottom: `1px solid ${t.border}` }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <button
            onClick={() => onChangePage && onChangePage('home')}
            style={{
              fontFamily: t.fonts?.heading, fontSize: 19, fontWeight: 700, background: 'none',
              border: 'none', color: t.ink, cursor: 'pointer', padding: 0,
              display: 'flex', alignItems: 'center', gap: 10,
            }}
          >
            <span
              style={{
                width: 12, height: 12, borderRadius: 3, background: accent,
                display: 'inline-block', transform: 'rotate(45deg)',
                boxShadow: `0 0 14px ${withAlpha(accent, 0.8)}`,
              }}
            />
            {name}
          </button>
          <nav style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {NAV_PAGES.map((p) => {
              const active = p === currentPage;
              return (
                <button
                  key={p}
                  className="d3-navlink"
                  onClick={() => onChangePage && onChangePage(p)}
                  style={
                    active
                      ? { color: onAccent, background: accent, boxShadow: `0 8px 24px ${withAlpha(accent, 0.4)}` }
                      : { color: t.muted }
                  }
                >
                  {NAV_LABELS[p]}
                </button>
              );
            })}
            {typeof onOpenRecruiterHUD === 'function' && (
              <button onClick={onOpenRecruiterHUD} className="d3-navlink" style={{ color: accent, border: `1px solid ${withAlpha(accent, 0.4)}` }}>
                Quick Scan
              </button>
            )}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 24px 100px' }}>
        {/* ═══════════════ HOME ═══════════════ */}
        {currentPage === 'home' && (
          <div>
            {/* Hero — live three.js scene (torus knot + icosahedron swarm) behind content */}
            <section style={{ padding: '80px 0 60px', position: 'relative' }}>
              {/* static CSS glow — also serves as the WebGL fallback backdrop */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute', inset: '-60px -40px 0', zIndex: 0, pointerEvents: 'none',
                  background: `radial-gradient(720px 440px at 72% 18%, ${withAlpha(accent, 0.13)}, transparent 70%), radial-gradient(540px 400px at 12% 85%, ${withAlpha(accent, 0.07)}, transparent 72%)`,
                }}
              />
              <HeroScene accent={accent} />
              <div className="d3-cols" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 56, alignItems: 'center', position: 'relative', zIndex: 1 }}>
                <div>
                  <div style={{ ...overline, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 34, height: 1, background: accent, display: 'inline-block' }} />
                    {hero.location || 'Portfolio'}
                  </div>
                  <h1
                    className="d3-huge"
                    style={{
                      fontFamily: t.fonts?.heading, fontSize: 'clamp(44px, 6.4vw, 76px)', fontWeight: 700,
                      letterSpacing: '-0.03em', lineHeight: 1.05, margin: '0 0 20px',
                      textShadow: `0 20px 50px ${withAlpha(accent, 0.18)}`,
                    }}
                  >
                    {name}
                  </h1>
                  <p style={{ fontSize: 20, fontWeight: 600, color: accent, margin: '0 0 12px', textShadow: `0 8px 30px ${withAlpha(accent, 0.3)}` }}>
                    {role}
                  </p>
                  {hero.tagline ? (
                    <p style={{ fontSize: 16, lineHeight: 1.75, color: t.muted, margin: '0 0 34px', maxWidth: 540 }}>{hero.tagline}</p>
                  ) : null}
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                    <button onClick={() => onChangePage && onChangePage('work')} className="d3-btn" style={glowBtn(true)}>
                      {hero.ctaLabel || 'View my work'} →
                    </button>
                    <button onClick={() => onChangePage && onChangePage('contact')} className="d3-btn" style={glowBtn(false)}>
                      {hero.secondaryLabel || "Let's talk"}
                    </button>
                  </div>
                </div>

                {/* Floating layered avatar stack (preserve-3d) */}
                <div style={{ perspective: 1000 }}>
                  <motion.div
                    className="d3-avatarstack"
                    initial={{ opacity: 0, y: 24, z: -120 }}
                    animate={{ opacity: 1, y: 0, z: 0 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformStyle: 'preserve-3d', transform: 'rotateY(-14deg) rotateX(6deg)', position: 'relative', width: 220, height: 260 }}
                  >
                    {/* back layers */}
                    <div
                      style={{
                        position: 'absolute', inset: '20px -18px -18px 20px', borderRadius: 22,
                        background: withAlpha(accent, 0.12),
                        border: `1px solid ${withAlpha(accent, 0.2)}`,
                        transform: 'translateZ(-80px)', filter: 'blur(1px)',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute', inset: '10px -8px -8px 10px', borderRadius: 22,
                        background: withAlpha(accent, 0.2),
                        border: `1px solid ${withAlpha(accent, 0.3)}`,
                        transform: 'translateZ(-40px)',
                      }}
                    />
                    {/* front layer */}
                    <div
                      style={{
                        position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden',
                        background: t.card, border: `1px solid ${t.border}`,
                        boxShadow: `0 40px 80px rgba(0,0,0,0.55), 0 0 60px ${withAlpha(accent, 0.12)}`,
                        transform: 'translateZ(30px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      {hero.avatar ? (
                        <img src={hero.avatar} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      ) : (
                        <span style={{ fontFamily: t.fonts?.heading, fontSize: 64, fontWeight: 700, color: accent, textShadow: `0 10px 30px ${withAlpha(accent, 0.4)}` }}>
                          {initials}
                        </span>
                      )}
                    </div>
                    {/* floating depth chip */}
                    <div
                      style={{
                        position: 'absolute', bottom: -16, left: -26, padding: '10px 18px',
                        borderRadius: 12, background: t.card, border: `1px solid ${t.border}`,
                        boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                        transform: 'translateZ(70px)', fontSize: 12.5, fontWeight: 700, color: accent,
                      }}
                    >
                      ◆ {hero.location || 'Available for work'}
                    </div>
                  </motion.div>
                </div>
              </div>

              {stats.length > 0 && (
                <motion.div {...liftIn} style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 70, position: 'relative', zIndex: 1 }}>
                  {stats.map((s, i) => (
                    <div
                      key={i}
                      style={{
                        ...depthCard, padding: '24px 34px', minWidth: 150,
                        transform: `translateZ(${[0, 14, 8][i % 3]}px)`,
                      }}
                    >
                      <div style={{ fontFamily: t.fonts?.heading, fontSize: 34, fontWeight: 700, color: accent, textShadow: `0 8px 24px ${withAlpha(accent, 0.35)}` }}>
                        {s.value}
                      </div>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: t.muted, marginTop: 4, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                        {s.label}
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </section>

            {/* Featured projects — 3D perspective grid */}
            {projects.length > 0 && (
              <section style={{ padding: '50px 0 30px' }}>
                <div style={{ marginBottom: 34, display: 'flex', alignItems: 'baseline', gap: 18 }}>
                  <h2 style={{ fontFamily: t.fonts?.heading, fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
                    {projectsBlock.heading || 'Selected Work'}
                  </h2>
                  <span style={{ height: 1, flex: 1, background: t.border, alignSelf: 'center' }} />
                </div>
                <div
                  className="d3-perspective"
                  style={{ perspective: 1200, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 28 }}
                >
                  {projects.slice(0, 4).map((p, i) => <ProjectCard3D key={p.id || i} p={p} i={i} />)}
                </div>
              </section>
            )}

            {/* Skills — floating tiles at alternating depths */}
            {skills.length > 0 && (
              <section style={{ padding: '50px 0 30px' }}>
                <div style={{ marginBottom: 34, display: 'flex', alignItems: 'baseline', gap: 18 }}>
                  <h2 style={{ fontFamily: t.fonts?.heading, fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
                    {skillsBlock.heading || 'Toolkit'}
                  </h2>
                  <span style={{ height: 1, flex: 1, background: t.border, alignSelf: 'center' }} />
                </div>
                <div style={{ perspective: 1100 }}>
                  <div className="d3-skillgrid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 26, transformStyle: 'preserve-3d' }}>
                    {skills.map((cat, i) => (
                      <SkillTile key={i} label={cat.label} items={cat.items} i={i} />
                    ))}
                  </div>
                </div>
              </section>
            )}

            {testimonials.length > 0 && (
              <section style={{ padding: '50px 0 30px' }}>
                <div style={{ marginBottom: 34, display: 'flex', alignItems: 'baseline', gap: 18 }}>
                  <h2 style={{ fontFamily: t.fonts?.heading, fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
                    {testimonialsBlock.heading || 'Testimonials'}
                  </h2>
                  <span style={{ height: 1, flex: 1, background: t.border, alignSelf: 'center' }} />
                </div>
                <div className="d3-perspective" style={{ perspective: 1200, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 28 }}>
                  {testimonials.map((tm, i) => (
                    <motion.blockquote
                      key={i}
                      {...liftIn}
                      whileHover={{ rotateX: 4, rotateY: -4, z: 30 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      style={{
                        ...depthCard, transformStyle: 'preserve-3d',
                        padding: 30, margin: 0,
                      }}
                    >
                      <p style={{ fontSize: 15.5, lineHeight: 1.75, margin: '0 0 18px', transform: 'translateZ(26px)' }}>
                        “{tm.quote || tm.text}”
                      </p>
                      <footer style={{ fontSize: 13, fontWeight: 700, color: accent, transform: 'translateZ(20px)' }}>
                        {tm.author || tm.name}{tm.role ? <span style={{ color: t.muted, fontWeight: 500 }}> · {tm.role}</span> : null}
                      </footer>
                    </motion.blockquote>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ═══════════════ WORK ═══════════════ */}
        {currentPage === 'work' && (
          <div style={{ paddingTop: 40 }}>
            <h1 className="d3-huge" style={{ fontFamily: t.fonts?.heading, fontSize: 'clamp(40px, 5.6vw, 64px)', fontWeight: 700, letterSpacing: '-0.03em', margin: '0 0 12px' }}>
              {projectsBlock.heading || 'Work'}
            </h1>
            {projectsBlock.subheading ? (
              <p style={{ fontSize: 16.5, color: t.muted, margin: '0 0 46px' }}>{projectsBlock.subheading}</p>
            ) : <div style={{ height: 30 }} />}
            {projects.length === 0 ? (
              <div style={{ ...depthCard, padding: 60, textAlign: 'center' }}>
                <div style={{ fontFamily: t.fonts?.heading, fontSize: 40, color: accent, marginBottom: 14, textShadow: `0 10px 30px ${withAlpha(accent, 0.4)}` }}>◇</div>
                <p style={{ margin: 0, fontSize: 15.5, color: t.muted }}>Nothing rendered yet — projects will appear here once added.</p>
              </div>
            ) : (
              <div
                className="d3-perspective"
                style={{ perspective: 1200, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 28 }}
              >
                {projects.map((p, i) => <ProjectCard3D key={p.id || i} p={p} i={i} />)}
              </div>
            )}
          </div>
        )}

        {/* ═══════════════ ABOUT ═══════════════ */}
        {currentPage === 'about' && (
          <div style={{ paddingTop: 40 }}>
            <h1 className="d3-huge" style={{ fontFamily: t.fonts?.heading, fontSize: 'clamp(40px, 5.6vw, 64px)', fontWeight: 700, letterSpacing: '-0.03em', margin: '0 0 44px' }}>
              {aboutBlock.heading || 'About'}
            </h1>
            <motion.div
              {...liftIn}
              style={{
                ...depthCard, transformStyle: 'preserve-3d', padding: '44px 48px',
                background: `linear-gradient(135deg, ${t.card} 0%, ${withAlpha(accent, 0.08)} 100%)`,
              }}
            >
              {aboutBlock.highlight ? (
                <p
                  style={{
                    fontFamily: t.fonts?.heading, fontSize: 'clamp(22px, 3vw, 32px)', fontWeight: 700,
                    lineHeight: 1.35, margin: '0 0 24px', color: accent, transform: 'translateZ(36px)',
                    textShadow: `0 10px 30px ${withAlpha(accent, 0.3)}`,
                  }}
                >
                  “{aboutBlock.highlight}”
                </p>
              ) : null}
              <p style={{ fontSize: 16.5, lineHeight: 1.85, margin: 0, maxWidth: 720, color: t.muted, transform: 'translateZ(22px)' }}>
                {aboutBlock.body || 'Add your story in the editor to introduce yourself.'}
              </p>
            </motion.div>

            {timeline.length > 0 && (
              <section style={{ padding: '54px 0 0' }}>
                <div style={{ marginBottom: 30, display: 'flex', alignItems: 'baseline', gap: 18 }}>
                  <h2 style={{ fontFamily: t.fonts?.heading, fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
                    {timelineBlock.heading || 'Journey'}
                  </h2>
                  <span style={{ height: 1, flex: 1, background: t.border, alignSelf: 'center' }} />
                </div>
                <div className="d3-perspective" style={{ perspective: 1200, display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {timeline.map((item, i) => (
                    <motion.div
                      key={i}
                      {...liftIn}
                      whileHover={{ rotateX: 4, rotateY: -5, z: 30 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      style={{
                        ...depthCard, transformStyle: 'preserve-3d',
                        padding: 28, display: 'flex', gap: 24, alignItems: 'flex-start',
                      }}
                    >
                      <span
                        style={{
                          flexShrink: 0, padding: '9px 18px', borderRadius: 10,
                          background: withAlpha(accent, 0.12), color: accent,
                          fontSize: 12.5, fontWeight: 800, transform: 'translateZ(30px)',
                        }}
                      >
                        {item.year || '—'}
                      </span>
                      <div style={{ transform: 'translateZ(20px)' }}>
                        <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>{item.title}</div>
                        {item.description ? (
                          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.7, color: t.muted }}>{item.description}</p>
                        ) : null}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {research.length > 0 && (
              <section style={{ padding: '54px 0 0' }}>
                <div style={{ marginBottom: 30, display: 'flex', alignItems: 'baseline', gap: 18 }}>
                  <h2 style={{ fontFamily: t.fonts?.heading, fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
                    {researchBlock.heading || 'Research'}
                  </h2>
                  <span style={{ height: 1, flex: 1, background: t.border, alignSelf: 'center' }} />
                </div>
                <div className="d3-perspective" style={{ perspective: 1200, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
                  {research.map((r, i) => (
                    <motion.a
                      key={i}
                      href={r.url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      {...liftIn}
                      whileHover={{ rotateX: 5, rotateY: -6, z: 34 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      style={{ ...depthCard, transformStyle: 'preserve-3d', padding: 28, textDecoration: 'none', color: 'inherit', display: 'block' }}
                    >
                      <div style={{ ...overline, fontSize: 10, marginBottom: 12, transform: 'translateZ(30px)' }}>{r.type || 'Paper'}</div>
                      <div style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.5, marginBottom: 10, transform: 'translateZ(24px)' }}>{r.title}</div>
                      <div style={{ fontSize: 13, color: t.muted, transform: 'translateZ(18px)' }}>{r.venue}</div>
                    </motion.a>
                  ))}
                </div>
              </section>
            )}

            {books.length > 0 && (
              <section style={{ padding: '54px 0 0' }}>
                <div style={{ marginBottom: 30, display: 'flex', alignItems: 'baseline', gap: 18 }}>
                  <h2 style={{ fontFamily: t.fonts?.heading, fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
                    {booksBlock.heading || 'Books'}
                  </h2>
                  <span style={{ height: 1, flex: 1, background: t.border, alignSelf: 'center' }} />
                </div>
                <div className="d3-perspective" style={{ perspective: 1200, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
                  {books.map((b, i) => (
                    <motion.a
                      key={i}
                      href={b.url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      {...liftIn}
                      whileHover={{ rotateX: 5, rotateY: -6, z: 34 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      style={{ ...depthCard, transformStyle: 'preserve-3d', padding: 28, textDecoration: 'none', color: 'inherit', display: 'block' }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8, transform: 'translateZ(34px)' }}>▣ {b.title}</div>
                      {b.subtitle ? (
                        <div style={{ fontSize: 14, color: t.muted, lineHeight: 1.6, marginBottom: 16, transform: 'translateZ(24px)' }}>{b.subtitle}</div>
                      ) : null}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', transform: 'translateZ(28px)' }}>
                        {b.genre ? (
                          <span style={{ padding: '6px 14px', borderRadius: 9, fontSize: 12, fontWeight: 600, background: withAlpha(accent, 0.1), color: accent, border: `1px solid ${withAlpha(accent, 0.25)}` }}>
                            {b.genre}
                          </span>
                        ) : null}
                        {b.pages ? (
                          <span style={{ padding: '6px 14px', borderRadius: 9, fontSize: 12, fontWeight: 600, color: t.muted, border: `1px solid ${t.border}` }}>
                            {b.pages}
                          </span>
                        ) : null}
                      </div>
                    </motion.a>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ═══════════════ CONTACT ═══════════════ */}
        {currentPage === 'contact' && (
          <div style={{ paddingTop: 40 }}>
            <h1 className="d3-huge" style={{ fontFamily: t.fonts?.heading, fontSize: 'clamp(40px, 5.6vw, 64px)', fontWeight: 700, letterSpacing: '-0.03em', margin: '0 0 44px' }}>
              {contactBlock.heading || "Let's connect"}
            </h1>
            <div className="d3-cols" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, alignItems: 'start' }}>
              <motion.div {...liftIn} style={{ ...depthCard, transformStyle: 'preserve-3d', padding: 38 }}>
                {contactBlock.body ? (
                  <p style={{ fontSize: 15.5, lineHeight: 1.75, color: t.muted, margin: '0 0 28px', transform: 'translateZ(22px)' }}>
                    {contactBlock.body}
                  </p>
                ) : null}
                {contactEmail ? (
                  <a href={`mailto:${contactEmail}`} className="d3-btn" style={{ ...glowBtn(true), marginBottom: 8 }}>
                    ✉ {contactEmail}
                  </a>
                ) : null}
                {links.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: contactEmail ? 28 : 0 }}>
                    {links.map((l, i) => (
                      <a
                        key={i}
                        href={l.url || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="d3-btn"
                        style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '15px 22px', borderRadius: 12,
                          background: t.bg, color: t.ink, textDecoration: 'none',
                          fontSize: 14.5, fontWeight: 600,
                          border: `1px solid ${t.border}`,
                          boxShadow: '0 10px 24px rgba(0,0,0,0.35)',
                        }}
                      >
                        <span>{l.label}</span>
                        <span style={{ color: accent }}>↗</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: 14, color: t.muted, margin: 0 }}>Add links in the contact block to appear here.</p>
                )}
              </motion.div>

              <motion.div {...liftIn} style={{ ...depthCard, transformStyle: 'preserve-3d', padding: 38 }}>
                <div style={{ ...overline, marginBottom: 22, transform: 'translateZ(30px)' }}>Send a message</div>
                {formSent ? (
                  <div style={{ textAlign: 'center', padding: '48px 12px' }}>
                    <div style={{ fontFamily: t.fonts?.heading, fontSize: 46, color: accent, marginBottom: 16, textShadow: `0 10px 30px ${withAlpha(accent, 0.4)}` }}>◇</div>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Message received!</div>
                    <p style={{ color: t.muted, fontSize: 14, margin: 0 }}>Thanks for reaching out — I will get back to you soon.</p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <input
                      className="d3-input"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <input
                      className="d3-input"
                      type="email"
                      placeholder="Your email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                    <textarea
                      className="d3-input"
                      rows={5}
                      placeholder="Your message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      style={{ resize: 'vertical' }}
                    />
                    {formError ? (
                      <div style={{ color: accent, fontSize: 13, fontWeight: 700 }}>{formError}</div>
                    ) : null}
                    <button type="submit" className="d3-btn" style={{ ...glowBtn(true), justifyContent: 'center' }}>
                      Send message →
                    </button>
                  </form>
                )}
              </motion.div>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: `1px solid ${t.border}`, padding: '36px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 13, color: t.muted, letterSpacing: '0.06em' }}>
          © 2026 {name}{!isPro && ' · Made with Careerfolio ✦'}
        </div>
      </footer>
    </div>
  );
}
