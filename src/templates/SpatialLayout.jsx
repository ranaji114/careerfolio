import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { BLOCK_TYPES } from '../data/defaultPortfolio';

// ── three.js hero scene: field of floating glass polyhedra ──────────────────
// Translucent icosahedrons/dodecahedrons drifting behind the frosted glass
// panes. MeshPhysicalMaterial(transmission) on capable devices, graceful
// MeshStandardMaterial(opacity 0.7) fallback otherwise; silent CSS-only
// fallback when WebGL itself is unavailable. Full cleanup on unmount.
function SpatialHeroScene({ accent }) {
  const hostRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;

    let raf = 0;

    try {
      const accentColor = new THREE.Color(accent || '#8b7cf6');
      const coolWhite = new THREE.Color(0xdfe8f5);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
      camera.position.set(0, 0, 8);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      host.appendChild(canvas);

      // Lighting rig — directional lights only for cross-version stability
      scene.add(new THREE.AmbientLight(0xffffff, 0.55));
      const key = new THREE.DirectionalLight(0xffffff, 1.5);
      key.position.set(4, 5, 6);
      scene.add(key);
      const glow = new THREE.DirectionalLight(accentColor, 1.35);
      glow.position.set(-5, -2, 4);
      scene.add(glow);
      const back = new THREE.DirectionalLight(accentColor.clone().offsetHSL(0.08, 0, 0.05), 0.9);
      back.position.set(2, -4, -5);
      scene.add(back);

      // Soft gradient environment so the glass picks up colored reflections
      let envTex = null;
      try {
        const ew = 64;
        const eh = 64;
        const data = new Uint8Array(ew * eh * 4);
        const top = accentColor.clone().lerp(new THREE.Color(0xffffff), 0.55);
        const bottom = new THREE.Color(0x0b1018);
        for (let y = 0; y < eh; y++) {
          const c = top.clone().lerp(bottom, y / (eh - 1));
          for (let x = 0; x < ew; x++) {
            const idx = (y * ew + x) * 4;
            data[idx] = Math.round(c.r * 255);
            data[idx + 1] = Math.round(c.g * 255);
            data[idx + 2] = Math.round(c.b * 255);
            data[idx + 3] = 255;
          }
        }
        envTex = new THREE.DataTexture(data, ew, eh);
        envTex.mapping = THREE.EquirectangularReflectionMapping;
        if ('colorSpace' in envTex) envTex.colorSpace = THREE.SRGBColorSpace;
        envTex.needsUpdate = true;
        scene.environment = envTex;
      } catch { /* env map is a nicety — skip on failure */ }

      // Glass when the device can afford it, tinted translucency otherwise
      const canAffordGlass = (() => {
        try {
          return window.innerWidth >= 768 && (navigator.hardwareConcurrency || 4) >= 4;
        } catch {
          return false;
        }
      })();

      const makeMaterial = (tinted) => {
        if (canAffordGlass) {
          return new THREE.MeshPhysicalMaterial({
            color: tinted ? accentColor.clone().lerp(new THREE.Color(0xffffff), 0.45) : 0xffffff,
            metalness: 0,
            roughness: 0.12,
            transmission: 0.92,
            thickness: 1.4,
            ior: 1.45,
            clearcoat: 0.5,
            clearcoatRoughness: 0.25,
            transparent: true,
          });
        }
        return new THREE.MeshStandardMaterial({
          color: tinted ? accentColor : coolWhite,
          metalness: 0.35,
          roughness: 0.18,
          flatShading: true,
          transparent: true,
          opacity: 0.7,
        });
      };

      const world = new THREE.Group();
      scene.add(world);

      const shapes = [];
      const COUNT = 24;
      for (let i = 0; i < COUNT; i++) {
        const geo = i % 2 === 0 ? new THREE.IcosahedronGeometry(1, 0) : new THREE.DodecahedronGeometry(1, 0);
        const mesh = new THREE.Mesh(geo, makeMaterial(i % 5 === 0));
        const s = 0.24 + (i % 5) * 0.14;
        mesh.scale.setScalar(s);
        mesh.position.set(
          -5.6 + (i % 8) * 1.62 + (i % 3) * 0.35,
          -2.6 + Math.floor(i / 8) * 1.75 + (i % 4) * 0.3,
          -4.5 + (i % 6) * 1.05
        );
        mesh.userData = {
          vx: (i % 2 === 0 ? 1 : -1) * (0.06 + (i % 3) * 0.03),
          vy: (i % 3 === 0 ? 1 : -1) * (0.04 + (i % 2) * 0.03),
          rx: (0.1 + (i % 4) * 0.06) * (i % 2 === 0 ? 1 : -1),
          ry: 0.14 + (i % 3) * 0.07,
        };
        world.add(mesh);
        shapes.push(mesh);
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
      const tick = (now) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;

        for (let i = 0; i < shapes.length; i++) {
          const m = shapes[i];
          const u = m.userData;
          m.position.x += u.vx * dt;
          m.position.y += u.vy * dt;
          // wrap drift at the field boundaries
          if (m.position.x > 6.4) m.position.x = -6.4;
          if (m.position.x < -6.4) m.position.x = 6.4;
          if (m.position.y > 3.1) m.position.y = -3.1;
          if (m.position.y < -3.1) m.position.y = 3.1;
          m.rotation.x += u.rx * dt;
          m.rotation.y += u.ry * dt;
        }

        curX += (targetX - curX) * 0.04;
        curY += (targetY - curY) * 0.04;
        world.rotation.y = curX * 0.1;
        world.rotation.x = -curY * 0.07;
        camera.position.x = curX * 0.55;
        camera.position.y = -curY * 0.35;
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
          if (envTex) envTex.dispose();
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
      style={{ position: 'absolute', inset: '-80px -50px -30px', zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}
    />
  );
}

export default function SpatialLayout({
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
    { id: 'home', label: 'Home' },
    { id: 'work', label: 'Work' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  const EmptyState = ({ label }) => (
    <div className="sp-pane" style={{ padding: '36px 28px', textAlign: 'center', color: t.muted, fontSize: 14, transform: 'scale(0.97)' }}>
      {label}
    </div>
  );

  return (
    <div className="sp-root" style={{ minHeight: '100vh', background: t.bg, color: t.ink, fontFamily: t.fonts?.body }}>
      <style>{`
        .sp-root {
          background-color: ${t.bg};
          background-image:
            radial-gradient(1px 1px at 12% 22%, rgba(255,255,255,0.55) 50%, transparent 51%),
            radial-gradient(1px 1px at 34% 64%, rgba(255,255,255,0.35) 50%, transparent 51%),
            radial-gradient(1.5px 1.5px at 58% 12%, rgba(255,255,255,0.45) 50%, transparent 51%),
            radial-gradient(1px 1px at 74% 44%, rgba(255,255,255,0.30) 50%, transparent 51%),
            radial-gradient(1px 1px at 88% 78%, rgba(255,255,255,0.45) 50%, transparent 51%),
            radial-gradient(1.5px 1.5px at 22% 86%, rgba(255,255,255,0.35) 50%, transparent 51%),
            radial-gradient(1px 1px at 46% 38%, rgba(255,255,255,0.25) 50%, transparent 51%),
            radial-gradient(1px 1px at 66% 90%, rgba(255,255,255,0.40) 50%, transparent 51%);
          background-size: 420px 420px, 380px 380px, 500px 500px, 460px 460px, 540px 540px, 400px 400px, 360px 360px, 480px 480px;
          padding-bottom: 90px;
        }
        .sp-shell { max-width: 1020px; margin: 0 auto; padding: 0 22px; }
        .sp-nav {
          position: sticky; top: 20px; z-index: 40;
          margin: 30px auto 0; max-width: 680px;
          display: flex; align-items: center; gap: 4px;
          padding: 10px 12px; border-radius: 22px;
          background: rgba(255,255,255,0.07);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255,255,255,0.14);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 18px 50px rgba(0,0,0,0.45);
        }
        .sp-brand {
          font-family: ${t.fonts?.heading}; font-weight: 650; font-size: 14.5px;
          padding: 0 16px 0 10px; letter-spacing: 0.02em;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          max-width: 170px; cursor: pointer;
        }
        .sp-navbtn {
          border: none; cursor: pointer; font: inherit;
          font-size: 13.5px; font-weight: 500;
          padding: 9px 18px; border-radius: 14px;
          background: transparent; color: ${t.muted};
          transition: all 0.22s ease; white-space: nowrap;
        }
        .sp-navbtn:hover { color: ${t.ink}; background: rgba(255,255,255,0.06); }
        .sp-navbtn.sp-active {
          color: ${t.ink};
          background: rgba(255,255,255,0.13);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.14);
        }
        .sp-scan {
          margin-left: auto; cursor: pointer; font: inherit;
          font-size: 12px; font-weight: 600; padding: 9px 14px;
          border-radius: 14px; white-space: nowrap;
          background: color-mix(in srgb, ${t.accent} 22%, transparent);
          color: ${t.ink}; border: 1px solid color-mix(in srgb, ${t.accent} 45%, transparent);
          transition: transform 0.2s ease;
        }
        .sp-scan:hover { transform: scale(1.04); }
        .sp-pane {
          border-radius: 28px;
          background: rgba(255,255,255,0.07);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255,255,255,0.14);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 24px 70px rgba(0,0,0,0.45);
        }
        .sp-depth { transform: scale(0.97) translateY(6px); opacity: 0.94; }
        .sp-depth-l { transform: scale(0.97) translateX(-14px); }
        .sp-depth-r { transform: scale(0.97) translateX(14px); }
        .sp-hero {
          margin-top: 58px; padding: 54px 46px; text-align: center;
          position: relative;
        }
        .sp-hero::after {
          content: ''; position: absolute; left: 50%; top: -1px;
          width: 42%; height: 1px; transform: translateX(-50%);
          background: linear-gradient(90deg, transparent, color-mix(in srgb, ${t.accent} 80%, white), transparent);
          opacity: 0.9;
        }
        .sp-avatar {
          width: 96px; height: 96px; border-radius: 50%; object-fit: cover;
          border: 2px solid rgba(255,255,255,0.25);
          box-shadow: 0 0 0 6px rgba(255,255,255,0.06), 0 18px 44px rgba(0,0,0,0.5);
        }
        .sp-avatar-fallback {
          width: 96px; height: 96px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto;
          font-family: ${t.fonts?.heading}; font-size: 32px; font-weight: 700;
          color: ${t.bg}; background: ${t.accent};
          box-shadow: 0 0 0 6px rgba(255,255,255,0.06), 0 18px 44px rgba(0,0,0,0.5);
        }
        .sp-h1 {
          font-family: ${t.fonts?.heading};
          font-size: clamp(34px, 5.6vw, 56px);
          font-weight: 700; letter-spacing: -0.02em; line-height: 1.08;
          margin: 24px 0 10px;
          text-shadow: 0 2px 30px color-mix(in srgb, ${t.accent} 35%, transparent);
        }
        .sp-role { font-size: 16.5px; font-weight: 550; color: ${t.accent}; letter-spacing: 0.01em; }
        .sp-tag { color: ${t.muted}; font-size: 15px; line-height: 1.7; max-width: 540px; margin: 16px auto 0; }
        .sp-cta {
          border: none; cursor: pointer; font: inherit; font-weight: 600; font-size: 14.5px;
          padding: 13px 28px; border-radius: 999px;
          background: ${t.accent}; color: ${t.bg};
          box-shadow: 0 12px 36px color-mix(in srgb, ${t.accent} 40%, transparent);
          transition: transform 0.2s ease;
        }
        .sp-cta:hover { transform: scale(1.04); }
        .sp-cta2 {
          cursor: pointer; font: inherit; font-weight: 550; font-size: 14.5px;
          padding: 13px 28px; border-radius: 999px;
          background: rgba(255,255,255,0.08); color: ${t.ink};
          border: 1px solid rgba(255,255,255,0.16);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.12);
          transition: transform 0.2s ease;
        }
        .sp-cta2:hover { transform: scale(1.04); }
        .sp-label {
          font-size: 11.5px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase;
          color: ${t.muted}; margin-bottom: 20px;
        }
        .sp-h2 {
          font-family: ${t.fonts?.heading};
          font-size: clamp(24px, 3.6vw, 34px);
          font-weight: 700; letter-spacing: -0.015em; margin: 0 0 6px;
        }
        .sp-sub { color: ${t.muted}; font-size: 15px; margin-bottom: 32px; }
        .sp-cardpad { padding: 32px 32px; }
        .sp-projtitle { font-family: ${t.fonts?.heading}; font-size: 20px; font-weight: 650; margin: 0 0 6px; }
        .sp-projdesc { color: ${t.muted}; font-size: 14.5px; line-height: 1.7; }
        .sp-badge {
          display: inline-block; font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
          text-transform: uppercase; padding: 5px 12px; border-radius: 999px;
          background: color-mix(in srgb, ${t.accent} 18%, transparent);
          border: 1px solid color-mix(in srgb, ${t.accent} 40%, transparent);
          color: ${t.accent};
        }
        .sp-chip {
          display: inline-block; font-size: 12px; padding: 6px 13px; border-radius: 999px;
          background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
          color: ${t.muted};
        }
        .sp-link { color: ${t.accent}; font-weight: 600; font-size: 13.5px; text-decoration: none; }
        .sp-input {
          width: 100%; font: inherit; font-size: 14.5px;
          padding: 14px 16px; border-radius: 16px;
          border: 1px solid rgba(255,255,255,0.14);
          background: rgba(255,255,255,0.05); color: ${t.ink};
          box-sizing: border-box; outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .sp-input:focus { border-color: color-mix(in srgb, ${t.accent} 60%, transparent); box-shadow: 0 0 0 4px color-mix(in srgb, ${t.accent} 14%, transparent); }
        .sp-statval { font-family: ${t.fonts?.heading}; font-size: 30px; font-weight: 700; color: ${t.accent}; }
        .sp-statlabel { font-size: 11.5px; letter-spacing: 0.1em; text-transform: uppercase; color: ${t.muted}; margin-top: 4px; }
        .sp-footer { margin-top: 80px; padding: 24px 0 8px; text-align: center; color: ${t.muted}; font-size: 13px; }
        @media (max-width: 768px) {
          .sp-hero { padding: 36px 24px; }
          .sp-depth, .sp-depth-l, .sp-depth-r { transform: none; opacity: 1; }
          .sp-nav { max-width: 100%; flex-wrap: wrap; justify-content: center; }
          .sp-cardpad { padding: 26px 22px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sp-float { animation: none !important; }
        }
      `}</style>

      <div className="sp-shell">
        <nav className="sp-nav">
          <div className="sp-brand" onClick={() => onChangePage?.('home')}>{name}</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`sp-navbtn${currentPage === item.id ? ' sp-active' : ''}`}
              onClick={() => onChangePage?.(item.id)}
            >
              {item.label}
            </button>
          ))}
          {onOpenRecruiterHUD && (
            <button className="sp-scan" onClick={onOpenRecruiterHUD}>Quick Scan</button>
          )}
        </nav>

        {/* ============ HOME ============ */}
        {currentPage === 'home' && (
          <div>
            {/* Hero — glass polyhedron field drifting behind the frosted pane */}
            <section style={{ position: 'relative', marginTop: 58 }}>
              {/* static CSS nebula — also the WebGL fallback backdrop */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute', inset: '-80px -50px -60px', zIndex: 0, pointerEvents: 'none',
                  background: `radial-gradient(600px 380px at 70% 20%, color-mix(in srgb, ${t.accent} 14%, transparent), transparent 70%), radial-gradient(480px 340px at 20% 85%, color-mix(in srgb, ${t.accent} 8%, transparent), transparent 72%)`,
                }}
              />
              <SpatialHeroScene accent={t.accent} />
              <motion.section
                className="sp-pane sp-hero"
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                style={{ position: 'relative', zIndex: 1, marginTop: 0 }}
              >
                {hero.avatar ? (
                  <img className="sp-avatar" src={hero.avatar} alt={name} />
                ) : (
                  <div className="sp-avatar-fallback">{name.trim().charAt(0).toUpperCase() || 'Y'}</div>
                )}
                <h1 className="sp-h1">{name}</h1>
                <div className="sp-role">{role}</div>
                {hero.tagline && <p className="sp-tag">{hero.tagline}</p>}
                {hero.location && (
                  <div style={{ color: t.muted, fontSize: 13.5, marginTop: 12 }}>{hero.location}</div>
                )}
                <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 30, flexWrap: 'wrap' }}>
                  <button className="sp-cta" onClick={() => onChangePage?.('work')}>{hero.ctaLabel || 'View my work'}</button>
                  <button className="sp-cta2" onClick={() => onChangePage?.('contact')}>{hero.secondaryLabel || "Let's talk"}</button>
                </div>
              </motion.section>
            </section>

            {stats.length > 0 && (
              <div style={{ display: 'flex', gap: 18, marginTop: 26, flexWrap: 'wrap', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
                {stats.map((s, i) => (
                  <motion.div
                    key={i}
                    className="sp-pane sp-depth"
                    whileHover={{ scale: 1.02 }}
                    style={{ padding: '22px 30px', textAlign: 'center', minWidth: 130 }}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                  >
                    <div className="sp-statval">{s.value}</div>
                    <div className="sp-statlabel">{s.label}</div>
                  </motion.div>
                ))}
              </div>
            )}

            <section style={{ marginTop: 60 }}>
              <div className="sp-label">Spatial Showcase</div>
              {projects.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  {projects.slice(0, 2).map((p, i) => (
                    <motion.div
                      key={i}
                      className={`sp-pane sp-cardpad ${i % 2 === 0 ? 'sp-depth-l' : 'sp-depth-r'}`}
                      whileHover={{ scale: 1.015 }}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                        <h3 className="sp-projtitle">{p.title || 'Untitled project'}</h3>
                        {p.status && <span className="sp-badge">{p.status}</span>}
                      </div>
                      <p className="sp-projdesc">{p.description}</p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <EmptyState label="Panels will appear here once projects are added." />
              )}
            </section>

            {skills.length > 0 && (
              <section style={{ marginTop: 60 }}>
                <div className="sp-label">Toolkit</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
                  {skills.map((cat, i) => (
                    <motion.div key={i} className="sp-pane sp-depth sp-cardpad" whileHover={{ scale: 1.02 }}>
                      <div style={{ fontFamily: t.fonts?.heading, fontWeight: 650, fontSize: 16, marginBottom: 14 }}>{cat.label}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {(cat.items || []).map((s, j) => (
                          <span key={j} className="sp-chip">{typeof s === 'string' ? s : s?.name}</span>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ============ WORK ============ */}
        {currentPage === 'work' && (
          <div style={{ marginTop: 58 }}>
            <div className="sp-label">Selected Work</div>
            <h2 className="sp-h2">{projectsBlock.heading || 'Work'}</h2>
            <p className="sp-sub">{projectsBlock.subheading || 'Windows floating in space, each one a project.'}</p>
            {projects.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
                {projects.map((p, i) => (
                  <motion.div
                    key={i}
                    className={`sp-pane sp-cardpad ${i % 2 === 0 ? '' : 'sp-depth-r'}`}
                    whileHover={{ scale: 1.015 }}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={i % 2 === 0 ? { marginLeft: 0, maxWidth: '92%' } : { marginLeft: 'auto', maxWidth: '92%' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                      <h3 className="sp-projtitle">{p.title || 'Untitled project'}</h3>
                      {p.status && <span className="sp-badge">{p.status}</span>}
                    </div>
                    <p className="sp-projdesc">{p.description}</p>
                    {Array.isArray(p.highlights) && p.highlights.length > 0 && (
                      <ul style={{ color: t.muted, fontSize: 14, lineHeight: 1.75, paddingLeft: 18, margin: '14px 0' }}>
                        {p.highlights.map((h, j) => <li key={j}>{h}</li>)}
                      </ul>
                    )}
                    {Array.isArray(p.tech) && p.tech.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '16px 0' }}>
                        {p.tech.map((tech, j) => <span key={j} className="sp-chip">{tech}</span>)}
                      </div>
                    )}
                    {(p.github || p.demo) && (
                      <div style={{ display: 'flex', gap: 22, marginTop: 14 }}>
                        {p.github && <a className="sp-link" href={p.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
                        {p.demo && <a className="sp-link" href={p.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <EmptyState label="No project windows open yet." />
            )}
          </div>
        )}

        {/* ============ ABOUT ============ */}
        {currentPage === 'about' && (
          <div style={{ marginTop: 58 }}>
            <div className="sp-label">About</div>
            <motion.div
              className="sp-pane sp-cardpad"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="sp-h2">{aboutBlock.heading || 'About me'}</h2>
              <p style={{ color: t.muted, fontSize: 15.5, lineHeight: 1.8 }}>
                {aboutBlock.body || 'A short story about the person behind the work.'}
              </p>
              {aboutBlock.highlight && (
                <div style={{
                  marginTop: 20, padding: '16px 20px', borderRadius: 18,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: t.ink, fontSize: 15, lineHeight: 1.65,
                }}>
                  {aboutBlock.highlight}
                </div>
              )}
            </motion.div>

            {timeline.length > 0 && (
              <motion.div className="sp-pane sp-cardpad sp-depth-l" style={{ marginTop: 28 }} whileHover={{ scale: 1.01 }}>
                <div className="sp-label">Trajectory</div>
                {timeline.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 18, padding: '14px 0', borderBottom: i < timeline.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none' }}>
                    <div style={{ fontFamily: t.fonts?.mono, fontSize: 12.5, color: t.accent, minWidth: 64, paddingTop: 2 }}>{item.year}</div>
                    <div>
                      <div style={{ fontFamily: t.fonts?.heading, fontWeight: 650, fontSize: 15.5 }}>{item.title}</div>
                      <div style={{ color: t.muted, fontSize: 14, lineHeight: 1.65, marginTop: 3 }}>{item.description}</div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {books.length > 0 && (
              <section style={{ marginTop: 44 }}>
                <div className="sp-label">Bookshelf</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 20 }}>
                  {books.map((b, i) => (
                    <motion.div key={i} className="sp-pane sp-depth sp-cardpad" whileHover={{ scale: 1.02 }}>
                      <div style={{ fontFamily: t.fonts?.heading, fontWeight: 650, fontSize: 16 }}>{b.title}</div>
                      {b.subtitle && <div style={{ color: t.muted, fontSize: 13.5, marginTop: 4 }}>{b.subtitle}</div>}
                      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {b.genre && <span className="sp-badge">{b.genre}</span>}
                        {b.pages && <span className="sp-chip">{b.pages} pages</span>}
                      </div>
                      {b.url && <a className="sp-link" href={b.url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 14 }}>Open ↗</a>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {research.length > 0 && (
              <section style={{ marginTop: 44 }}>
                <div className="sp-label">Research</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {research.map((r, i) => (
                    <motion.div key={i} className={`sp-pane sp-cardpad ${i % 2 ? 'sp-depth-r' : 'sp-depth-l'}`} whileHover={{ scale: 1.01 }}
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap', padding: '24px 28px' }}>
                      <div>
                        <div style={{ fontFamily: t.fonts?.heading, fontWeight: 650, fontSize: 15.5 }}>{r.title}</div>
                        <div style={{ color: t.muted, fontSize: 13, marginTop: 4 }}>{r.venue}{r.type ? ` · ${r.type}` : ''}</div>
                      </div>
                      {r.url && <a className="sp-link" href={r.url} target="_blank" rel="noreferrer">Paper ↗</a>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {testimonials.length > 0 && (
              <section style={{ marginTop: 44 }}>
                <div className="sp-label">Signals</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
                  {testimonials.map((q, i) => (
                    <motion.div key={i} className="sp-pane sp-depth sp-cardpad" whileHover={{ scale: 1.02 }}>
                      <p style={{ color: t.ink, fontSize: 14.5, lineHeight: 1.7, margin: '0 0 16px' }}>“{q.quote || q.text}”</p>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{q.author || q.name}</div>
                      {q.role && <div style={{ color: t.muted, fontSize: 12.5 }}>{q.role}</div>}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ============ CONTACT ============ */}
        {currentPage === 'contact' && (
          <div style={{ marginTop: 58 }}>
            <div className="sp-label">Contact</div>
            <h2 className="sp-h2">{contactBlock.heading || "Let's connect"}</h2>
            <p className="sp-sub">{contactBlock.body || 'Open a channel — a window will appear.'}</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
              <motion.div className="sp-pane sp-depth-l sp-cardpad">
                <div style={{ fontFamily: t.fonts?.heading, fontWeight: 650, fontSize: 17, marginBottom: 16 }}>Channels</div>
                {hero.email && (
                  <a className="sp-link" href={`mailto:${hero.email}`} style={{ display: 'block', marginBottom: 14, fontSize: 14.5 }}>{hero.email}</a>
                )}
                {contactBlock.email && contactBlock.email !== hero.email && (
                  <a className="sp-link" href={`mailto:${contactBlock.email}`} style={{ display: 'block', marginBottom: 14, fontSize: 14.5 }}>{contactBlock.email}</a>
                )}
                {links.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {links.map((l, i) => (
                      <a key={i} className="sp-link" href={l.url} target="_blank" rel="noreferrer">{l.label || 'Link'} ↗</a>
                    ))}
                  </div>
                ) : (
                  !hero.email && !contactBlock.email && <EmptyState label="No channels open yet." />
                )}
              </motion.div>

              <motion.div className="sp-pane sp-depth-r sp-cardpad">
                {formSent ? (
                  <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                    <div style={{ fontSize: 36 }}>🛰️</div>
                    <div style={{ fontFamily: t.fonts?.heading, fontWeight: 650, fontSize: 18, marginTop: 12 }}>Transmission received</div>
                    <p style={{ color: t.muted, fontSize: 14, marginTop: 8 }}>Your message is drifting my way — I will respond soon.</p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit}>
                    <div style={{ fontFamily: t.fonts?.heading, fontWeight: 650, fontSize: 17, marginBottom: 16 }}>Send a transmission</div>
                    <input className="sp-input" placeholder="Your name" value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ marginBottom: 12 }} />
                    <input className="sp-input" type="email" placeholder="Your email" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })} style={{ marginBottom: 12 }} />
                    <textarea className="sp-input" rows={4} placeholder="Your message" value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })} style={{ marginBottom: 12, resize: 'vertical' }} />
                    {formError && <div style={{ color: '#ff6b6b', fontSize: 13, marginBottom: 10 }}>{formError}</div>}
                    <button type="submit" className="sp-cta" style={{ width: '100%' }}>Send message</button>
                  </form>
                )}
              </motion.div>
            </div>
          </div>
        )}

        <footer className="sp-footer">
          © 2026 {hero.name || 'Portfolio'}{!isPro && ' · Made with Careerfolio ✦'}
        </footer>
      </div>
    </div>
  );
}
