import React, { useState } from 'react';
import { generateContentImprovement } from '../../services/ai/aiService';

export default function BlogArticleModal({
  isOpen = true,
  article,
  mode = 'view', // 'view' | 'edit'
  onSave,
  onClose,
  t,
}) {
  if (!isOpen) return null;

  const [title, setTitle] = useState(article?.title || '');
  const [subtitle, setSubtitle] = useState(article?.subtitle || '');
  const [category, setCategory] = useState(article?.category || 'Engineering');
  const [body, setBody] = useState(article?.body || '');
  const [imageUrl, setImageUrl] = useState(article?.imageUrl || '');
  const [improving, setImproving] = useState(false);

  const accentColor = t?.accent || '#38bdf8';
  const bgCard = t?.card || '#0f172a';
  const textInk = t?.ink || '#f8fafc';
  const textMuted = t?.muted || '#94a3b8';
  const borderColor = t?.border || '#1e293b';

  const handleImproveWithAI = async () => {
    if (!body.trim()) return;
    setImproving(true);
    try {
      const improved = await generateContentImprovement({
        text: body,
        sectionType: 'technical blog article introduction and core paragraphs',
        tone: 'professional',
      });
      if (improved) setBody(improved);
    } catch (e) {
      console.warn('AI blog improve error:', e);
    } finally {
      setImproving(false);
    }
  };

  const handleSave = () => {
    if (!title.trim()) return;
    onSave?.({
      ...article,
      title: title.trim(),
      subtitle: subtitle.trim(),
      category: category.trim(),
      body: body.trim(),
      imageUrl: imageUrl.trim(),
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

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
          maxWidth: 780,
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <span style={{ color: accentColor, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              ✦ Article & Technical Writing
            </span>
            <h2 style={{ color: textInk, margin: '4px 0', fontSize: 24 }}>
              {mode === 'edit' ? (article ? 'Edit Article' : 'New Blog Post / Technical Note') : title || 'Article'}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: textMuted, fontSize: 26, cursor: 'pointer', lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        {mode === 'edit' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', color: textMuted, fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Article Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. How I Built a Custom Bytecode Compiler in Rust"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: '#090d16', border: `1px solid ${borderColor}`, color: textInk, fontSize: 14 }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
              <div>
                <label style={{ display: 'block', color: textMuted, fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  Subtitle / Teaser
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Exploring lexers, AST pipelines, and stack VMs."
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: '#090d16', border: `1px solid ${borderColor}`, color: textInk, fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: textMuted, fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  Category / Tag
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Compilers, Web Performance, Systems"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: '#090d16', border: `1px solid ${borderColor}`, color: textInk, fontSize: 13 }}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <label style={{ color: textMuted, fontSize: 12, fontWeight: 600 }}>
                  Article Content
                </label>
                <button
                  type="button"
                  onClick={handleImproveWithAI}
                  disabled={improving || !body.trim()}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: accentColor,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: improving || !body.trim() ? 'not-allowed' : 'pointer',
                  }}
                >
                  {improving ? '⚡ Polishing with AI...' : '⚡ Polish Draft with AI'}
                </button>
              </div>
              <textarea
                rows={10}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your article, research synthesis, or engineering retrospective here..."
                style={{ width: '100%', padding: '12px', borderRadius: 8, background: '#090d16', border: `1px solid ${borderColor}`, color: textInk, fontSize: 13.5, lineHeight: 1.6, resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
              <button className="button button-outline" onClick={onClose} style={{ borderColor: borderColor, color: textInk }}>
                Cancel
              </button>
              <button
                className="button"
                onClick={handleSave}
                style={{ background: accentColor, color: t?.bg || '#090d16', fontWeight: 800 }}
              >
                Save Article ✦
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {article?.category && (
              <span style={{ background: `${accentColor}18`, color: accentColor, padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700, width: 'fit-content' }}>
                {article.category}
              </span>
            )}
            {article?.subtitle && (
              <p style={{ color: textMuted, fontSize: 15, fontStyle: 'italic', margin: 0 }}>
                "{article.subtitle}"
              </p>
            )}
            <div style={{ color: textInk, fontSize: 14.5, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {article?.body}
            </div>
            <div style={{ marginTop: 24, paddingTop: 18, borderTop: `1px solid ${borderColor}`, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="button button-outline" onClick={onClose} style={{ borderColor: borderColor, color: textInk }}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
