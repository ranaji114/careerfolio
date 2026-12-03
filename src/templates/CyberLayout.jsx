import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

// ── three.js hero scene: synthwave grid floor + neon wireframe torus knot ───
// Magenta (t.accent) knot wrapped in a counter-rotating cyan one, hovering
// over an endlessly scrolling GridHelper floor fading into fog. The canvas
// wrapper carries a CSS-only glitch jitter (scene itself stays clean, and the
// jitter is disabled under prefers-reduced-motion). Silent CSS-only fallback
// when WebGL is unavailable. Full cleanup on unmount.
function CyberHeroScene({ accent, glitchClass }) {
  const hostRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;

    let raf = 0;

    try {
      const accentColor = new THREE.Color(accent || '#ff2ec4');
      const cyan = new THREE.Color('#00e5ff');
      // Fog color: near-black in the cyber family so the grid melts into the page
      const bg = new THREE.Color(0x06020f);

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(bg, 7, 26);

      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
      camera.position.set(0, 1.5, 7.6);
      camera.lookAt(0, 0.7, 0);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      host.appendChild(canvas);

      // Neon grid floor scrolling toward the viewer, fading into the fog
      const grid = new THREE.GridHelper(
        80, 80,
        accentColor.clone().multiplyScalar(0.9),
        cyan.clone().multiplyScalar(0.5)
      );
      grid.material.transparent = true;
      grid.material.opacity = 0.32;
      grid.position.y = -1.5;
      scene.add(grid);

      // Floating double torus knot — magenta shell, cyan core
      const knotGroup = new THREE.Group();
      knotGroup.position.set(0, 1.05, 0);
      scene.add(knotGroup);

      const knotGeo = new THREE.TorusKnotGeometry(1.05, 0.3, 150, 24);
      const magentaKnot = new THREE.LineSegments(
        new THREE.WireframeGeometry(knotGeo),
        new THREE.LineBasicMaterial({ color: accentColor, transparent: true, opacity: 0.9 })
      );
      knotGroup.add(magentaKnot);

      const cyanKnot = new THREE.LineSegments(
        new THREE.WireframeGeometry(knotGeo),
        new THREE.LineBasicMaterial({ color: cyan, transparent: true, opacity: 0.55 })
      );
      cyanKnot.scale.setScalar(0.6);
      knotGroup.add(cyanKnot);
      knotGeo.dispose(); // wireframe copies keep their own buffers

      // Drifting neon sparks with per-vertex magenta/cyan mix
      const SPARKS = 260;
      const positions = new Float32Array(SPARKS * 3);
      const colors = new Float32Array(SPARKS * 3);
      for (let i = 0; i < SPARKS; i++) {
        positions[i * 3] = -9 + Math.random() * 18;
        positions[i * 3 + 1] = -0.5 + Math.random() * 5;
        positions[i * 3 + 2] = -7 + Math.random() * 11;
        const c = i % 2 === 0 ? accentColor : cyan;
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      const sparkGeo = new THREE.BufferGeometry();
      sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      sparkGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const sparks = new THREE.Points(
        sparkGeo,
        new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.8, sizeAttenuation: true, depthWrite: false })
      );
      scene.add(sparks);

      // Subtle pointer parallax on the hero container
      let targetX = 0, curX = 0, curY = 0;
      const parallaxHost = host.parentElement || host;
      const onPointerMove = (e) => {
        const rect = parallaxHost.getBoundingClientRect();
        targetX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        curY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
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
      const cell = 80 / 80; // one grid cell — wrap the scroll every cell
      let last = performance.now();
      let elapsed = 0;
      const tick = (now) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        elapsed += dt;

        grid.position.z = (elapsed * 1.5) % cell;

        magentaKnot.rotation.x += 0.28 * dt;
        magentaKnot.rotation.y += 0.42 * dt;
        cyanKnot.rotation.x -= 0.36 * dt;
        cyanKnot.rotation.y -= 0.5 * dt;
        knotGroup.position.y = 1.05 + Math.sin(elapsed * 0.9) * 0.14;

        const pos = sparks.geometry.attributes.position;
        for (let i = 0; i < SPARKS; i++) {
          let y = pos.getY(i) + dt * 0.28;
          if (y > 4.6) y = -0.5;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
        sparks.rotation.y = Math.sin(elapsed * 0.15) * 0.04;

        curX += (targetX - curX) * 0.045;
        camera.position.x = curX * 0.9;
        camera.position.y = 1.5 - curY * 0.3;
        camera.lookAt(0, 0.7, 0);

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
  }, [failed, accent, glitchClass]);

  if (failed) return null;
  return (
    <div
      className={glitchClass || undefined}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}
    >
      <div ref={hostRef} style={{ position: 'absolute', inset: 0 }} />
    </div>
  );
}

