import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

// ── three.js hero scene: phosphor wireframe globe + orbit ring + particles ──
// Icosahedron wireframe globe, tilted torus orbit ring and a spherical
// particle shell. Colors derive from t.accent (globe/particles) with an
// amber shift (ring). Silent CSS-only fallback when WebGL is unavailable.
function HudHeroScene({ accent }) {
  const hostRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;

    let raf = 0;

    try {
      const accentColor = new THREE.Color(accent || '#00ff8c');
      // amber-shifted companion derived from the accent token
      const amber = accentColor.clone().offsetHSL(0.09, 0.08, 0.16);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
      camera.position.set(0, 0, 6.6);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      host.appendChild(canvas);

      const world = new THREE.Group();
      scene.add(world);

      // Globe: dual-layer icosahedron wireframe + faint solid core
      const globeGroup = new THREE.Group();
      world.add(globeGroup);

      const globeOuter = new THREE.LineSegments(
        new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.7, 2)),
        new THREE.LineBasicMaterial({ color: accentColor, transparent: true, opacity: 0.5 })
      );
      globeGroup.add(globeOuter);

      const globeInner = new THREE.LineSegments(
        new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.15, 1)),
        new THREE.LineBasicMaterial({ color: accentColor.clone().offsetHSL(0, 0, 0.1), transparent: true, opacity: 0.24 })
      );
      globeGroup.add(globeInner);

      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.55, 1),
        new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.1 })
      );
      globeGroup.add(core);

      // Orbit ring: thin torus on a tilted axis
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.5, 0.014, 8, 160),
        new THREE.MeshBasicMaterial({ color: amber, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = Math.PI / 2.25;
      ring.rotation.y = 0.35;
      world.add(ring);

      const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.9, 0.008, 8, 160),
        new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.35 })
      );
      ring2.rotation.x = Math.PI / 1.9;
      ring2.rotation.y = -0.5;
      world.add(ring2);

      // Particle field: spherical shell of drifting telemetry dust
      const PARTICLES = 650;
      const positions = new Float32Array(PARTICLES * 3);
      for (let i = 0; i < PARTICLES; i++) {
        const r = 3.1 + Math.random() * 4.4;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi) * 0.75;
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particles = new THREE.Points(
        particleGeo,
        new THREE.PointsMaterial({ color: amber, size: 0.035, transparent: true, opacity: 0.65, sizeAttenuation: true, depthWrite: false })
      );
      world.add(particles);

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
      const tick = (now) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;

        globeGroup.rotation.y += 0.22 * dt;
        globeInner.rotation.y -= 0.35 * dt;
        globeInner.rotation.x += 0.12 * dt;
        ring.rotation.z += 0.4 * dt;
        ring2.rotation.z -= 0.26 * dt;
        particles.rotation.y -= 0.045 * dt;
        particles.rotation.x = Math.sin(performance.now() * 0.0002) * 0.06;

        curX += (targetX - curX) * 0.045;
        curY += (targetY - curY) * 0.045;
        camera.position.x = curX * 0.55;
        camera.position.y = -curY * 0.4;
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

