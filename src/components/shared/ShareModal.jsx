import React, { useState } from 'react';
import { getPublicPortfolioUrl } from '../../utils/publicRouting';

export default function ShareModal({ isOpen = true, portfolio, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !portfolio) return null;

  const url = getPublicPortfolioUrl(portfolio);
  const homeBlocks = portfolio?.pages?.home?.blocks || [];
  const hero = homeBlocks.find((b) => b.type === 'hero') || {};
  const name = hero.name || 'Developer';
  const role = hero.role || 'Full-Stack Software Engineer';

  // Generate SVG QR Code URL using standard QR endpoint
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}&color=090d16&bgcolor=ffffff&qzone=2`;

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url);
    } else {
      const el = document.createElement('input');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const shareText = `Check out my verified engineering portfolio and ATS resume on Careerfolio: ${name} — ${role}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + url)}`;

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
          maxWidth: 580,
          width: '94%',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#090d16',
          color: '#f8fafc',
          borderRadius: 20,
          border: '1px solid #1e293b',
          padding: 32,
          boxShadow: '0 25px 60px rgba(0,0,0,0.75)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <span style={{ color: '#38bdf8', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em' }}>
              ✦ CAREERFOLIO SHARE & SOCIAL HUB
            </span>
            <h2 style={{ color: '#f8fafc', margin: '4px 0', fontSize: 24 }}>
              Share Your Live Portfolio & QR
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: 26, cursor: 'pointer', lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        {/* QR Code & Link Banner */}
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 20, marginBottom: 20, flexWrap: 'wrap' }}>
          <div style={{ background: '#fff', padding: 8, borderRadius: 10, width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <img src={qrCodeUrl} alt="Portfolio QR Code" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>

          <div style={{ flex: 1, minWidth: 200 }}>
            <span style={{ color: '#38bdf8', fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 4 }}>
              PUBLIC LIVE WEBSITE
            </span>
            <div style={{ background: '#090d16', border: '1px solid #334155', borderRadius: 8, padding: '8px 12px', fontSize: 12.5, color: '#93c5fd', wordBreak: 'break-all', marginBottom: 10 }}>
              {url}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="button button-lime"
                onClick={handleCopy}
                style={{ padding: '6px 14px', fontSize: 12, fontWeight: 800 }}
              >
                {copied ? '✓ Link Copied!' : 'Copy Link ✦'}
              </button>
              <a
                href={qrCodeUrl}
                download={`${portfolio.slug || 'portfolio'}-qr-code.png`}
                target="_blank"
                rel="noreferrer"
                className="button button-outline"
                style={{ padding: '6px 12px', fontSize: 12, borderColor: '#334155', color: '#f8fafc', textDecoration: 'none' }}
              >
                ⬇ Download QR
              </a>
            </div>
          </div>
        </div>

        {/* Social Share Grid */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', color: '#cbd5e1', fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
            ✦ 1-Click Social Share
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button"
              style={{
                background: '#0a66c2',
                color: '#fff',
                textDecoration: 'none',
                fontSize: 12.5,
                fontWeight: 700,
                textAlign: 'center',
                padding: '10px',
                borderRadius: 8,
              }}
            >
              LinkedIn ↗
            </a>
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button"
              style={{
                background: '#1d9bf0',
                color: '#fff',
                textDecoration: 'none',
                fontSize: 12.5,
                fontWeight: 700,
                textAlign: 'center',
                padding: '10px',
                borderRadius: 8,
              }}
            >
              X / Twitter ↗
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button"
              style={{
                background: '#25d366',
                color: '#090d16',
                textDecoration: 'none',
                fontSize: 12.5,
                fontWeight: 800,
                textAlign: 'center',
                padding: '10px',
                borderRadius: 8,
              }}
            >
              WhatsApp ↗
            </a>
          </div>
        </div>

        {/* Open Graph Card Preview */}
        <div style={{ background: '#0a0e17', border: '1px solid #1e293b', borderRadius: 12, padding: 16 }}>
          <span style={{ color: '#94a3b8', fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 8 }}>
            SOCIAL CARD OPEN GRAPH PREVIEW:
          </span>
          <div style={{ background: '#1e293b', borderRadius: 8, padding: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
            {hero.avatar ? (
              <img src={hero.avatar} alt="Avatar" style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#38bdf8', color: '#090d16', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                {name.charAt(0)}
              </div>
            )}
            <div>
              <strong style={{ color: '#f8fafc', fontSize: 13, display: 'block' }}>{name} — {role}</strong>
              <span style={{ color: '#94a3b8', fontSize: 11.5 }}>
                {hero.tagline || 'Explore production software systems, case studies, and ATS resume.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