export default function CyberLayout({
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
    { id: 'contact', label: 'CONTACT' },
  ];

  const sysLabel = (text) => (
    <div className="cy-syslabel">// {text}</div>
  );

  const EmptyState = ({ label }) => (
    <div className="cy-card" style={{ padding: '34px 28px', textAlign: 'center', color: t.muted, fontSize: 14 }}>
      <span style={{ color: t.accent, fontFamily: t.fonts?.mono }}>[ ]</span>&nbsp; {label}
    </div>
  );

  return (
    <div className="cy-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .cy-root {
          position: relative;
          background: ${t.bg};
          padding-bottom: 90px;
        }
        .cy-root::before {
          content: '';
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background: repeating-linear-gradient(0deg, transparent 0px, transparent 3px, rgba(255,46,196,0.03) 3px, rgba(255,46,196,0.03) 4px);
        }
        .cy-root::after {
          content: '';
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background: radial-gradient(ellipse at 50% -10%, color-mix(in srgb, ${t.accent} 8%, transparent), transparent 55%);
        }
        .cy-glitchcanvas {
          animation: cy-canvas-glitch 4.2s infinite steps(1);
        }
        @keyframes cy-canvas-glitch {
          0%, 90%, 100% { transform: translate(0, 0); opacity: 1; }
          91% { transform: translate(-2px, 1px); opacity: 0.92; }
          92% { transform: translate(2px, -1px); }
          94% { transform: translate(-1px, 0); opacity: 1; }
          96% { transform: translate(1px, 1px); }
          97% { transform: translate(0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .cy-glitchcanvas { animation: none; }
        }
        .cy-shell { position: relative; z-index: 1; max-width: 1040px; margin: 0 auto; padding: 0 22px; }
        .cy-nav {
          position: sticky; top: 0; z-index: 40;
          display: flex; align-items: center; gap: 2px;
          margin: 0 -22px; padding: 14px 22px;
          background: color-mix(in srgb, ${t.bg} 82%, transparent);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border-bottom: 1px solid color-mix(in srgb, ${t.accent} 40%, transparent);
        }
        .cy-brand {
          font-family: ${t.fonts?.mono}; font-weight: 700; font-size: 13px;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: ${t.accent}; margin-right: auto;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          max-width: 200px; cursor: pointer;
        }
        .cy-brand::before { content: '▍'; margin-right: 6px; }
        .cy-navbtn {
          border: none; cursor: pointer;
          font-family: ${t.fonts?.mono}; font-size: 12px; font-weight: 600;
          letter-spacing: 0.12em;
          padding: 9px 14px;
          background: transparent; color: ${t.muted};
          transition: all 0.18s ease; white-space: nowrap;
        }
        .cy-navbtn:hover { color: ${t.ink}; text-shadow: 0 0 10px ${t.accent}; }
        .cy-navbtn.cy-active {
          color: ${t.ink};
          background: color-mix(in srgb, ${t.accent} 16%, transparent);
          box-shadow: inset 0 -2px 0 ${t.accent};
        }
        .cy-scan {
          cursor: pointer; font-family: ${t.fonts?.mono};
          font-size: 11px; font-weight: 700; letter-spacing: 0.1em;
          padding: 9px 14px; margin-left: 10px; white-space: nowrap;
          color: #00e5ff; background: rgba(0,229,255,0.08);
          border: 1px solid rgba(0,229,255,0.5);
          box-shadow: 0 0 12px rgba(0,229,255,0.25);
          transition: all 0.18s ease;
        }
        .cy-scan:hover { background: rgba(0,229,255,0.18); }
        .cy-syslabel {
          font-family: ${t.fonts?.mono};
          font-size: 11px; font-weight: 600; letter-spacing: 0.22em;
          text-transform: uppercase; color: ${t.accent};
          opacity: 0.9; margin-bottom: 14px;
        }
        .cy-syslabel::before { content: '▮'; margin-right: 8px; opacity: 0.6; }
        .cy-card {
          position: relative;
          background: color-mix(in srgb, ${t.card} 55%, transparent);
          border: 1px solid color-mix(in srgb, ${t.accent} 45%, transparent);
          box-shadow: 0 0 18px rgba(255,46,196,0.35), inset 0 0 24px rgba(255,46,196,0.05);
          clip-path: polygon(0 0, calc(100% - 26px) 0, 100% 26px, 100% 100%, 26px 100%, 0 calc(100% - 26px));
          padding: 30px 30px;
        }
        .cy-card.cy-cyan {
          border-color: rgba(0,229,255,0.45);
          box-shadow: 0 0 18px rgba(0,229,255,0.28), inset 0 0 24px rgba(0,229,255,0.05);
        }
        .cy-hero { margin-top: 66px; padding: 52px 44px; }
        .cy-glitch {
          position: relative;
          font-family: ${t.fonts?.heading};
          font-size: clamp(34px, 6vw, 64px);
          font-weight: 800; letter-spacing: -0.01em;
          line-height: 1.02; text-transform: uppercase;
          margin: 0 0 14px;
          animation: cy-glitch 3.2s infinite steps(1);
        }
        @keyframes cy-glitch {
          0%, 86%, 100% { clip-path: none; text-shadow: 0 0 24px color-mix(in srgb, ${t.accent} 55%, transparent); transform: none; }
          87% { clip-path: inset(12% 0 58% 0); text-shadow: 2px 0 #0ff, -2px 0 #f0f; transform: translate(-2px, 1px); }
          89% { clip-path: inset(62% 0 8% 0); text-shadow: -2px 0 #0ff, 2px 0 #f0f; transform: translate(2px, -1px); }
          91% { clip-path: inset(38% 0 38% 0); text-shadow: 2px 0 #0ff, -2px 0 #f0f; transform: translate(-1px, 0); }
          93% { clip-path: none; text-shadow: 0 0 24px color-mix(in srgb, ${t.accent} 55%, transparent); transform: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cy-glitch { animation: none; }
        }
        .cy-role {
          font-family: ${t.fonts?.mono}; font-size: 14px; font-weight: 600;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: #00e5ff; margin-bottom: 16px;
        }
        .cy-role::before { content: '> '; color: ${t.accent}; }
        .cy-tag { color: ${t.muted}; font-size: 15px; line-height: 1.7; max-width: 580px; }
        .cy-cta {
          border: none; cursor: pointer;
          font-family: ${t.fonts?.mono}; font-weight: 700; font-size: 13px;
          letter-spacing: 0.1em; text-transform: uppercase;
          padding: 14px 28px;
          background: ${t.accent}; color: ${t.bg};
          clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));
          box-shadow: 0 0 22px rgba(255,46,196,0.5);
          transition: filter 0.18s ease;
        }
        .cy-cta:hover { filter: brightness(1.2); }
        .cy-cta2 {
          cursor: pointer;
          font-family: ${t.fonts?.mono}; font-weight: 700; font-size: 13px;
          letter-spacing: 0.1em; text-transform: uppercase;
          padding: 14px 28px;
          background: transparent; color: #00e5ff;
          border: 1px solid rgba(0,229,255,0.55);
          box-shadow: 0 0 14px rgba(0,229,255,0.25);
          clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));
          transition: background 0.18s ease;
        }
        .cy-cta2:hover { background: rgba(0,229,255,0.12); }
        .cy-h2 {
          font-family: ${t.fonts?.heading};
          font-size: clamp(24px, 3.8vw, 38px);
          font-weight: 800; text-transform: uppercase; letter-spacing: 0.01em;
          margin: 0 0 6px;
          text-shadow: 0 0 20px color-mix(in srgb, ${t.accent} 45%, transparent);
        }
        .cy-sub { color: ${t.muted}; font-size: 14.5px; margin-bottom: 32px; font-family: ${t.fonts?.mono}; }
        .cy-projtitle { font-family: ${t.fonts?.heading}; font-size: 20px; font-weight: 750; text-transform: uppercase; margin: 0 0 8px; }
        .cy-projdesc { color: ${t.muted}; font-size: 14.5px; line-height: 1.7; }
        .cy-badge {
          display: inline-block; font-family: ${t.fonts?.mono};
          font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
          padding: 4px 12px;
          color: #00e5ff; border: 1px solid rgba(0,229,255,0.5);
          background: rgba(0,229,255,0.07);
        }
        .cy-token {
          font-family: ${t.fonts?.mono}; font-size: 12px; font-weight: 600;
          padding: 4px 9px; letter-spacing: 0.04em;
          color: ${t.accent};
          background: color-mix(in srgb, ${t.accent} 10%, transparent);
          border: 1px solid color-mix(in srgb, ${t.accent} 40%, transparent);
        }
        .cy-token::before { content: '['; opacity: 0.7; }
        .cy-token::after { content: ']'; opacity: 0.7; }
        .cy-link {
          font-family: ${t.fonts?.mono}; font-weight: 700; font-size: 13px;
          letter-spacing: 0.06em; text-transform: uppercase;
          color: #00e5ff; text-decoration: none;
        }
        .cy-link::before { content: '→ '; color: ${t.accent}; }
        .cy-statval {
          font-family: ${t.fonts?.heading}; font-size: 32px; font-weight: 800;
          color: ${t.accent}; text-shadow: 0 0 18px color-mix(in srgb, ${t.accent} 55%, transparent);
        }
        .cy-statlabel {
          font-family: ${t.fonts?.mono}; font-size: 10.5px; letter-spacing: 0.18em;
          text-transform: uppercase; color: ${t.muted}; margin-top: 6px;
        }
        .cy-bar { height: 10px; background: rgba(255,255,255,0.06); border: 1px solid color-mix(in srgb, ${t.accent} 35%, transparent); position: relative; overflow: hidden; }
        .cy-barfill {
          height: 100%;
          background: linear-gradient(90deg, color-mix(in srgb, ${t.accent} 55%, transparent), ${t.accent});
          box-shadow: 0 0 14px color-mix(in srgb, ${t.accent} 70%, transparent);
        }
        .cy-input {
          width: 100%; font-family: ${t.fonts?.mono}; font-size: 14px;
          padding: 14px 16px; margin-bottom: 12px;
          background: rgba(0,0,0,0.35); color: ${t.ink};
          border: 1px solid color-mix(in srgb, ${t.accent} 40%, transparent);
          box-sizing: border-box; outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .cy-input:focus { border-color: ${t.accent}; box-shadow: 0 0 14px color-mix(in srgb, ${t.accent} 40%, transparent); }
        .cy-input::placeholder { color: ${t.muted}; opacity: 0.7; }
        .cy-footer {
          margin-top: 80px; padding: 26px 0 8px; text-align: center;
          font-family: ${t.fonts?.mono}; font-size: 12px; letter-spacing: 0.1em;
          color: ${t.muted}; border-top: 1px solid color-mix(in srgb, ${t.accent} 25%, transparent);
        }
        @media (max-width: 768px) {
          .cy-hero { padding: 36px 22px; }
          .cy-nav { flex-wrap: wrap; gap: 4px; }
          .cy-card { padding: 24px 20px; }
        }
      `}</style>

      <div className="cy-shell">
        <nav className="cy-nav">
          <div className="cy-brand" onClick={() => onChangePage?.('home')}>SYS://PORTFOLIO v2.099</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`cy-navbtn${currentPage === item.id ? ' cy-active' : ''}`}
              onClick={() => onChangePage?.(item.id)}
            >
              {item.label}
            </button>
          ))}
          {onOpenRecruiterHUD && (
            <button className="cy-scan" onClick={onOpenRecruiterHUD}>QUICK_SCAN</button>
          )}
        </nav>

        {/* ============ HOME ============ */}
        {currentPage === 'home' && (
          <div>
            {/* Hero — neon grid floor + double wireframe torus knot behind the card */}
            <section style={{ position: 'relative', marginTop: 66 }}>
              <CyberHeroScene accent={t.accent} glitchClass="cy-glitchcanvas" />
              <motion.section
                className="cy-card cy-hero"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                style={{ position: 'relative', zIndex: 1, marginTop: 0, background: `color-mix(in srgb, ${t.card} 38%, transparent)` }}
              >
                {sysLabel('IDENT://BOOT SEQUENCE')}
                {hero.avatar && (
                  <img src={hero.avatar} alt={name} style={{ width: 84, height: 84, borderRadius: 4, objectFit: 'cover', border: `1px solid ${t.accent}`, boxShadow: '0 0 18px rgba(255,46,196,0.35)', marginBottom: 20 }} />
                )}
                <h1 className="cy-glitch">{name}</h1>
                <div className="cy-role">{role}</div>
                {hero.tagline && <p className="cy-tag">{hero.tagline}</p>}
                {hero.location && (
                  <div style={{ fontFamily: t.fonts?.mono, fontSize: 12.5, color: t.muted, marginTop: 12, letterSpacing: '0.08em' }}>GEO://{hero.location}</div>
                )}
                <div style={{ display: 'flex', gap: 16, marginTop: 30, flexWrap: 'wrap' }}>
                  <button className="cy-cta" onClick={() => onChangePage?.('work')}>{hero.ctaLabel || 'View my work'}</button>
                  <button className="cy-cta2" onClick={() => onChangePage?.('contact')}>{hero.secondaryLabel || "Let's talk"}</button>
                </div>
              </motion.section>
            </section>

            {stats.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginTop: 24 }}>
                {stats.map((s, i) => (
                  <motion.div key={i} className={`cy-card ${i % 2 ? 'cy-cyan' : ''}`} whileHover={{ scale: 1.02 }} style={{ textAlign: 'center', padding: '24px 16px' }}>
                    <div className="cy-statval">{s.value}</div>
                    <div className="cy-statlabel">{s.label}</div>
                  </motion.div>
                ))}
              </div>
            )}

            <section style={{ marginTop: 64 }}>
              {sysLabel('CARGO://FEATURED RUNS')}
              {projects.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {projects.slice(0, 3).map((p, i) => (
                    <motion.div key={i} className={`cy-card ${i % 2 ? 'cy-cyan' : ''}`} whileHover={{ scale: 1.008 }} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                        <h3 className="cy-projtitle" style={{ margin: 0 }}>{p.title || 'Untitled project'}</h3>
                        {p.status && <span className="cy-badge">{p.status}</span>}
                      </div>
                      <p className="cy-projdesc">{p.description}</p>
                      {Array.isArray(p.tech) && p.tech.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                          {p.tech.map((tech, j) => <span key={j} className="cy-token">{tech}</span>)}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <EmptyState label="NO DATA STREAMS DETECTED" />
              )}
            </section>

            {skills.length > 0 && (
              <section style={{ marginTop: 64 }}>
                {sysLabel('NEURAL://SKILL MATRIX')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
                  {skills.map((cat, i) => (
                    <div key={i} className={`cy-card ${i % 2 ? 'cy-cyan' : ''}`}>
                      <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 16, textTransform: 'uppercase', marginBottom: 16 }}>{cat.label}</div>
                      {(cat.items || []).map((s, j) => {
                        const label = typeof s === 'string' ? s : s?.name || 'SKILL';
                        const pct = typeof s === 'object' && s?.level != null ? Math.max(5, Math.min(100, Number(s.level) <= 5 ? Number(s.level) * 20 : Number(s.level))) : 60 + ((label.length * 13 + j * 29) % 40);
                        return (
                          <div key={j} style={{ marginBottom: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: t.fonts?.mono, fontSize: 12, marginBottom: 5 }}>
                              <span style={{ color: t.ink }}>{label}</span>
                              <span style={{ color: t.accent }}>{pct}%</span>
                            </div>
                            <div className="cy-bar"><div className="cy-barfill" style={{ width: `${pct}%` }} /></div>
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
          <div style={{ marginTop: 56 }}>
            {sysLabel('CARGO://FULL MANIFEST')}
            <h2 className="cy-h2">{projectsBlock.heading || 'Work'}</h2>
            <p className="cy-sub">{projectsBlock.subheading || '> ALL EXECUTABLE PROJECT RECORDS LOADED_'}</p>
            {projects.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {projects.map((p, i) => (
                  <motion.div key={i} className={`cy-card ${i % 2 ? 'cy-cyan' : ''}`} whileHover={{ scale: 1.008 }} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                      <h3 className="cy-projtitle" style={{ margin: 0 }}>{p.title || 'Untitled project'}</h3>
                      {p.status && <span className="cy-badge">{p.status}</span>}
                    </div>
                    <p className="cy-projdesc">{p.description}</p>
                    {Array.isArray(p.highlights) && p.highlights.length > 0 && (
                      <ul style={{ color: t.muted, fontSize: 14, lineHeight: 1.75, paddingLeft: 20, margin: '14px 0' }}>
                        {p.highlights.map((h, j) => <li key={j}>{h}</li>)}
                      </ul>
                    )}
                    {Array.isArray(p.tech) && p.tech.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '16px 0' }}>
                        {p.tech.map((tech, j) => <span key={j} className="cy-token">{tech}</span>)}
                      </div>
                    )}
                    {(p.github || p.demo) && (
                      <div style={{ display: 'flex', gap: 24, marginTop: 16 }}>
                        {p.github && <a className="cy-link" href={p.github} target="_blank" rel="noreferrer">GitHub</a>}
                        {p.demo && <a className="cy-link" href={p.demo} target="_blank" rel="noreferrer">Live Demo</a>}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <EmptyState label="NO DATA STREAMS DETECTED" />
            )}
          </div>
        )}

        {/* ============ ABOUT ============ */}
        {currentPage === 'about' && (
          <div style={{ marginTop: 56 }}>
            {sysLabel('NODE://IDENTITY')}
            <motion.div className="cy-card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="cy-h2">{aboutBlock.heading || 'About me'}</h2>
              <p style={{ color: t.muted, fontSize: 15, lineHeight: 1.8 }}>
                {aboutBlock.body || 'A short story about the person behind the work.'}
              </p>
              {aboutBlock.highlight && (
                <div style={{
                  marginTop: 20, padding: '14px 18px',
                  borderLeft: `3px solid #00e5ff`,
                  background: 'rgba(0,229,255,0.06)',
                  color: t.ink, fontSize: 14.5, lineHeight: 1.65,
                  fontFamily: t.fonts?.mono,
                }}>
                  {aboutBlock.highlight}
                </div>
              )}
            </motion.div>

            {timeline.length > 0 && (
              <section style={{ marginTop: 48 }}>
                {sysLabel('CHRONO://TIMELINE')}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {timeline.map((item, i) => (
                    <motion.div key={i} className={`cy-card ${i % 2 ? 'cy-cyan' : ''}`} whileHover={{ scale: 1.005 }} style={{ padding: '22px 26px', display: 'flex', gap: 20, alignItems: 'baseline' }}>
                      <div style={{ fontFamily: t.fonts?.mono, fontSize: 13, fontWeight: 700, color: t.accent, minWidth: 62 }}>{item.year}</div>
                      <div>
                        <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 15.5, textTransform: 'uppercase' }}>{item.title}</div>
                        <div style={{ color: t.muted, fontSize: 14, lineHeight: 1.65, marginTop: 4 }}>{item.description}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {books.length > 0 && (
              <section style={{ marginTop: 52 }}>
                {sysLabel('ARCHIVE://BOOKS')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
                  {books.map((b, i) => (
                    <motion.div key={i} className={`cy-card ${i % 2 ? 'cy-cyan' : ''}`} whileHover={{ scale: 1.02 }} style={{ padding: '24px 22px' }}>
                      <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 15.5 }}>{b.title}</div>
                      {b.subtitle && <div style={{ color: t.muted, fontSize: 13, marginTop: 4 }}>{b.subtitle}</div>}
                      <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {b.genre && <span className="cy-badge">{b.genre}</span>}
                        {b.pages && <span className="cy-token" style={{ color: t.muted, borderColor: t.muted }}>{b.pages}p</span>}
                      </div>
                      {b.url && <a className="cy-link" href={b.url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 14 }}>Open</a>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {research.length > 0 && (
              <section style={{ marginTop: 52 }}>
                {sysLabel('ARCHIVE://RESEARCH')}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {research.map((r, i) => (
                    <motion.div key={i} className={`cy-card ${i % 2 ? 'cy-cyan' : ''}`} whileHover={{ scale: 1.005 }}
                      style={{ padding: '20px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontFamily: t.fonts?.heading, fontWeight: 700, fontSize: 15 }}>{r.title}</div>
                        <div style={{ fontFamily: t.fonts?.mono, fontSize: 12, color: t.muted, marginTop: 4 }}>{r.venue}{r.type ? ` · ${r.type}` : ''}</div>
                      </div>
                      {r.url && <a className="cy-link" href={r.url} target="_blank" rel="noreferrer">Paper</a>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {testimonials.length > 0 && (
              <section style={{ marginTop: 52 }}>
                {sysLabel('INTERCEPT://SIGNALS')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                  {testimonials.map((q, i) => (
                    <motion.div key={i} className={`cy-card ${i % 2 ? 'cy-cyan' : ''}`} whileHover={{ scale: 1.01 }}>
                      <p style={{ color: t.ink, fontSize: 14, lineHeight: 1.7, margin: '0 0 14px' }}>“{q.quote || q.text}”</p>
                      <div style={{ fontFamily: t.fonts?.mono, fontSize: 12.5, fontWeight: 700, color: t.accent }}>{q.author || q.name}</div>
                      {q.role && <div style={{ fontFamily: t.fonts?.mono, fontSize: 11.5, color: t.muted }}>{q.role}</div>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ============ CONTACT ============ */}
        {currentPage === 'contact' && (
          <div style={{ marginTop: 56 }}>
            {sysLabel('UPLINK://CONTACT')}
            <h2 className="cy-h2">{contactBlock.heading || "Let's connect"}</h2>
            <p className="cy-sub">{contactBlock.body || '> OPEN A SECURE CHANNEL_'}</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 22, alignItems: 'start' }}>
              <motion.div className="cy-card cy-cyan">
                <div style={{ fontFamily: t.fonts?.mono, fontWeight: 700, fontSize: 13, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 18, color: '#00e5ff' }}>CHANNELS</div>
                {hero.email && (
                  <a className="cy-link" href={`mailto:${hero.email}`} style={{ display: 'block', marginBottom: 14 }}>{hero.email}</a>
                )}
                {contactBlock.email && contactBlock.email !== hero.email && (
                  <a className="cy-link" href={`mailto:${contactBlock.email}`} style={{ display: 'block', marginBottom: 14 }}>{contactBlock.email}</a>
                )}
                {links.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {links.map((l, i) => (
                      <a key={i} className="cy-link" href={l.url} target="_blank" rel="noreferrer">{l.label || 'Link'}</a>
                    ))}
                  </div>
                ) : (
                  !hero.email && !contactBlock.email && <EmptyState label="NO OPEN PORTS FOUND" />
                )}
              </motion.div>

              <motion.div className="cy-card">
                {formSent ? (
                  <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                    <div style={{ fontSize: 34 }}>💠</div>
                    <div style={{ fontFamily: t.fonts?.heading, fontWeight: 800, fontSize: 18, marginTop: 12, textTransform: 'uppercase' }}>Transmission Sent</div>
                    <p style={{ fontFamily: t.fonts?.mono, color: t.muted, fontSize: 13, marginTop: 8 }}>UPLINK STABLE. RESPONSE PENDING_</p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit}>
                    <div style={{ fontFamily: t.fonts?.mono, fontWeight: 700, fontSize: 13, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 18, color: t.accent }}>NEW MESSAGE</div>
                    <input className="cy-input" placeholder="YOUR NAME" value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                    <input className="cy-input" type="email" placeholder="YOUR EMAIL" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                    <textarea className="cy-input" rows={4} placeholder="YOUR MESSAGE" value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })} style={{ resize: 'vertical' }} />
                    {formError && <div style={{ fontFamily: t.fonts?.mono, color: '#ff2ec4', fontSize: 12.5, marginBottom: 10 }}>ERR: {formError}</div>}
                    <button type="submit" className="cy-cta" style={{ width: '100%' }}>Transmit</button>
                  </form>
                )}
              </motion.div>
            </div>
          </div>
        )}

        <footer className="cy-footer">
          © 2026 {hero.name || 'Portfolio'}{!isPro && ' · Made with Careerfolio ✦'}
        </footer>
      </div>
    </div>
  );
}
