import React, { useState, useEffect } from 'react';
import { auditPortfolioLocally, reviewPortfolioWithAI } from '../../services/ai/careerReviewer';
import { BLOCK_TYPES } from '../../data/defaultPortfolio';

export default function AICareerReviewerModal({
  isOpen = true,
  portfolio,
  onApplyImprovement,
  onClose,
  onUpgrade,
  isPro,
}) {
  const [loading, setLoading] = useState(false);
  const [audit, setAudit] = useState(() => auditPortfolioLocally(portfolio));
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    if (isOpen && portfolio) {
      setAudit(auditPortfolioLocally(portfolio));
      setApplied(false);
    }
  }, [isOpen, portfolio]);

  if (!isOpen) return null;

  const handleDeepAIReview = async () => {
    setLoading(true);
    try {
      const result = await reviewPortfolioWithAI(portfolio);
      setAudit(result);
    } catch (e) {
      console.warn('AI review fallback:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFixes = () => {
    if (audit.suggestedTagline) {
      onApplyImprovement?.((p) => {
        const homeBlocks = p.pages?.home?.blocks || [];
        const heroIdx = homeBlocks.findIndex((b) => b.type === BLOCK_TYPES.HERO);
        if (heroIdx >= 0) {
          const updatedBlocks = [...homeBlocks];
          updatedBlocks[heroIdx] = {
            ...updatedBlocks[heroIdx],
            tagline: audit.suggestedTagline,
          };
          return {
            ...p,
            pages: {
              ...p.pages,
              home: { ...p.pages.home, blocks: updatedBlocks },
            },
          };
        }
        return p;
      });
      setApplied(true);
    } else {
      setApplied(true);
    }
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
          maxWidth: 720,
          width: '94%',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#090d16',
          color: '#f8fafc',
          borderRadius: 20,
          border: '1px solid #1e293b',
          padding: 32,
          boxShadow: '0 25px 60px rgba(0,0,0,0.7)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <span style={{ color: '#38bdf8', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em' }}>
              ⚡ AI PORTFOLIO & RECRUITER AUDIT ENGINE
            </span>
            <h2 style={{ color: '#f8fafc', margin: '4px 0 6px', fontSize: 24 }}>
              Career Profile Score & Pre-Publish Review
            </h2>
            <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>
              Algorithmic audit evaluating headline clarity, project proof-of-work, and recruiter quick-scan readiness.
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: 24, cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        {/* Score Ring Banner */}
        <div
          style={{
            background: '#0f172a',
            border: '1px solid #334155',
            borderRadius: 16,
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                border: `4px solid ${audit.badgeColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                fontWeight: 900,
                color: audit.badgeColor,
                background: `${audit.badgeColor}15`,
              }}
            >
              {audit.score}
            </div>
            <div>
              <span style={{ color: '#94a3b8', fontSize: 12, fontWeight: 600 }}>OVERALL READINESS</span>
              <h3 style={{ margin: '2px 0 0', color: audit.badgeColor, fontSize: 18 }}>{audit.rating}</h3>
              <span style={{ color: '#64748b', fontSize: 12 }}>
                {audit.score >= 80 ? 'Ready for high-intent recruiter outreach' : 'Actionable improvements identified'}
              </span>
            </div>
          </div>

          <button
            className="button"
            onClick={handleDeepAIReview}
            disabled={loading}
            style={{
              background: '#1e293b',
              color: '#38bdf8',
              border: '1px solid #38bdf844',
              padding: '8px 16px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? '⚡ Running Deep AI Analysis...' : '↻ Run Deep AI Analysis'}
          </button>
        </div>

        {/* Category Breakdown Bars */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', color: '#cbd5e1', fontSize: 12, fontWeight: 700, marginBottom: 12 }}>
            ✦ Dimension Breakdown
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
            {Object.entries(audit.breakdown || {}).map(([key, val]) => (
              <div
                key={key}
                style={{
                  background: '#0f172a',
                  border: '1px solid #1e293b',
                  borderRadius: 10,
                  padding: '10px 12px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>
                  <span style={{ textTransform: 'capitalize' }}>{key}</span>
                  <strong style={{ color: val >= 70 ? '#10b981' : '#f59e0b' }}>{val}%</strong>
                </div>
                <div style={{ height: 4, background: '#1e293b', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${val}%`, background: val >= 70 ? '#10b981' : '#f59e0b', borderRadius: 2 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths & Recommendations */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 24 }}>
          {/* Strengths */}
          <div style={{ background: '#0a1a12', border: '1px solid #10b98133', borderRadius: 12, padding: 16 }}>
            <h4 style={{ margin: '0 0 10px', color: '#10b981', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>✓</span> Identified Strengths
            </h4>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#94a3b8', fontSize: 12.5, lineHeight: 1.5 }}>
              {audit.strengths?.map((s, i) => (
                <li key={i} style={{ marginBottom: 6 }}>{s}</li>
              ))}
              {(!audit.strengths || audit.strengths.length === 0) && <li>No strengths recorded yet.</li>}
            </ul>
          </div>

          {/* Recommendations */}
          <div style={{ background: '#1a140a', border: '1px solid #f59e0b33', borderRadius: 12, padding: 16 }}>
            <h4 style={{ margin: '0 0 10px', color: '#f59e0b', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>✦</span> Recommended High-Impact Fixes
            </h4>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#cbd5e1', fontSize: 12.5, lineHeight: 1.5 }}>
              {audit.recommendations?.map((r, i) => (
                <li key={i} style={{ marginBottom: 6 }}>{r}</li>
              ))}
              {(!audit.recommendations || audit.recommendations.length === 0) && <li>All critical standards met!</li>}
            </ul>
          </div>
        </div>

        {/* Suggested Tagline Improvement */}
        {audit.suggestedTagline && (
          <div style={{ background: '#131b26', border: '1px solid #1e3a5f', borderRadius: 12, padding: 16, marginBottom: 24 }}>
            <span style={{ color: '#38bdf8', fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 4 }}>
              ⚡ AI ENHANCED HEADLINE PROPOSAL
            </span>
            <p style={{ margin: '0 0 10px', fontSize: 13, color: '#f8fafc', fontStyle: 'italic' }}>
              "{audit.suggestedTagline}"
            </p>
            <button
              className="button"
              onClick={handleApplyFixes}
              disabled={applied}
              style={{
                background: applied ? '#0c1a14' : '#38bdf8',
                color: applied ? '#10b981' : '#0f172a',
                border: 'none',
                padding: '6px 14px',
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 800,
                cursor: applied ? 'default' : 'pointer',
              }}
            >
              {applied ? '✓ Tagline Applied to Hero!' : '⚡ Apply Tagline Fix to Portfolio'}
            </button>
          </div>
        )}

        {/* Close Button */}
        <button
          className="button button-outline"
          onClick={onClose}
          style={{ width: '100%', borderColor: '#334155', color: '#f8fafc', padding: 12 }}
        >
          Done & Return to Builder
        </button>
      </div>
    </div>
  );
}
