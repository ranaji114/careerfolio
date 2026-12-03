/**
 * ════════════════════════════════════════════════════════════════════════════
 * CAREERFOLIO AI PORTFOLIO REVIEWER & SCORE ENGINE
 * ════════════════════════════════════════════════════════════════════════════
 * Analyzes portfolio clarity, metric density, ATS compliance, and case study depth.
 */

import { BLOCK_TYPES } from '../../data/defaultPortfolio';
import { callLLM } from './aiService';

export function auditPortfolioLocally(portfolio) {
  const homeBlocks = portfolio?.pages?.home?.blocks || [];
  const workBlocks = portfolio?.pages?.work?.blocks || [];
  const aboutBlocks = portfolio?.pages?.about?.blocks || [];
  const contactBlocks = portfolio?.pages?.contact?.blocks || [];
  const allBlocks = [...homeBlocks, ...workBlocks, ...aboutBlocks, ...contactBlocks];

  const hero = allBlocks.find((b) => b.type === BLOCK_TYPES.HERO) || {};
  const projectsBlock = allBlocks.find((b) => b.type === BLOCK_TYPES.PROJECTS) || {};
  const skillsBlock = allBlocks.find((b) => b.type === BLOCK_TYPES.SKILLS) || {};
  const aboutBlock = allBlocks.find((b) => b.type === BLOCK_TYPES.ABOUT) || {};
  const contactBlock = allBlocks.find((b) => b.type === BLOCK_TYPES.CONTACT) || {};
  const timelineBlock = allBlocks.find((b) => b.type === BLOCK_TYPES.TIMELINE) || {};

  const projects = projectsBlock.projects || [];
  const skills = (skillsBlock.categories || []).flatMap((c) => c.items || []);

  const strengths = [];
  const issues = [];
  const recommendations = [];

  // 1. Hero Check
  let heroScore = 0;
  if (hero.name && hero.role) heroScore += 40;
  if (hero.avatar) {
    heroScore += 30;
    strengths.push('Professional headshot / avatar is present on the hero.');
  } else {
    issues.push('Missing profile photo — portfolios with headshots get 3x higher recruiter engagement.');
    recommendations.push('Upload a clean headshot from your computer.');
  }
  if (hero.tagline && hero.tagline.length > 20) {
    heroScore += 30;
    strengths.push('Engaging headline and career value proposition.');
  } else {
    issues.push('Hero tagline is brief or generic.');
    recommendations.push('Add a 1-sentence value statement explaining what problems you solve.');
  }

  // 2. Projects Check
  let projectScore = 0;
  if (projects.length >= 3) {
    projectScore += 40;
    strengths.push(`Strong project portfolio with ${projects.length} featured systems.`);
  } else if (projects.length > 0) {
    projectScore += 25;
    recommendations.push('Aim for at least 3 flagship projects with architecture highlights.');
  } else {
    issues.push('No projects found. A developer portfolio requires concrete builds.');
    recommendations.push('Add at least 2 software projects with live demos or GitHub links.');
  }

  const hasMetrics = projects.some((p) =>
    (p.highlights || []).some((h) => /\d+%|\d+x|\$\d+|\d+k|\b\d+\b/i.test(h)) ||
    /\d+%|\d+x|\$\d+|\d+k|\b\d+\b/i.test(p.description || '')
  );

  if (hasMetrics) {
    projectScore += 30;
    strengths.push('Project case studies contain quantified impact metrics.');
  } else {
    issues.push('Project descriptions lack measurable numbers or latency benchmarks.');
    recommendations.push('Include metrics (e.g. "improved query speed by 40%", "supported 500+ users").');
  }

  const hasLinks = projects.some((p) => p.demo || p.github || p.link || p.githubUrl);
  if (hasLinks) {
    projectScore += 30;
  } else if (projects.length > 0) {
    issues.push('Some projects lack GitHub repositories or Live Demo URLs.');
    recommendations.push('Attach verified GitHub or live deployment links to each project.');
  }

  // 3. Skills Check
  let skillScore = 0;
  if (skills.length >= 8) {
    skillScore = 100;
    strengths.push(`Rich technical toolkit with ${skills.length} listed technologies across categories.`);
  } else if (skills.length >= 4) {
    skillScore = 70;
    recommendations.push('Add additional frameworks, databases, or cloud tools to showcase breadth.');
  } else {
    skillScore = 30;
    issues.push('Skills section has few items.');
    recommendations.push('Categorize skills into Languages, Frameworks, and Tools.');
  }

  // 4. About & Timeline Check
  let aboutScore = 0;
  if (aboutBlock.body && aboutBlock.body.length > 80) {
    aboutScore += 50;
    strengths.push('Comprehensive narrative bio and background story.');
  } else {
    issues.push('About biography is short.');
    recommendations.push('Elaborate on your career focus, engineering values, and domain interests.');
  }
  if (timelineBlock?.items?.length > 0) {
    aboutScore += 50;
    strengths.push('Structured career / education timeline is present.');
  } else {
    recommendations.push('Add education milestones or internships to your journey timeline.');
  }

  // 5. Contact Check
  let contactScore = 0;
  if (hero.email || contactBlock.email) contactScore += 50;
  if (contactBlock.links?.length > 0) contactScore += 50;

  const totalScore = Math.min(
    100,
    Math.round(
      heroScore * 0.25 +
      projectScore * 0.35 +
      skillScore * 0.15 +
      aboutScore * 0.15 +
      contactScore * 0.1
    )
  );

  let rating = 'Needs Polish';
  let badgeColor = '#ef4444';
  if (totalScore >= 88) {
    rating = 'Top 5% Recruiter Ready ✦';
    badgeColor = '#10b981';
  } else if (totalScore >= 72) {
    rating = 'Strong Competitive Profile';
    badgeColor = '#38bdf8';
  } else if (totalScore >= 50) {
    rating = 'Good Foundation';
    badgeColor = '#f59e0b';
  }

  return {
    score: totalScore,
    rating,
    badgeColor,
    breakdown: {
      hero: Math.min(100, heroScore),
      projects: Math.min(100, projectScore),
      skills: Math.min(100, skillScore),
      about: Math.min(100, aboutScore),
      contact: Math.min(100, contactScore),
    },
    strengths,
    issues,
    recommendations,
  };
}