export default function HudLayout({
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
  const currentPage = page || 'home';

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

  const navItems = [
    { id: 'home', label: 'HOME' },
    { id: 'work', label: 'WORK' },
    { id: 'about', label: 'ABOUT' },
    { id: 'contact', label: 'COMMS' },
  ];

  // Corner brackets: four spans framing a section
  const Corners = () => (
    <>
      <span className="hud-corner hud-tl" />
      <span className="hud-corner hud-tr" />
      <span className="hud-corner hud-bl" />
      <span className="hud-corner hud-br" />
    </>
  );

  const readout = (text) => (
    <div className="hud-readout">{text}</div>
  );

  const EmptyState = ({ label }) => (
    <div className="hud-frame" style={{ padding: '36px 28px', textAlign: 'center', color: t.muted, fontSize: 13.5 }}>
      <Corners />
      <span className="hud-mono" style={{ color: t.muted }}>[ NO DATA ]</span>
      <div style={{ marginTop: 8 }}>{label}</div>
    </div>
  );

  const segPercent = (s, j) => {
    if (typeof s === 'object' && s?.level != null) {
      const n = Number(s.level);
      return Math.max(5, Math.min(100, n <= 5 ? n * 20 : n));
    }
    const label = typeof s === 'string' ? s : s?.name || 'SKILL';
    return 55 + ((label.length * 17 + j * 31) % 45);
  };

  return (
    <div className="hud-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .hud-root {
          position: relative;
          background: ${t.bg};
          padding-bottom: 90px;
        }
        .hud-root::before {
          content: '';
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background-image:
            linear-gradient(color-mix(in srgb, ${t.accent} 6%, transparent) 1px, transparent 1px),
            linear-gradient(90deg, color-mix(in srgb, ${t.accent} 6%, transparent) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: radial-gradient(ellipse at 50% 30%, black 30%, transparent 78%);
          -webkit-mask-image: radial-gradient(ellipse at 50% 30%, black 30%, transparent 78%);
        }
        .hud-root::after {
          content: '';
          position: fixed; top: -30vh; left: 50%; z-index: 0; pointer-events: none;
          width: 160vmax; height: 160vmax;
          transform: translateX(-50%);
          background: conic-gradient(from 0deg, transparent 0deg, color-mix(in srgb, ${t.accent} 5%, transparent) 12deg, transparent 26deg);
          border-radius: 50%;
          animation: hud-sweep 14s linear infinite;
        }
        @keyframes hud-sweep {
          from { transform: translateX(-50%) rotate(0deg); }
          to { transform: translateX(-50%) rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hud-root::after { animation: none; }
        }
        .hud-shell { position: relative; z-index: 1; max-width: 1040px; margin: 0 auto; padding: 0 22px; }
        .hud-nav {
          position: sticky; top: 0; z-index: 40;
          display: flex; align-items: center; gap: 2px;
          margin: 0 -22px; padding: 12px 22px;
          background: color-mix(in srgb, ${t.bg} 88%, transparent);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border-bottom: 1px solid color-mix(in srgb, ${t.accent} 35%, transparent);
        }
        .hud-brand {
          font-family: ${t.fonts?.mono}; font-weight: 700; font-size: 12.5px;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: ${t.accent}; margin-right: auto;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 220px;
          cursor: pointer;
        }
        .hud-brand::after { content: '▮'; margin-left: 4px; animation: hud-blink 1.1s steps(1) infinite; }
        @keyframes hud-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
        .hud-navbtn {
          border: none; cursor: pointer;
          font-family: ${t.fonts?.mono}; font-size: 11.5px; font-weight: 600;
          letter-spacing: 0.16em;
          padding: 9px 13px;
          background: transparent; color: ${t.muted};
          transition: all 0.18s ease; white-space: nowrap;
        }
        .hud-navbtn:hover { color: ${t.ink}; }
        .hud-navbtn.hud-active {
          color: ${t.bg};
          background: ${t.accent};
          box-shadow: 0 0 16px color-mix(in srgb, ${t.accent} 55%, transparent);
        }
        .hud-scan {
          cursor: pointer; font-family: ${t.fonts?.mono};
          font-size: 11px; font-weight: 700; letter-spacing: 0.12em;
          padding: 9px 14px; margin-left: 10px; white-space: nowrap;
          color: #ffb000; background: rgba(255,176,0,0.08);
          border: 1px solid rgba(255,176,0,0.55);
          transition: all 0.18s ease;
        }
        .hud-scan:hover { background: rgba(255,176,0,0.18); }
        .hud-readout {
          font-family: ${t.fonts?.mono};
          font-size: 11px; font-weight: 700; letter-spacing: 0.22em;
          text-transform: uppercase; color: #ffb000;
          margin-bottom: 16px;
        }
        .hud-readout::before { content: '▸ '; color: ${t.accent}; }
        .hud-mono { font-family: ${t.fonts?.mono}; }
        .hud-frame {
          position: relative;
          background: color-mix(in srgb, ${t.card} 82%, transparent);
          border: 1px solid color-mix(in srgb, ${t.accent} 22%, transparent);
          padding: 32px 32px;
        }
        .hud-corner {
          position: absolute; width: 18px; height: 18px; pointer-events: none;
        }
        .hud-tl { top: -1px; left: -1px; border-top: 2px solid ${t.accent}; border-left: 2px solid ${t.accent}; }
        .hud-tr { top: -1px; right: -1px; border-top: 2px solid ${t.accent}; border-right: 2px solid ${t.accent}; }
        .hud-bl { bottom: -1px; left: -1px; border-bottom: 2px solid ${t.accent}; border-left: 2px solid ${t.accent}; }
        .hud-br { bottom: -1px; right: -1px; border-bottom: 2px solid ${t.accent}; border-right: 2px solid ${t.accent}; }
        .hud-hero { margin-top: 56px; padding: 48px 44px; }
        .hud-h1 {
          font-family: ${t.fonts?.heading};
          font-size: clamp(32px, 5.4vw, 54px);
          font-weight: 750; letter-spacing: 0.01em;
          text-transform: uppercase; line-height: 1.05;
          margin: 18px 0 10px;
          text-shadow: 0 0 30px color-mix(in srgb, ${t.accent} 40%, transparent);
        }
        .hud-role {
          font-family: ${t.fonts?.mono}; font-size: 13.5px; font-weight: 600;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: #ffb000; margin-bottom: 16px;
        }
        .hud-tag { color: ${t.muted}; font-size: 15px; line-height: 1.75; max-width: 580px; }
        .hud-cta {
          border: none; cursor: pointer;
          font-family: ${t.fonts?.mono}; font-weight: 700; font-size: 12.5px;
          letter-spacing: 0.14em; text-transform: uppercase;
          padding: 14px 26px;
          background: ${t.accent}; color: ${t.bg};
          box-shadow: 0 0 20px color-mix(in srgb, ${t.accent} 50%, transparent);
          transition: filter 0.18s ease;
        }
        .hud-cta:hover { filter: brightness(1.15); }
        .hud-cta2 {
          cursor: pointer;
          font-family: ${t.fonts?.mono}; font-weight: 700; font-size: 12.5px;
          letter-spacing: 0.14em; text-transform: uppercase;
          padding: 14px 26px;
          background: transparent; color: #ffb000;
          border: 1px solid rgba(255,176,0,0.6);
          transition: background 0.18s ease;
        }
        .hud-cta2:hover { background: rgba(255,176,0,0.12); }
        .hud-h2 {
          font-family: ${t.fonts?.heading};
          font-size: clamp(23px, 3.6vw, 34px);
          font-weight: 750; text-transform: uppercase; letter-spacing: 0.01em;
          margin: 0 0 6px;
        }
        .hud-sub { font-family: ${t.fonts?.mono}; color: ${t.muted}; font-size: 13px; margin-bottom: 30px; letter-spacing: 0.04em; }
        .hud-title { font-family: ${t.fonts?.heading}; font-size: 18px; font-weight: 700; text-transform: uppercase; margin: 0 0 6px; }
        .hud-desc { color: ${t.muted}; font-size: 14.5px; line-height: 1.7; }
        .hud-badge {
          display: inline-block; font-family: ${t.fonts?.mono};
          font-size: 10.5px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
          padding: 4px 10px; color: #ffb000;
          border: 1px solid rgba(255,176,0,0.5); background: rgba(255,176,0,0.07);
        }
        .hud-token {
          font-family: ${t.fonts?.mono}; font-size: 11.5px; font-weight: 600;
          padding: 4px 9px; letter-spacing: 0.06em;
          color: ${t.ink};
          background: color-mix(in srgb, ${t.accent} 12%, transparent);
          border: 1px solid color-mix(in srgb, ${t.accent} 35%, transparent);
        }
        .hud-link {
          font-family: ${t.fonts?.mono}; font-weight: 700; font-size: 12.5px;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: #ffb000; text-decoration: none;
        }
        .hud-link::after { content: ' ↗'; color: ${t.accent}; }
        .hud-statval {
          font-family: ${t.fonts?.heading}; font-size: 30px; font-weight: 800;
          color: ${t.accent};
          text-shadow: 0 0 14px color-mix(in srgb, ${t.accent} 60%, transparent);
        }
        .hud-statlabel {
          font-family: ${t.fonts?.mono}; font-size: 10px; letter-spacing: 0.2em;
          text-transform: uppercase; color: ${t.muted}; margin-top: 6px;
        }
        .hud-segbar { display: flex; gap: 3px; }
        .hud-seg { flex: 1; height: 12px; background: rgba(255,255,255,0.05); border: 1px solid color-mix(in srgb, ${t.accent} 20%, transparent); }
        .hud-seg.hud-on { background: ${t.accent}; box-shadow: 0 0 8px color-mix(in srgb, ${t.accent} 70%, transparent); }
        .hud-input {
          width: 100%; font-family: ${t.fonts?.mono}; font-size: 13.5px;
          padding: 14px 16px; margin-bottom: 12px;
          background: rgba(0,0,0,0.3); color: ${t.ink};
          border: 1px solid color-mix(in srgb, ${t.accent} 35%, transparent);
          box-sizing: border-box; outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .hud-input:focus { border-color: ${t.accent}; box-shadow: 0 0 12px color-mix(in srgb, ${t.accent} 35%, transparent); }
        .hud-input::placeholder { color: ${t.muted}; opacity: 0.7; }
        .hud-footer {
          margin-top: 80px; padding: 24px 0 8px; text-align: center;
          font-family: ${t.fonts?.mono}; font-size: 11.5px; letter-spacing: 0.12em;
          text-transform: uppercase; color: ${t.muted};
          border-top: 1px solid color-mix(in srgb, ${t.accent} 22%, transparent);
        }
        @media (max-width: 768px) {
          .hud-hero { padding: 34px 22px; }
          .hud-frame { padding: 26px 20px; }
          .hud-nav { flex-wrap: wrap; gap: 4px; }
        }
      `}</style>

      <div className="hud-shell">
        <nav className="hud-nav">
          <div className="hud-brand" onClick={() => onChangePage?.('home')}>{name}</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`hud-navbtn${currentPage === item.id ? ' hud-active' : ''}`}
              onClick={() => onChangePage?.(item.id)}
            >
              {item.label}
            </button>
          ))}
          {onOpenRecruiterHUD && (
            <button className="hud-scan" onClick={onOpenRecruiterHUD}>QUICK SCAN</button>
          )}
        </nav>

        {/* ============ HOME ============ */}
        {currentPage === 'home' && (
          <div>
            {/* Hero — phosphor wireframe globe + orbit rings + particle telemetry */}
            <section style={{ position: 'relative', marginTop: 56 }}>
              {/* static CSS halo — also the WebGL fallback backdrop */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute', inset: '-40px -40px 0', zIndex: 0, pointerEvents: 'none',
                  background: `radial-gradient(560px 400px at 55% 40%, color-mix(in srgb, ${t.accent} 10%, transparent), transparent 70%)`,
                }}
              />
              <HudHeroScene accent={t.accent} />
              <motion.section
                className="hud-frame hud-hero"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                style={{ position: 'relative', zIndex: 1, marginTop: 0, background: `color-mix(in srgb, ${t.card} 62%, transparent)` }}
              >
                <Corners />
                {readout('NODE://IDENTITY')}
                {hero.avatar && (
                  <img src={hero.avatar} alt={name} style={{ width: 82, height: 82, objectFit: 'cover', border: `1px solid ${t.accent}`, boxShadow: '0 0 16px rgba(0,255,140,0.25)', marginBottom: 16 }} />
                )}
                <h1 className="hud-h1">{name}</h1>
                <div className="hud-role">{role}</div>
                {hero.tagline && <p className="hud-tag">{hero.tagline}</p>}
                {hero.location && (
                  <div className="hud-mono" style={{ fontSize: 12, color: t.muted, marginTop: 12, letterSpacing: '0.1em' }}>GEO:{hero.location}</div>
                )}
                <div style={{ display: 'flex', gap: 16, marginTop: 28, flexWrap: 'wrap' }}>
                  <button className="hud-cta" onClick={() => onChangePage?.('work')}>{hero.ctaLabel || 'View my work'}</button>
                  <button className="hud-cta2" onClick={() => onChangePage?.('contact')}>{hero.secondaryLabel || "Let's talk"}</button>
                </div>
              </motion.section>
            </section>

            {stats.length > 0 && (
              <section style={{ marginTop: 26 }}>
                {readout('CARGO://INSTRUMENT CLUSTER')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
                  {stats.map((s, i) => (
                    <motion.div key={i} className="hud-frame" whileHover={{ scale: 1.02 }} style={{ padding: '22px 16px', textAlign: 'center' }}>
                      <Corners />
                      <div className="hud-statval">{s.value}</div>
                      <div className="hud-statlabel">{s.label}</div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            <section style={{ marginTop: 60 }}>
              {readout('CARGO://PROJECTS')}
              {projects.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {projects.slice(0, 3).map((p, i) => (
                    <motion.div key={i} className="hud-frame" whileHover={{ scale: 1.006 }} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                      <Corners />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
                        <h3 className="hud-title" style={{ margin: 0 }}>{p.title || 'Untitled project'}</h3>
                        {p.status && <span className="hud-badge">{p.status}</span>}
                      </div>
                      <p className="hud-desc">{p.description}</p>
                      {Array.isArray(p.tech) && p.tech.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 14 }}>
                          {p.tech.map((tech, j) => <span key={j} className="hud-token">[{tech}]</span>)}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <EmptyState label="No cargo registered on this vessel." />
              )}
            </section>

            {skills.length > 0 && (
              <section style={{ marginTop: 60 }}>
                {readout('TELEMETRY://SKILL LEVELS')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                  {skills.map((cat, i) => (
                    <div key={i} className="hud-frame">
                      <Corners />
                      <div className="hud-mono" style={{ fontWeight: 700, fontSize: 13, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16, color: t.ink }}>{cat.label}</div>
                      {(cat.items || []).map((s, j) => {
                        const label = typeof s === 'string' ? s : s?.name || 'SKILL';
                        const pct = segPercent(s, j);
                        const segs = 12;
                        const on = Math.round((pct / 100) * segs);
                        return (
                          <div key={j} style={{ marginBottom: 13 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                              <span className="hud-mono" style={{ fontSize: 12, color: t.ink }}>{label}</span>
                              <span className="hud-mono" style={{ fontSize: 12, color: '#ffb000' }}>{pct}%</span>
                            </div>
                            <div className="hud-segbar">
                              {Array.from({ length: segs }, (_, k) => (
                                <span key={k} className={`hud-seg${k < on ? ' hud-on' : ''}`} />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ============ WORK ============ */}
        {currentPage === 'work' && (
          <div style={{ marginTop: 52 }}>
            {readout('CARGO://FULL MANIFEST')}
            <h2 className="hud-h2">{projectsBlock.heading || 'Work'}</h2>
            <p className="hud-sub">{projectsBlock.subheading || '> SCANNING ALL REGISTERED SYSTEMS...'}</p>
            {projects.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {projects.map((p, i) => (
                  <motion.div key={i} className="hud-frame" whileHover={{ scale: 1.006 }} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                    <Corners />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
                      <h3 className="hud-title" style={{ margin: 0 }}>{p.title || 'Untitled project'}</h3>
                      {p.status && <span className="hud-badge">{p.status}</span>}
                    </div>
                    <p className="hud-desc">{p.description}</p>
                    {Array.isArray(p.highlights) && p.highlights.length > 0 && (
                      <ul style={{ color: t.muted, fontSize: 14, lineHeight: 1.75, paddingLeft: 20, margin: '14px 0' }}>
                        {p.highlights.map((h, j) => <li key={j}>{h}</li>)}
                      </ul>
                    )}
                    {Array.isArray(p.tech) && p.tech.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, margin: '16px 0' }}>
                        {p.tech.map((tech, j) => <span key={j} className="hud-token">[{tech}]</span>)}
                      </div>
                    )}
                    {(p.github || p.demo) && (
                      <div style={{ display: 'flex', gap: 24, marginTop: 14 }}>
                        {p.github && <a className="hud-link" href={p.github} target="_blank" rel="noreferrer">GitHub</a>}
                        {p.demo && <a className="hud-link" href={p.demo} target="_blank" rel="noreferrer">Live Demo</a>}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <EmptyState label="No cargo registered on this vessel." />
            )}
          </div>
        )}

        {/* ============ ABOUT ============ */}
        {currentPage === 'about' && (
          <div style={{ marginTop: 52 }}>
            {readout('NODE://DOSSIER')}
            <motion.div className="hud-frame" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <Corners />
              <h2 className="hud-h2">{aboutBlock.heading || 'About me'}</h2>
              <p className="hud-desc" style={{ fontSize: 15, lineHeight: 1.8 }}>
                {aboutBlock.body || 'A short story about the person behind the work.'}
              </p>
              {aboutBlock.highlight && (
                <div style={{
                  marginTop: 20, padding: '14px 18px',
                  borderLeft: `3px solid #ffb000`,
                  background: 'rgba(255,176,0,0.06)',
                  color: t.ink, fontSize: 14.5, lineHeight: 1.65,
                  fontFamily: t.fonts?.mono,
                }}>
                  {aboutBlock.highlight}
                </div>
              )}
            </motion.div>

            {timeline.length > 0 && (
              <section style={{ marginTop: 48 }}>
                {readout('CHRONO://FLIGHT LOG')}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {timeline.map((item, i) => (
                    <motion.div key={i} className="hud-frame" whileHover={{ scale: 1.004 }} style={{ padding: '22px 26px' }}>
                      <Corners />
                      <div style={{ display: 'flex', gap: 20, alignItems: 'baseline' }}>
                        <div className="hud-mono" style={{ fontSize: 13, fontWeight: 700, color: '#ffb000', minWidth: 62 }}>{item.year}</div>
                        <div>
                          <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 15.5, textTransform: 'uppercase' }}>{item.title}</div>
                          <div style={{ color: t.muted, fontSize: 14, lineHeight: 1.65, marginTop: 4 }}>{item.description}</div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {books.length > 0 && (
              <section style={{ marginTop: 50 }}>
                {readout('ARCHIVE://LIBRARY')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
                  {books.map((b, i) => (
                    <motion.div key={i} className="hud-frame" whileHover={{ scale: 1.02 }} style={{ padding: '24px 22px' }}>
                      <Corners />
                      <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 15.5 }}>{b.title}</div>
                      {b.subtitle && <div style={{ color: t.muted, fontSize: 13, marginTop: 4 }}>{b.subtitle}</div>}
                      <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {b.genre && <span className="hud-badge">{b.genre}</span>}
                        {b.pages && <span className="hud-token">[{b.pages}p]</span>}
                      </div>
                      {b.url && <a className="hud-link" href={b.url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 14 }}>Open</a>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {research.length > 0 && (
              <section style={{ marginTop: 50 }}>
                {readout('ARCHIVE://PAPERS')}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {research.map((r, i) => (
                    <motion.div key={i} className="hud-frame" whileHover={{ scale: 1.004 }}
                      style={{ padding: '20px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                      <Corners />
                      <div>
                        <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 15 }}>{r.title}</div>
                        <div className="hud-mono" style={{ fontSize: 12, color: t.muted, marginTop: 4 }}>{r.venue}{r.type ? ` · ${r.type}` : ''}</div>
                      </div>
                      {r.url && <a className="hud-link" href={r.url} target="_blank" rel="noreferrer">Paper</a>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {testimonials.length > 0 && (
              <section style={{ marginTop: 50 }}>
                {readout('INBOUND://TRANSMISSIONS')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                  {testimonials.map((q, i) => (
                    <motion.div key={i} className="hud-frame" whileHover={{ scale: 1.01 }}>
                      <Corners />
                      <p style={{ color: t.ink, fontSize: 14, lineHeight: 1.7, margin: '0 0 14px' }}>“{q.quote || q.text}”</p>
                      <div className="hud-mono" style={{ fontSize: 12.5, fontWeight: 700, color: t.accent }}>{q.author || q.name}</div>
                      {q.role && <div className="hud-mono" style={{ fontSize: 11.5, color: t.muted }}>{q.role}</div>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ============ CONTACT ============ */}
        {currentPage === 'contact' && (
          <div style={{ marginTop: 52 }}>
            {readout('COMMS://OPEN CHANNEL')}
            <h2 className="hud-h2">{contactBlock.heading || "Let's connect"}</h2>
            <p className="hud-sub">{contactBlock.body || '> AWAITING INBOUND SIGNAL_'}</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, alignItems: 'start' }}>
              <motion.div className="hud-frame">
                <Corners />
                <div className="hud-mono" style={{ fontWeight: 700, fontSize: 12.5, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 18, color: '#ffb000' }}>FREQUENCIES</div>
                {hero.email && (
                  <a className="hud-link" href={`mailto:${hero.email}`} style={{ display: 'block', marginBottom: 14 }}>{hero.email}</a>
                )}
                {contactBlock.email && contactBlock.email !== hero.email && (
                  <a className="hud-link" href={`mailto:${contactBlock.email}`} style={{ display: 'block', marginBottom: 14 }}>{contactBlock.email}</a>
                )}
                {links.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {links.map((l, i) => (
                      <a key={i} className="hud-link" href={l.url} target="_blank" rel="noreferrer">{l.label || 'Link'}</a>
                    ))}
                  </div>
                ) : (
                  !hero.email && !contactBlock.email && <EmptyState label="No frequencies broadcast." />
                )}
              </motion.div>

              <motion.div className="hud-frame">
                <Corners />
                {formSent ? (
                  <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                    <div style={{ fontSize: 34 }}>📡</div>
                    <div style={{ fontFamily: t.fonts?.heading, fontWeight: 800, fontSize: 18, marginTop: 12, textTransform: 'uppercase' }}>Signal Received</div>
                    <p className="hud-mono" style={{ color: t.muted, fontSize: 12.5, marginTop: 8, letterSpacing: '0.08em' }}>TRANSMISSION LOGGED. STANDING BY_</p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit}>
                    <div className="hud-mono" style={{ fontWeight: 700, fontSize: 12.5, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 18, color: t.accent }}>TRANSMIT MESSAGE</div>
                    <input className="hud-input" placeholder="CALLSIGN (NAME)" value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                    <input className="hud-input" type="email" placeholder="RETURN FREQUENCY (EMAIL)" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                    <textarea className="hud-input" rows={4} placeholder="PAYLOAD (MESSAGE)" value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })} style={{ resize: 'vertical' }} />
                    {formError && <div className="hud-mono" style={{ color: '#ffb000', fontSize: 12, marginBottom: 10 }}>WARN: {formError}</div>}
                    <button type="submit" className="hud-cta" style={{ width: '100%' }}>Transmit</button>
                  </form>
                )}
              </motion.div>
            </div>
          </div>
        )}

        <footer className="hud-footer">
          © 2026 {hero.name || 'Portfolio'}{!isPro && ' · Made with Careerfolio ✦'}
        </footer>
      </div>
    </div>
  );
}