/**
 * Runs full AI-assisted review using LLM or local fallback.
 */
export async function reviewPortfolioWithAI(portfolio) {
  const localAudit = auditPortfolioLocally(portfolio);

  const prompt = `Review this developer portfolio data and provide 3 concrete improvements and an improved hero tagline:
Name: ${portfolio?.pages?.home?.blocks?.find((b) => b.type === 'hero')?.name || 'Developer'}
Role: ${portfolio?.pages?.home?.blocks?.find((b) => b.type === 'hero')?.role || ''}
Bio: ${portfolio?.pages?.about?.blocks?.find((b) => b.type === 'about')?.body || ''}
Projects: ${JSON.stringify(portfolio?.pages?.home?.blocks?.find((b) => b.type === 'projects')?.projects?.map((p) => p.title) || [])}
Return JSON with { "strengths": [], "recommendations": [], "suggestedTagline": "" }`;

  const aiResult = await callLLM({
    prompt,
    systemInstruction: 'You are an elite tech recruiter and portfolio critic. Return valid JSON only.',
    jsonMode: true,
  });

  if (aiResult && typeof aiResult === 'object') {
    return {
      ...localAudit,
      strengths: aiResult.strengths?.length > 0 ? aiResult.strengths : localAudit.strengths,
      recommendations: aiResult.recommendations?.length > 0 ? aiResult.recommendations : localAudit.recommendations,
      suggestedTagline: aiResult.suggestedTagline || '',
    };
  }

  return localAudit;
}
